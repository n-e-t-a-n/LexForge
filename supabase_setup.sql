-- LexForge Q&A library (lex-forge.vercel.app)
-- Run this first, in the Supabase SQL editor. Then comics_setup.sql, then subjects_setup.sql.
-- Safe to run again: it never changes a passphrase that is already set, and it keeps every set.
--
-- The site only reads the library. Sets are added, renamed and deleted with the admin passphrase:
-- the uploader on the owner's computer adds them, and the library's Manage button renames and deletes.

create extension if not exists pgcrypto;

-- One row per Q&A set. `id` is the short share code; `hash` is the SHA-256 of the set as the database
-- stores it (worked out here, never sent by anyone), used to spot a set that is already in the library;
-- `data` is the list of questions; `kind` is the set's type (Bar Q&A, Recitation, Multiple Choice, True or False, Drill).
-- Which subjects a set sits under is kept in study_set_subjects (subjects_setup.sql).
create table if not exists study_sets (
    id          text primary key,
    hash        text not null unique,
    name        text not null,
    data        jsonb not null,
    kind        text,
    created_at  timestamptz not null default now()
);
alter table study_sets add column if not exists kind text;

-- Public uploads were removed on 2026-12-05 (only the owner adds sets now), so the per-address upload
-- log is gone, and with it the addresses it kept, the public upload and its file lookup.
drop function if exists upload_study_set(text, text, jsonb);
drop function if exists lookup_by_hash(text);
drop table if exists upload_log;

-- Where the admin passphrase lives, as a bcrypt hash (one row). The public key can neither read nor
-- write it; only the functions below can.
create table if not exists admin_config (
    id               boolean primary key default true check (id),
    passphrase_hash  text not null
);

-- No direct table access; everything goes through SECURITY DEFINER functions.
alter table study_sets   enable row level security;
alter table admin_config enable row level security;
revoke all on study_sets, admin_config from anon, authenticated;

-- Set the passphrase the first time. BEFORE THE FIRST RUN, replace the text in quotes with a long
-- passphrase of your own. If a passphrase is already set, this line leaves it alone.
insert into admin_config (id, passphrase_hash)
values (true, extensions.crypt('CHANGE ME to a long passphrase', extensions.gen_salt('bf', 10)))
on conflict (id) do nothing;
-- To change the passphrase later, run this one line with your new passphrase in the quotes:
--   update admin_config set passphrase_hash = extensions.crypt('your new passphrase', extensions.gen_salt('bf', 10)) where id;

-- Read by short ID. Returns 0 or 1 row.
create or replace function get_study_set(p_id text)
returns table (id text, name text, data jsonb)
language sql
security definer
set search_path = public
as $$
    select s.id, s.name, s.data
    from study_sets s
    where s.id = p_id;
$$;

-- The library list, list_study_sets(), is in subjects_setup.sql, because it also returns each set's subjects.

-- Check a passphrase. Used by the Manage button to unlock, and by every admin function on each call.
create or replace function admin_check(p_secret text)
returns boolean
language sql
security definer
set search_path = public
as $$
    select coalesce(
        (select passphrase_hash = extensions.crypt(coalesce(p_secret, ''), passphrase_hash)
         from admin_config where id),
        false);
$$;

-- Add a set. p_subjects maps each subject code to the set's place in that subject's list; a place of 0
-- means "after everything already there", for example {"civpro2": 0}. p_kind is the set's type.
-- Answers {"id": share code, "existed": true when the library already had these exact questions}.
create or replace function admin_upload_study_set(p_secret text, p_name text, p_data jsonb, p_kind text, p_subjects jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_hash        text;
    v_existing_id text;
    v_new_id      text;
    v_attempts    int := 0;
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    if p_name is null or length(trim(p_name)) = 0 or length(trim(p_name)) > 100 then
        raise exception 'Name must be 1-100 characters';
    end if;
    if jsonb_typeof(p_data) is distinct from 'array' or jsonb_array_length(p_data) = 0 then
        raise exception 'Data must be a JSON array of questions';
    end if;
    if octet_length(p_data::text) > 1048576 then
        raise exception 'Data exceeds 1MB limit';
    end if;
    if exists (select 1 from jsonb_array_elements(p_data) q
               where jsonb_typeof(q) is distinct from 'object'
                  or length(trim(coalesce(q->>'question', ''))) = 0
                  or length(trim(coalesce(q->>'answer', ''))) = 0) then
        raise exception 'Every item needs a question and an answer';
    end if;
    if jsonb_typeof(p_subjects) is distinct from 'object' then
        raise exception 'Subjects must be a JSON object of subject code to position';
    end if;
    if exists (select 1 from jsonb_object_keys(p_subjects) k where not exists (select 1 from subjects s where s.id = k)) then
        raise exception 'Unknown subject code';
    end if;

    v_hash := encode(extensions.digest(convert_to(p_data::text, 'UTF8'), 'sha256'), 'hex');

    -- one upload at a time, so the same set sent twice at once is stored once
    perform pg_advisory_xact_lock(hashtext('study_set_upload'));
    select id into v_existing_id from study_sets where hash = v_hash;
    if found then
        return jsonb_build_object('id', v_existing_id, 'existed', true);
    end if;

    loop
        v_attempts := v_attempts + 1;
        v_new_id := encode(extensions.gen_random_bytes(4), 'hex');
        begin
            insert into study_sets (id, hash, name, data, kind)
            values (v_new_id, v_hash, trim(p_name), p_data, nullif(left(trim(coalesce(p_kind, '')), 30), ''));
            exit;
        exception
            when unique_violation then
                if v_attempts >= 5 then
                    raise exception 'Could not allocate unique id after 5 attempts';
                end if;
        end;
    end loop;

    insert into study_set_subjects (set_id, subject_id, position)
    select v_new_id, e.key,
           coalesce(nullif((e.value #>> '{}')::int, 0),
                    (select coalesce(max(l.position), 0) + 1 from study_set_subjects l where l.subject_id = e.key))
    from jsonb_each(p_subjects) e;

    return jsonb_build_object('id', v_new_id, 'existed', false);
end;
$$;

-- Replace a set's questions and keep its share link, name, type, subjects, place and date (for a set
-- reworded or fixed after it was added). p_expected_hash, when given, is the hash of the questions the
-- caller started from: if the set has changed since then, nothing is written.
-- Answers {"id": share code, "questions": how many, "replaced": false when they were already these}.
create or replace function admin_replace_study_set(p_secret text, p_id text, p_data jsonb, p_expected_hash text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_hash     text;
    v_old      text;
    v_other    text;
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    if jsonb_typeof(p_data) is distinct from 'array' or jsonb_array_length(p_data) = 0 then
        raise exception 'Data must be a JSON array of questions';
    end if;
    if octet_length(p_data::text) > 1048576 then
        raise exception 'Data exceeds 1MB limit';
    end if;
    if exists (select 1 from jsonb_array_elements(p_data) q
               where jsonb_typeof(q) is distinct from 'object'
                  or length(trim(coalesce(q->>'question', ''))) = 0
                  or length(trim(coalesce(q->>'answer', ''))) = 0) then
        raise exception 'Every item needs a question and an answer';
    end if;

    -- the same lock as an upload, so no set with these questions can be added while this one is changed
    perform pg_advisory_xact_lock(hashtext('study_set_upload'));
    select encode(extensions.digest(convert_to(data::text, 'UTF8'), 'sha256'), 'hex')
      into v_old from study_sets where id = p_id for update;
    if not found then
        raise exception 'Study set % not found', p_id;
    end if;
    if p_expected_hash is not null and p_expected_hash <> v_old then
        raise exception 'Study set % has changed since you read it: fetch it again', p_id;
    end if;

    v_hash := encode(extensions.digest(convert_to(p_data::text, 'UTF8'), 'sha256'), 'hex');
    if v_hash = v_old then
        return jsonb_build_object('id', p_id, 'questions', jsonb_array_length(p_data), 'replaced', false);
    end if;
    select s.id || ' (' || s.name || ')' into v_other from study_sets s where s.hash = v_hash and s.id <> p_id;
    if found then
        raise exception 'Those questions are already in the library as %', v_other;
    end if;

    update study_sets set data = p_data, hash = v_hash where id = p_id;
    return jsonb_build_object('id', p_id, 'questions', jsonb_array_length(p_data), 'replaced', true);
end;
$$;

-- Rename a set. Same 1-100 character rule as uploads.
create or replace function admin_rename_study_set(p_secret text, p_id text, p_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    if p_name is null or length(trim(p_name)) = 0 or length(trim(p_name)) > 100 then
        raise exception 'Name must be 1-100 characters';
    end if;
    update study_sets set name = trim(p_name) where id = p_id;
    if not found then
        raise exception 'Study set % not found', p_id;
    end if;
end;
$$;

-- Delete a set. Its share link stops working.
create or replace function admin_delete_study_set(p_secret text, p_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    delete from study_sets where id = p_id;
    if not found then
        raise exception 'Study set % not found', p_id;
    end if;
end;
$$;

grant execute on function get_study_set(text)                                          to anon;
grant execute on function admin_check(text)                                            to anon;
grant execute on function admin_upload_study_set(text, text, jsonb, text, jsonb)       to anon;
grant execute on function admin_replace_study_set(text, text, jsonb, text)            to anon;
grant execute on function admin_rename_study_set(text, text, text)                     to anon;
grant execute on function admin_delete_study_set(text, text)                           to anon;
