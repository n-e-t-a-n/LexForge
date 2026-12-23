-- Subjects for both libraries (LexForge Q&A and Case Comics)
-- Run this last, after supabase_setup.sql and comics_setup.sql. Safe to run again.
--
-- A subject is a course from the prospectus, with a short description. A Q&A set or a comic can sit
-- under more than one subject. The library pages group by subject, and a set's type (Bar Q&A,
-- Recitation, Multiple Choice, True or False, Drill) feeds the filter on a subject's list.

create table if not exists subjects (
    id           text primary key,                  -- short code used in links: ?subject=pfr
    name         text not null unique,
    description  text not null default '',
    created_at   timestamptz not null default now()
);

-- Which subjects a Q&A set sits under, and where in each subject's list.
create table if not exists study_set_subjects (
    set_id      text not null references study_sets(id) on delete cascade,
    subject_id  text not null references subjects(id) on delete cascade,
    position    integer not null default 0,
    primary key (set_id, subject_id)
);

-- The same for comics. `home` marks the comic's own subject; the others are subjects its ruling
-- also belongs to, with the reason in `note`.
create table if not exists comic_subjects (
    comic_id    text not null references comics(id) on delete cascade,
    subject_id  text not null references subjects(id) on delete cascade,
    position    integer not null default 0,
    home        boolean not null default false,
    note        text,
    primary key (comic_id, subject_id)
);

-- A set's type. Empty until the set is filed.
alter table study_sets add column if not exists kind text;

-- No direct table access; everything goes through the functions below.
alter table subjects            enable row level security;
alter table study_set_subjects  enable row level security;
alter table comic_subjects      enable row level security;
revoke all on subjects, study_set_subjects, comic_subjects from anon, authenticated;

-- The subjects: the courses in the prospectus, each with a one- or two-line description. A subject already
-- in the table is left as it is, so a name or description changed later (admin_save_subject) is kept.
insert into subjects (id, name, description) values
    ('atp', 'Agency, Trust and Partnership Law', 'Partnership, agency and trusts under the Civil Code.'),
    ('ethics', 'Basic Legal and Judicial Ethics', 'The duties and discipline of lawyers and judges.'),
    ('civpro1', 'Civil Procedure I', 'A civil case from filing to judgment (Rules 1 to 36).'),
    ('civpro2', 'Civil Procedure II', 'Appeals, provisional remedies and special civil actions (Rules 37 to 71).'),
    ('consti1', 'Constitutional Law I', 'The structure and powers of government, and the State''s immunity from suit.'),
    ('consti2', 'Constitutional Law II', 'The Bill of Rights and the limits on government power.'),
    ('corp', 'Corporation and Basic Securities Law', 'The Revised Corporation Code and the Securities Regulation Code.'),
    ('crimlaw1', 'Criminal Law I', 'Book One of the Revised Penal Code: felonies, liability and penalties.'),
    ('crimlaw2', 'Criminal Law II', 'Book Two of the Revised Penal Code and special penal laws.'),
    ('crimpro', 'Criminal Procedure', 'A criminal case from complaint to appeal (Rules 110 to 127).'),
    ('intro', 'Introduction to Law and the Legal System', 'What law is and how the Philippine legal system is organized.'),
    ('labor', 'Labor Law and Social Legislations', 'Labor standards, plus SSS, GSIS and seafarers'' claims.'),
    ('lrw', 'Legal Research and Writing', 'Finding the law and writing it up.'),
    ('oblicon', 'Obligations and Contracts', 'Obligations and contracts under the Civil Code, with Sales.'),
    ('pfr', 'Persons and Family Law', 'The Civil Code''s opening articles and the Family Code.'),
    ('philo', 'Philosophy of Law', 'Schools of legal thought and what makes law binding.'),
    ('pil', 'Public International Law', 'The law between states: treaties, jurisdiction, immunities and state responsibility.'),
    ('statcon', 'Statutory Construction', 'How statutes take effect and how they are read.'),
    ('admin', 'Administrative, Civil Service and Election Laws', 'Government agencies, public officers, the civil service and elections.'),
    ('commlaw1', 'Commercial Laws I', 'Credit transactions, negotiable instruments and banking laws.'),
    ('evidence', 'Evidence', 'What may be proved in court, and how (Rules 128 to 133).'),
    ('negotiation', 'Negotiation and Conflict Resolution Skills', 'Negotiation, mediation and arbitration for settling disputes.'),
    ('property', 'Property and Land Laws', 'Property, ownership and easements under the Civil Code, and land registration.'),
    ('succession', 'Basic Succession Law', 'Wills, legitimes and intestacy under the Civil Code.'),
    ('tax', 'Basic Taxation Law', 'The power to tax, national and local taxes, and tax remedies.')
on conflict (id) do nothing;

-- The subjects, each with how many sets and comics it holds. Both library pages start here.
create or replace function list_subjects()
returns table (id text, name text, description text, set_count int, comic_count int)
language sql
security definer
set search_path = public
as $$
    select s.id, s.name, s.description,
           (select count(*)::int from study_set_subjects l where l.subject_id = s.id),
           (select count(*)::int from comic_subjects l where l.subject_id = s.id)
    from subjects s
    order by s.name;
$$;

-- The Q&A library list. The first four columns are what the page has always received; `kind` is the
-- set's type and `subjects` maps each subject the set sits under to its place in that subject's list,
-- for example {"civpro2": 12}. A set nobody has filed yet has {}.
-- Its columns changed on 2026-12-05, so the old one is dropped first.
drop function if exists list_study_sets();
create function list_study_sets()
returns table (id text, name text, created_at timestamptz, question_count int, kind text, subjects jsonb)
language sql
security definer
set search_path = public
as $$
    select s.id, s.name, s.created_at, jsonb_array_length(s.data)::int, s.kind,
           coalesce((select jsonb_object_agg(l.subject_id, l.position) from study_set_subjects l where l.set_id = s.id), '{}'::jsonb)
    from study_sets s
    order by s.created_at desc;
$$;

-- The comics library list. The first eight columns are unchanged; `title` is the comic's short title,
-- `subjects` works as above, and `home` is the comic's own subject.
drop function if exists list_comics();
create function list_comics()
returns table (id text, name text, subject text, topic text, case_no text, cite text, full_title text, created_at timestamptz,
               title text, subjects jsonb, home text)
language sql
security definer
set search_path = public
as $$
    select c.id, c.name, c.subject, c.topic, c.case_no, left(c.data->'case'->>'cite', 200),
           left(c.data->'case'->>'full_title', 300), c.created_at,
           left(c.data->'case'->>'short_title', 200),
           coalesce((select jsonb_object_agg(l.subject_id, l.position) from comic_subjects l where l.comic_id = c.id), '{}'::jsonb),
           (select l.subject_id from comic_subjects l where l.comic_id = c.id and l.home limit 1)
    from comics c
    order by c.subject nulls last, c.created_at;
$$;

-- Add a subject, or change its name or description. Behind the admin passphrase, like every change.
create or replace function admin_save_subject(p_secret text, p_id text, p_name text, p_description text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    if p_id is null or p_id !~ '^[a-z][a-z0-9-]{1,29}$' then
        raise exception 'A subject code is 2-30 characters: small letters, digits and dashes, starting with a letter';
    end if;
    if p_name is null or length(trim(p_name)) = 0 or length(trim(p_name)) > 100 then
        raise exception 'Name must be 1-100 characters';
    end if;
    if length(coalesce(p_description, '')) > 500 then
        raise exception 'Description must be 500 characters or fewer';
    end if;
    insert into subjects (id, name, description) values (p_id, trim(p_name), trim(coalesce(p_description, '')))
    on conflict (id) do update set name = excluded.name, description = excluded.description;
end;
$$;

-- File a Q&A set: its type, and the subjects it sits under with its place in each,
-- for example p_subjects = {"civpro2": 12}. This replaces the set's earlier filing.
create or replace function admin_file_study_set(p_secret text, p_id text, p_kind text, p_subjects jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    if jsonb_typeof(p_subjects) is distinct from 'object' then
        raise exception 'Subjects must be a JSON object of subject code to position';
    end if;
    if exists (select 1 from jsonb_object_keys(p_subjects) k where not exists (select 1 from subjects s where s.id = k)) then
        raise exception 'Unknown subject code';
    end if;
    update study_sets set kind = nullif(left(trim(coalesce(p_kind, '')), 30), '') where id = p_id;
    if not found then
        raise exception 'Study set % not found', p_id;
    end if;
    delete from study_set_subjects where set_id = p_id;
    insert into study_set_subjects (set_id, subject_id, position)
    select p_id, e.key, coalesce((e.value #>> '{}')::int, 0) from jsonb_each(p_subjects) e;
end;
$$;

-- File a comic: its home subject, and every subject it sits under with its place in each.
-- The home subject must be one of them. This replaces the comic's earlier filing.
create or replace function admin_file_comic(p_secret text, p_id text, p_home text, p_subjects jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if not admin_check(p_secret) then
        raise exception 'Wrong admin passphrase';
    end if;
    if jsonb_typeof(p_subjects) is distinct from 'object' then
        raise exception 'Subjects must be a JSON object of subject code to position';
    end if;
    if exists (select 1 from jsonb_object_keys(p_subjects) k where not exists (select 1 from subjects s where s.id = k)) then
        raise exception 'Unknown subject code';
    end if;
    if p_home is null or not (p_subjects ? p_home) then
        raise exception 'The home subject must be one of the comic''s subjects';
    end if;
    if not exists (select 1 from comics c where c.id = p_id) then
        raise exception 'Comic % not found', p_id;
    end if;
    delete from comic_subjects where comic_id = p_id;
    insert into comic_subjects (comic_id, subject_id, position, home)
    select p_id, e.key, coalesce((e.value #>> '{}')::int, 0), e.key = p_home from jsonb_each(p_subjects) e;
end;
$$;

grant execute on function list_subjects()                                  to anon;
grant execute on function list_study_sets()                                to anon;
grant execute on function list_comics()                                    to anon;
grant execute on function admin_save_subject(text, text, text, text)       to anon;
grant execute on function admin_file_study_set(text, text, text, jsonb)    to anon;
grant execute on function admin_file_comic(text, text, text, jsonb)        to anon;
