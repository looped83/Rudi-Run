-- Rudi Runs: shared leaderboard (Supabase / Postgres)
-- Mirrors the live database. Run once in the Supabase SQL editor of a fresh project.
--
-- Competition model
--   * Every run that makes the Top 10 at the moment it ends is stored as its own entry and stays.
--     A player may hold several places; a better run never replaces an older one.
--   * An entry keeps the name it was set under (renaming only affects later runs).
--
-- Security model
--   * Everyone (anon) may READ the leaderboard columns – but not the pseudonymous player id.
--   * Nobody may write the table directly. Writes go through rudi_run(), which validates input,
--     stores only runs that reach the Top 10 and throttles to one entry per player every 3 seconds.
--   * rudi_run() also refuses scores no real run can reach (see "plausible" below). That stops
--     casual cheating, not a determined one: zone and treats come from the browser as well.
--   * p_run is a random id per run from the browser: a resend after a lost answer is not stored twice.
--   * Every round first registers its run id with rudi_start(), which notes the server time. rudi_run()
--     only takes runs it knows and checks zone, treats and score against the time that has passed:
--     a forged score needs as long as a real run would, it can no longer be sent in a second.
--   * rudi_forget() deletes a player's entries, start times and cloud save (menu "Datenschutz").

create table if not exists public.rudi_runs (
  id         bigint generated always as identity primary key,
  run        uuid        unique,
  player     uuid        not null,
  nick       text        not null check (char_length(nick) between 1 and 14),
  score      integer     not null check (score between 1 and 5000000),
  zone       smallint    not null default 0 check (zone between 0 and 50),
  treats     integer     not null default 0 check (treats between 0 and 100000),
  created_at timestamptz not null default now()
);

create index if not exists rudi_runs_rank_idx on public.rudi_runs (score desc, created_at asc);
create index if not exists rudi_runs_player_idx on public.rudi_runs (player, created_at desc);

alter table public.rudi_runs enable row level security;

drop policy if exists rudi_runs_read on public.rudi_runs;
create policy rudi_runs_read on public.rudi_runs
  for select to anon, authenticated using (true);

-- column-level read access: the player id and run id stay private
revoke all on public.rudi_runs from anon, authenticated;
grant select (id, nick, score, zone, treats, created_at) on public.rudi_runs to anon, authenticated;

-- start times of rounds: written only by rudi_start(), read only by rudi_run(); kept 7 days, so a run
-- that waits offline or for a name can still be sent later
create table if not exists public.rudi_starts (
  run        uuid        primary key,
  player     uuid        not null,
  started_at timestamptz not null default now()
);
create index if not exists rudi_starts_age_idx on public.rudi_starts (started_at);
alter table public.rudi_starts enable row level security;
revoke all on public.rudi_starts from anon, authenticated;

-- a round begins: note the server time for its run id (a second call keeps the first time)
create or replace function public.rudi_start(p_player uuid, p_run uuid)
returns boolean
language plpgsql
security definer
set search_path to ''
as $$
begin
  if p_player is null or p_run is null then raise exception 'invalid'; end if;
  delete from public.rudi_starts where started_at < now() - interval '7 days';
  insert into public.rudi_starts (run, player) values (p_run, p_player) on conflict (run) do nothing;
  return true;
end;
$$;

-- store a run if it reaches the Top 10; returns {"id": entry id or null, "rank": 1–10 or 0}
create or replace function public.rudi_run(
  p_player uuid, p_nick text, p_score integer, p_zone integer, p_treats integer, p_run uuid
) returns json
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_nick text := btrim(left(regexp_replace(coalesce(p_nick,''), '[^[:alnum:] ÄÖÜäöüß._-]', '', 'g'), 14));
  v_zone integer := least(greatest(coalesce(p_zone, 0), 0), 50);
  v_treats integer := least(greatest(coalesce(p_treats, 0), 0), 100000);
  v_id bigint;
  v_rank integer;
  v_secs double precision;
begin
  if p_player is null or p_score is null or p_score < 1 or p_score > 5000000 then
    raise exception 'invalid';
  end if;
  -- no anonymous entries: a name is required, the old placeholder is refused
  if v_nick = '' or v_nick = 'Rudi-Fan' then raise exception 'no_name'; end if;
  -- plausible: score = distance / 10 + bonus (js/game/update.js). Per zone (4000 distance) a run
  -- earns at most 400 distance points + about 420 for near misses and smashed obstacles, and
  -- meets at most about 170 treats worth up to 1000 each (sock 100 x combo 5 x zoom 2).
  if v_treats > (v_zone + 1) * 250 or p_score > (v_zone + 1) * 1000 + v_treats * 1000 then
    raise exception 'implausible';
  end if;
  -- the same run sent again (answer lost on the way): report the stored entry
  if p_run is not null then
    select id into v_id from public.rudi_runs where run = p_run and player = p_player;
    if found then
      select count(*) + 1 into v_rank from public.rudi_runs r, public.rudi_runs m
        where m.id = v_id and (r.score > m.score or (r.score = m.score and r.created_at < m.created_at));
      return json_build_object('id', v_id, 'rank', case when v_rank <= 10 then v_rank else 0 end);
    end if;
  end if;
  -- only rounds registered by rudi_start() count. Their time since the start (at most an hour, as a
  -- run sent days later says nothing about its length) bounds what they can have reached: Rudi runs
  -- at most about 385 distance a second (top speed of the 4th lap with zoomies), so a zone takes at
  -- least 10 s; at most about 6 treats a second (the arches of Mauerpark), at most 60 points a second
  -- for distance, near misses and smashes, and on average far below 500 points per treat.
  select extract(epoch from now() - started_at) into v_secs
    from public.rudi_starts where run = p_run and player = p_player;
  if not found then raise exception 'no_start'; end if;
  v_secs := least(v_secs, 3600);
  if v_zone > v_secs / 10 or v_treats > v_secs * 6 + 10
     or p_score > v_secs * 60 + v_treats * 500 + 100 then
    raise exception 'implausible';
  end if;
  if exists (select 1 from public.rudi_runs
             where player = p_player and created_at > now() - interval '3 seconds') then
    raise exception 'too_fast';
  end if;
  -- equal scores: the older entry keeps the better place
  select count(*) + 1 into v_rank from public.rudi_runs where score >= p_score;
  if v_rank > 10 then return json_build_object('id', null, 'rank', 0); end if;
  insert into public.rudi_runs (run, player, nick, score, zone, treats)
    values (p_run, p_player, v_nick, p_score, v_zone, v_treats)
    returning id into v_id;
  return json_build_object('id', v_id, 'rank', v_rank);
end;
$$;

-- best score of one player (0 if no entry)
create or replace function public.rudi_best(p_player uuid)
returns integer
language sql
stable
security definer
set search_path to ''
as $$
  select coalesce((select max(score) from public.rudi_runs where player = p_player), 0);
$$;

-- compatibility for app versions up to 1.6.8 (until their service worker updates):
-- rudi_scores as a read-only view and rudi_submit() on top of rudi_run()
create or replace view public.rudi_scores with (security_invoker = on) as
  select id, nick, score as best, zone, treats, created_at as updated_at from public.rudi_runs;
grant select on public.rudi_scores to anon, authenticated;

create or replace function public.rudi_submit(
  p_player uuid, p_nick text, p_score integer, p_zone integer, p_treats integer
) returns integer
language plpgsql
security definer
set search_path to ''
as $$
begin
  -- old clients have no start time for their runs: they no longer reach the leaderboard
  return public.rudi_best(p_player);
end;
$$;

revoke all on function public.rudi_start(uuid, uuid) from public;
grant execute on function public.rudi_start(uuid, uuid) to anon, authenticated;
revoke all on function public.rudi_run(uuid, text, integer, integer, integer, uuid) from public;
revoke all on function public.rudi_submit(uuid, text, integer, integer, integer) from public;
revoke all on function public.rudi_best(uuid) from public;
grant execute on function public.rudi_run(uuid, text, integer, integer, integer, uuid) to anon, authenticated;
grant execute on function public.rudi_submit(uuid, text, integer, integer, integer) to anon, authenticated;
grant execute on function public.rudi_best(uuid) to anon, authenticated;

-- ---------- cloud save: progress backed up under a private code (js/save.js) ----------
-- The browser makes a random 8-character code and saves its progress under it. Entering that code
-- on a new install restores the progress and the player id. Only a SHA-256 hash of the code is
-- stored; nobody can read the table directly, only the two functions below.
create table if not exists public.rudi_saves (
  player     uuid        primary key,
  code_hash  bytea       not null unique,
  data       jsonb       not null,
  updated_at timestamptz not null default now()
);

alter table public.rudi_saves enable row level security;
revoke all on public.rudi_saves from anon, authenticated;

-- save the progress of a player; the code fixed on the first save must match later ones
create or replace function public.rudi_save(p_player uuid, p_code text, p_data jsonb)
returns boolean
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_hash bytea;
  v_row public.rudi_saves;
begin
  if p_player is null or coalesce(p_code, '') !~ '^[A-Z2-9]{8}$'
     or jsonb_typeof(p_data) is distinct from 'object' or pg_column_size(p_data) > 4096 then
    raise exception 'invalid';
  end if;
  v_hash := extensions.digest(p_code, 'sha256');
  select * into v_row from public.rudi_saves where player = p_player;
  if found then
    if v_row.code_hash <> v_hash then raise exception 'forbidden'; end if;
    if v_row.updated_at > now() - interval '3 seconds' then raise exception 'too_fast'; end if;
    update public.rudi_saves set data = p_data, updated_at = now() where player = p_player;
  else
    insert into public.rudi_saves (player, code_hash, data) values (p_player, v_hash, p_data);
  end if;
  return true;
end;
$$;

-- the saved progress for a code (null if unknown), with the player id under "pid"
create or replace function public.rudi_load(p_code text)
returns jsonb
language sql
stable
security definer
set search_path to ''
as $$
  select data || jsonb_build_object('pid', player)
    from public.rudi_saves
    where code_hash = extensions.digest(upper(coalesce(p_code, '')), 'sha256');
$$;

revoke all on function public.rudi_save(uuid, text, jsonb) from public;
revoke all on function public.rudi_load(text) from public;
grant execute on function public.rudi_save(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.rudi_load(text) to anon, authenticated;

-- ---------- privacy ----------
-- delete everything stored for a player: leaderboard entries, start times and the cloud save.
-- The player id is never readable by others, so knowing it proves who asks
create or replace function public.rudi_forget(p_player uuid)
returns integer
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_n integer;
begin
  if p_player is null then raise exception 'invalid'; end if;
  delete from public.rudi_runs where player = p_player;
  get diagnostics v_n = row_count;
  delete from public.rudi_starts where player = p_player;
  delete from public.rudi_saves where player = p_player;
  return v_n;
end;
$$;

revoke all on function public.rudi_forget(uuid) from public;
grant execute on function public.rudi_forget(uuid) to anon, authenticated;
