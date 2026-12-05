-- Rudi Runs: shared leaderboard (Supabase / Postgres)
-- Mirrors the live database. Run once in the Supabase SQL editor of a fresh project.
--
-- Security model
--   * Everyone (anon) may READ the leaderboard columns – but not the pseudonymous player id.
--   * Nobody may write the table directly. Writes go through rudi_submit(), which validates input,
--     keeps only the personal best and throttles to one call per player every 3 seconds.
--   * rudi_submit() also refuses scores no real run can reach (see "plausible" below). That stops
--     casual cheating, not a determined one: zone and treats come from the browser as well.
--   * rudi_best() lets a browser re-sync its locally cached best score (needs the player id).

create table if not exists public.rudi_scores (
  id         bigint generated always as identity primary key,
  player     uuid        not null unique,
  nick       text        not null check (char_length(nick) between 1 and 14),
  best       integer     not null check (best between 0 and 5000000),
  zone       smallint    not null default 0 check (zone between 0 and 50),
  treats     integer     not null default 0 check (treats between 0 and 100000),
  updated_at timestamptz not null default now()
);

create index if not exists rudi_scores_best_idx on public.rudi_scores (best desc);

alter table public.rudi_scores enable row level security;

drop policy if exists rudi_scores_read on public.rudi_scores;
create policy rudi_scores_read on public.rudi_scores
  for select to anon, authenticated using (true);

-- column-level read access: the player id stays private
revoke all on public.rudi_scores from anon, authenticated;
grant select (id, nick, best, zone, treats, updated_at) on public.rudi_scores to anon, authenticated;

-- submit a score (p_score = 0 only updates the nickname)
create or replace function public.rudi_submit(
  p_player uuid, p_nick text, p_score integer, p_zone integer, p_treats integer
) returns integer
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_nick text := left(regexp_replace(coalesce(p_nick,''), '[^[:alnum:] ÄÖÜäöüß._-]', '', 'g'), 14);
  v_row public.rudi_scores;
begin
  if p_player is null or p_score is null or p_score < 0 or p_score > 5000000 then
    raise exception 'invalid';
  end if;
  v_nick := btrim(v_nick);
  -- no anonymous entries: a name is required, the old placeholder is refused
  if v_nick = '' or v_nick = 'Rudi-Fan' then raise exception 'no_name'; end if;
  -- plausible: score = distance / 10 + bonus (js/game/update.js). Per zone (4000 distance) a run
  -- earns at most 400 distance points + about 420 for near misses and smashed obstacles, and
  -- meets at most about 170 treats worth up to 1000 each (sock 100 x combo 5 x zoom 2).
  if p_score > 0 and (
    coalesce(p_treats, 0) > (greatest(coalesce(p_zone, 0), 0) + 1) * 250 or
    p_score > (greatest(coalesce(p_zone, 0), 0) + 1) * 1000 + greatest(coalesce(p_treats, 0), 0) * 1000
  ) then
    raise exception 'implausible';
  end if;
  select * into v_row from public.rudi_scores where player = p_player;
  if found then
    if v_row.updated_at > now() - interval '3 seconds' then
      raise exception 'too_fast';
    end if;
    update public.rudi_scores
      set nick = v_nick,
          best = greatest(best, p_score),
          zone = case when p_score > best then least(greatest(coalesce(p_zone,0),0),50) else zone end,
          treats = case when p_score > best then least(greatest(coalesce(p_treats,0),0),100000) else treats end,
          updated_at = now()
      where player = p_player
      returning best into v_row.best;
    return v_row.best;
  else
    insert into public.rudi_scores (player, nick, best, zone, treats)
      values (p_player, v_nick, p_score, least(greatest(coalesce(p_zone,0),0),50), least(greatest(coalesce(p_treats,0),0),100000));
    return p_score;
  end if;
end;
$$;

-- current best of one player (0 if no entry), used to re-sync the browser cache
create or replace function public.rudi_best(p_player uuid)
returns integer
language sql
stable
security definer
set search_path to ''
as $$
  select coalesce((select best from public.rudi_scores where player = p_player), 0);
$$;

revoke all on function public.rudi_submit(uuid, text, integer, integer, integer) from public;
revoke all on function public.rudi_best(uuid) from public;
grant execute on function public.rudi_submit(uuid, text, integer, integer, integer) to anon, authenticated;
grant execute on function public.rudi_best(uuid) to anon, authenticated;
