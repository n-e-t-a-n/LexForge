-- Case Comics library (lex-forge.vercel.app/comics/)
-- Run this once in the Supabase SQL editor, after supabase_setup.sql (it uses admin_check
-- from that file's library management section). Safe to run again.

create extension if not exists pgcrypto;

-- One row per uploaded comic. `id` is the 8-hex share code; `hash` is the SHA-256 of the
-- comic as the database stores it (worked out here, never sent by the page), used to spot
-- a comic that is already in the library; `data` is the whole comic.
create table if not exists comics (
    id          text primary key,
    hash        text not null unique,
    name        text not null,
    subject     text,
    topic       text,
    case_no     text,
    data        jsonb not null,
    size_bytes  integer not null default 0,
    created_at  timestamptz not null default now()
);
alter table comics add column if not exists size_bytes integer not null default 0;

-- Comics have their own upload log, so they never use up the Q&A upload limit.
-- `ip` is empty when the address can't be read; those uploads share one allowance.
create table if not exists comic_upload_log (
    ip          inet,
    created_at  timestamptz not null default now()
);
alter table comic_upload_log alter column ip drop not null;
create index if not exists comic_upload_log_ip_recent_idx
    on comic_upload_log (ip, created_at desc);

-- No direct table access; everything goes through the functions below.
alter table comics enable row level security;
alter table comic_upload_log enable row level security;
revoke all on comics, comic_upload_log from anon, authenticated;

-- The library list (no comic data, so it stays small; the citation gives each card its G.R. number).
-- Its columns changed on 2026-11-28, so the old one is dropped first.
drop function if exists list_comics();
create or replace function list_comics()
returns table (id text, name text, subject text, topic text, case_no text, cite text, created_at timestamptz)
language sql
security definer
set search_path = public
as $$
    select c.id, c.name, c.subject, c.topic, c.case_no, left(c.data->'case'->>'cite', 200), c.created_at
    from comics c
    order by c.subject nulls last, c.created_at;
$$;

-- One comic by share code. Returns 0 or 1 row.
create or replace function get_comic(p_id text)
returns table (id text, name text, data jsonb)
language sql
security definer
set search_path = public
as $$
    select c.id, c.name, c.data from comics c where c.id = p_id;
$$;

-- Earlier drafts of this file had a hash lookup and a three-argument upload; remove them.
drop function if exists lookup_comic_by_hash(text);
drop function if exists upload_comic(text, text, jsonb);
-- and the one-off address test used at go-live (2026-11-28)
drop function if exists comics_ip_probe();

-- Upload + shape check + duplicate check + rate limits in one call.
-- Answers {"id": share code, "existed": true when the library already had this comic}.
create or replace function upload_comic(
    p_name text,
    p_data jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_hash        text;
    v_size        integer;
    v_existing_id text;
    v_xff         text;
    v_ip          inet;
    v_count       int;
    v_today       int;
    v_day_bytes   bigint;
    v_total       bigint;
    v_new_id      text;
    v_attempts    int := 0;
begin
    if p_name is null or length(trim(p_name)) = 0 or length(trim(p_name)) > 100 then
        raise exception 'Name must be 1-100 characters';
    end if;
    if jsonb_typeof(p_data) is distinct from 'object'
       or jsonb_typeof(p_data->'case') is distinct from 'object'
       or jsonb_typeof(p_data->'cast') is distinct from 'array'
       or jsonb_typeof(p_data->'panels') is distinct from 'array'
       or jsonb_typeof(p_data->'digest_text') is distinct from 'string' then
        raise exception 'Not a case comic: it needs case, cast, panels and digest_text';
    end if;
    v_size := octet_length(p_data::text);
    if v_size > 1048576 then
        raise exception 'Comic exceeds the 1MB limit';
    end if;

    -- The same comic always gives the same text here, however the page spaced it.
    v_hash := encode(extensions.digest(convert_to(p_data::text, 'UTF8'), 'sha256'), 'hex');
    select id into v_existing_id from comics where hash = v_hash;
    if found then
        return jsonb_build_object('id', v_existing_id, 'existed', true);
    end if;

    -- Client IP from PostgREST request headers: the LAST entry of x-forwarded-for, the one
    -- Supabase's proxy adds. A caller can put anything in front of it (tested 2026-11-28).
    begin
        v_xff := current_setting('request.headers', true)::json->>'x-forwarded-for';
        v_ip := nullif(trim(regexp_replace(v_xff, '^.*,', '')), '')::inet;
    exception when others then
        v_ip := null;
    end;

    -- One upload at a time, so a burst of calls can't all pass the counts below together.
    perform pg_advisory_xact_lock(hashtext('comic_upload'));

    -- The same comic may have arrived while this call waited for the lock.
    select id into v_existing_id from comics where hash = v_hash;
    if found then
        return jsonb_build_object('id', v_existing_id, 'existed', true);
    end if;

    -- Rate limit: 20 comic uploads per address per 24h (unknown addresses share one allowance).
    select count(*) into v_count
    from comic_upload_log
    where ip is not distinct from v_ip
      and created_at > now() - interval '24 hours';
    if v_count >= 20 then
        raise exception 'Rate limit reached: 20 comic uploads per day. Try again tomorrow.';
    end if;

    -- Whole-library limits: 200 new comics and 20 MB a day, and 150 MB of comics in all.
    select count(*) into v_today
    from comic_upload_log
    where created_at > now() - interval '24 hours';
    if v_today >= 200 then
        raise exception 'The library has taken all the comics it can today. Try again tomorrow.';
    end if;
    select coalesce(sum(size_bytes), 0) into v_day_bytes
    from comics
    where created_at > now() - interval '24 hours';
    if v_day_bytes + v_size > 20971520 then
        raise exception 'The library has taken all the comics it can today. Try again tomorrow.';
    end if;
    select coalesce(sum(size_bytes), 0) into v_total from comics;
    if v_total + v_size > 157286400 then
        raise exception 'The library is full. Ask the admin to make room.';
    end if;

    -- The log only needs the last day; keep it short.
    delete from comic_upload_log where created_at < now() - interval '2 days';

    loop
        v_attempts := v_attempts + 1;
        v_new_id := encode(extensions.gen_random_bytes(4), 'hex');
        begin
            insert into comics (id, hash, name, subject, topic, case_no, data, size_bytes)
            values (v_new_id, v_hash, trim(p_name),
                    left(p_data->'case'->>'subject', 100),
                    left(p_data->'case'->>'topic', 100),
                    left(p_data->'case'->>'no', 20),
                    p_data, v_size);
            exit;
        exception
            when unique_violation then
                select id into v_existing_id from comics where hash = v_hash;
                if found then return jsonb_build_object('id', v_existing_id, 'existed', true); end if;
                if v_attempts >= 5 then
                    raise exception 'Could not allocate unique id after 5 attempts';
                end if;
        end;
    end loop;

    insert into comic_upload_log (ip) values (v_ip);

    return jsonb_build_object('id', v_new_id, 'existed', false);
end;
$$;

-- Rename and delete, behind the same admin passphrase as the Q&A library.
create or replace function admin_rename_comic(p_secret text, p_id text, p_name text)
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
    update comics set name = trim(p_name) where id = p_id;
    if not found then
        raise exception 'Comic % not found', p_id;
    end if;
end;
$$;

-- Replace a comic's content and keep its share code and name (for a comic redrawn after it was uploaded).
create or replace function admin_replace_comic(p_secret text, p_id text, p_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_hash  text;
    v_size  integer;
    v_other text;
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    if jsonb_typeof(p_data) is distinct from 'object'
       or jsonb_typeof(p_data->'case') is distinct from 'object'
       or jsonb_typeof(p_data->'cast') is distinct from 'array'
       or jsonb_typeof(p_data->'panels') is distinct from 'array'
       or jsonb_typeof(p_data->'digest_text') is distinct from 'string' then
        raise exception 'Not a case comic: it needs case, cast, panels and digest_text';
    end if;
    v_size := octet_length(p_data::text);
    if v_size > 1048576 then
        raise exception 'Comic exceeds the 1MB limit';
    end if;
    v_hash := encode(extensions.digest(convert_to(p_data::text, 'UTF8'), 'sha256'), 'hex');
    select id into v_other from comics where hash = v_hash and id <> p_id;
    if found then
        raise exception 'That comic is already in the library as %', v_other;
    end if;
    update comics
       set data = p_data, hash = v_hash, size_bytes = v_size,
           subject = left(p_data->'case'->>'subject', 100),
           topic = left(p_data->'case'->>'topic', 100),
           case_no = left(p_data->'case'->>'no', 20)
     where id = p_id;
    if not found then
        raise exception 'Comic % not found', p_id;
    end if;
    return jsonb_build_object('id', p_id, 'replaced', true);
end;
$$;

create or replace function admin_delete_comic(p_secret text, p_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    delete from comics where id = p_id;
    if not found then
        raise exception 'Comic % not found', p_id;
    end if;
end;
$$;

grant execute on function list_comics()                              to anon;
grant execute on function get_comic(text)                            to anon;
grant execute on function upload_comic(text, jsonb)                  to anon;
grant execute on function admin_rename_comic(text, text, text)       to anon;
grant execute on function admin_delete_comic(text, text)             to anon;
grant execute on function admin_replace_comic(text, text, jsonb)    to anon;
