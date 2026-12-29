/* Divisions des Experts (dev/divisions.js). Tables séparées, sans lien avec les tables du jeu public.
   Trois divisions, groupes de 30. Chaque mois, les premiers du groupe montent et les derniers descendent.
   Points : le Challenge de la semaine (place lue dans tm_week_results, semaine rattachée au mois de son dimanche)
   et les 20 meilleures courses en ligne du mois contre au moins un autre joueur.
   Pas de tâche planifiée : le mois précédent d'un groupe est clôturé, une seule fois, quand un de ses joueurs revient.
   Les tables ne sont pas lisibles depuis le jeu : on passe uniquement par tm_div_state et tm_div_submit,
   qui ne montrent jamais l'identifiant des autres joueurs. */
create table if not exists public.tm_div_members(
  space text not null check (space in ('dev','prod')),
  univ  text not null check (univ in ('trot','galop')),
  month date not null check (extract(day from month) = 1),
  uid   text not null check (uid ~ '^[A-Za-z0-9_-]{4,40}$'),
  pseudo text not null check (char_length(pseudo) between 1 and 24),
  div   int not null check (div between 1 and 3),
  grp   int not null check (grp >= 1),
  joined_at timestamptz not null default now(),
  fin_k int, fin_n int, fin_pts int, fin_move int check (fin_move between -1 and 1), -- remplis à la clôture ; 1 = monte
  primary key (space, univ, month, uid)
);
create index if not exists tm_div_members_grp on public.tm_div_members(space, univ, month, div, grp);
create index if not exists tm_div_members_uid on public.tm_div_members(space, univ, uid, month desc);
create table if not exists public.tm_div_races(
  space text not null check (space in ('dev','prod')),
  univ  text not null check (univ in ('trot','galop')),
  month date not null,
  uid   text not null check (uid ~ '^[A-Za-z0-9_-]{4,40}$'),
  rid   text not null check (rid ~ '^[A-Za-z0-9_-]{6,40}$'),
  pts   int not null check (pts between 1 and 25),
  created_at timestamptz not null default now(),
  primary key (space, univ, uid, rid)
);
create index if not exists tm_div_races_month on public.tm_div_races(space, univ, month, uid, pts desc);
alter table public.tm_div_members enable row level security;
alter table public.tm_div_races enable row level security;
revoke all on public.tm_div_members, public.tm_div_races from public, anon, authenticated;

/* le tableau d'un groupe : d = points en ligne, c = points du challenge */
create or replace function public.tm_div_board(p_space text, p_univ text, p_month date, p_div int, p_grp int)
returns table(uid text, pseudo text, d int, c int, pts int, k int, n int) language sql stable security definer set search_path to 'public' as $$
  with m as (select x.uid, x.pseudo, x.joined_at from tm_div_members x where space=p_space and univ=p_univ and month=p_month and div=p_div and grp=p_grp),
  r as (select t.uid, t.pts, row_number() over (partition by t.uid order by t.pts desc) i from tm_div_races t join m using(uid) where t.space=p_space and t.univ=p_univ and t.month=p_month),
  dd as (select r.uid, sum(r.pts)::int s from r where i<=20 group by 1),
  w as (select t.uid, row_number() over (partition by t.week order by t.pts, t.updated_at, t.uid) k, count(*) over (partition by t.week) n
        from tm_week_results t where t.space=p_space and t.univ=p_univ and t.kind='solo' and t.week between p_month-6 and (p_month + interval '1 month')::date-7),
  cc as (select w.uid, sum(case when w.k=1 then 100 when w.k=2 then 80 when w.k=3 then 70 when w.k<=10 then 60 when w.k<=w.n*.25 then 40 when w.k<=w.n*.5 then 25 else 10 end)::int s from w join m using(uid) group by 1),
  a as (select m.*, coalesce(dd.s,0) d, coalesce(cc.s,0) c from m left join dd using(uid) left join cc using(uid))
  select a.uid, a.pseudo, a.d, a.c, a.d+a.c, (row_number() over (order by a.d+a.c desc, a.joined_at, a.uid))::int, (count(*) over ())::int from a;
$$;
/* combien montent et descendent : 5 dans un groupe plein, moins dans un petit groupe */
create or replace function public.tm_div_quota(p_n int) returns int language sql immutable set search_path to 'public' as $$ select least(5, greatest(1, p_n/4)) $$;

create or replace function public.tm_div_state(p_space text, p_univ text, p_uid text, p_pseudo text)
returns json language plpgsql security definer set search_path to 'public' as $$
declare v_m date := date_trunc('month', now() at time zone 'Europe/Paris')::date; me tm_div_members; la tm_div_members; v_div int := 3; v_grp int;
  v_name text := coalesce(nullif(left(btrim(regexp_replace(coalesce(p_pseudo,''), '[[:cntrl:]<>]', '', 'g')), 24),''),'Joueur');
begin
  if p_space not in ('dev','prod') or p_univ not in ('trot','galop') or p_uid is null or p_uid !~ '^[A-Za-z0-9_-]{4,40}$' then
    return json_build_object('ok', false, 'err', 'valeurs');
  end if;
  select * into me from tm_div_members where space=p_space and univ=p_univ and month=v_m and uid=p_uid;
  if me.uid is null then
    perform pg_advisory_xact_lock(hashtextextended('tm_div'||p_space||p_univ, 0));
    select * into me from tm_div_members where space=p_space and univ=p_univ and month=v_m and uid=p_uid;
  end if;
  select * into la from tm_div_members where space=p_space and univ=p_univ and uid=p_uid and month<v_m order by month desc limit 1;
  if la.uid is not null and la.fin_k is null then
    update tm_div_members t set fin_k=b.k, fin_n=b.n, fin_pts=b.pts,
        fin_move=case when b.pts=0 then -1 when b.k<=tm_div_quota(b.n) then 1 when b.n>=4 and b.k>b.n-tm_div_quota(b.n) then -1 else 0 end
      from tm_div_board(p_space,p_univ,la.month,la.div,la.grp) b
      where t.space=p_space and t.univ=p_univ and t.month=la.month and t.uid=b.uid and t.fin_k is null;
    select * into la from tm_div_members where space=p_space and univ=p_univ and uid=p_uid and month=la.month;
  end if;
  if me.uid is null then
    if la.uid is not null then
      v_div := la.div - la.fin_move + case when la.month < (v_m - interval '1 month')::date then 1 else 0 end; -- un mois sans venir : une division de moins
      v_div := least(3, greatest(1, v_div));
    end if;
    select g.grp into v_grp from (select grp, count(*) n from tm_div_members where space=p_space and univ=p_univ and month=v_m and div=v_div group by grp) g where g.n<30 order by g.grp limit 1;
    if v_grp is null then select coalesce(max(grp),0)+1 into v_grp from tm_div_members where space=p_space and univ=p_univ and month=v_m and div=v_div; end if;
    insert into tm_div_members(space,univ,month,uid,pseudo,div,grp) values (p_space,p_univ,v_m,p_uid,v_name,v_div,v_grp) returning * into me;
  elsif me.pseudo <> v_name then
    update tm_div_members set pseudo=v_name where space=p_space and univ=p_univ and month=v_m and uid=p_uid;
  end if;
  return (with b as (select * from tm_div_board(p_space,p_univ,v_m,me.div,me.grp))
    select json_build_object('ok', true, 'month', to_char(v_m,'YYYY-MM'), 'div', me.div, 'grp', me.grp, 'n', max(b.n), 'q', tm_div_quota(max(b.n)),
      'top', json_agg(json_build_object('n', b.pseudo, 'p', b.pts, 'me', b.uid=p_uid) order by b.k),
      'me', (select json_build_object('k', x.k, 'p', x.pts, 'd', x.d, 'c', x.c) from b x where x.uid=p_uid),
      'last', case when la.uid is not null then json_build_object('month', to_char(la.month,'YYYY-MM'), 'div', la.div, 'k', la.fin_k, 'n', la.fin_n, 'p', la.fin_pts, 'to', me.div) end)
    from b);
end $$;

/* p_races : [{id, day, pos, n, hum}], 20 au plus. Rend les identifiants traités, comme tm_rank_submit.
   Une course du mois passé n'est plus acceptée : le mois est clos. */
create or replace function public.tm_div_submit(p_space text, p_univ text, p_uid text, p_races json)
returns json language plpgsql security definer set search_path to 'public' as $$
declare x json; v_t date := (now() at time zone 'Europe/Paris')::date; v_m date := date_trunc('month', v_t)::date; v_day date; v_pos int; v_n int; v_done json[] := '{}'; v_ok int := 0; v_new int;
begin
  if p_races is null or json_typeof(p_races) <> 'array' or json_array_length(p_races) > 20 then return json_build_object('ok', false, 'err', 'valeurs'); end if;
  if not exists (select 1 from tm_div_members where space=p_space and univ=p_univ and month=v_m and uid=p_uid) then return json_build_object('ok', false, 'err', 'membre'); end if;
  perform pg_advisory_xact_lock(hashtextextended('tm_divr'||p_space||p_univ||p_uid, 0));
  for x in select * from json_array_elements(p_races) loop
    v_done := v_done || (x->'id');
    begin
      v_day := least((x->>'day')::date, v_t); v_pos := (x->>'pos')::int; v_n := (x->>'n')::int;
      if v_day is null or v_day < greatest(v_m, v_t-3) or v_pos is null or v_n is null or v_n not between 2 and 8 or v_pos not between 1 and v_n or coalesce((x->>'hum')::int,0) not between 2 and v_n then continue; end if;
      if (select count(*) from tm_div_races where space=p_space and univ=p_univ and uid=p_uid and created_at > now() - interval '1 day') >= 60 then continue; end if;
      insert into tm_div_races(space,univ,month,uid,rid,pts) values (p_space,p_univ,v_m,p_uid,x->>'id',(array[25,18,15,12,10,8,6,4])[v_pos]) on conflict do nothing;
      get diagnostics v_new = row_count; v_ok := v_ok + v_new;
    exception when data_exception or check_violation or not_null_violation then null;
    end;
  end loop;
  return json_build_object('ok', true, 'n', v_ok, 'done', array_to_json(v_done));
end $$;
revoke all on function public.tm_div_board(text,text,date,int,int) from public, anon, authenticated;
revoke all on function public.tm_div_quota(int) from public, anon, authenticated;
revoke all on function public.tm_div_state(text,text,text,text) from public;
revoke all on function public.tm_div_submit(text,text,text,json) from public;
grant execute on function public.tm_div_state(text,text,text,text) to anon, authenticated;
grant execute on function public.tm_div_submit(text,text,text,json) to anon, authenticated;
