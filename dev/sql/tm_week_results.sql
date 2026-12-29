/* Course de la semaine (dev/semaine.js) : la meilleure réduction kilométrique de chaque joueur, par semaine.
   Table séparée, sans lien avec les tables du jeu public. kind : solo (seul contre le peloton) ou direct (multijoueur en ligne).
   La table n'est pas lisible depuis le jeu : on passe uniquement par tm_week_submit et tm_week_top,
   qui ne montrent jamais l'identifiant des autres joueurs. */
create table if not exists public.tm_week_results(
  space  text not null check (space in ('dev','prod')),
  univ   text not null check (univ in ('trot','galop')),
  week   date not null check (extract(isodow from week) = 1),            -- le lundi
  kind   text not null check (kind in ('solo','direct')),
  uid    text not null check (uid ~ '^[A-Za-z0-9_-]{4,40}$'),
  pseudo text not null check (char_length(pseudo) between 1 and 24),
  horse  text not null check (char_length(horse) <= 40),
  pts    int  not null check (pts between 640 and 1100),                  -- réduction en dixièmes de seconde : 1’10”0 = 700
  pos    int  not null check (pos between 1 and 20),
  n      int  not null check (n between 2 and 20),
  updated_at timestamptz not null default now(),
  primary key (space, univ, week, kind, uid)
);
create index if not exists tm_week_results_rank on public.tm_week_results(space, univ, week, kind, pts, updated_at);
alter table public.tm_week_results enable row level security;
revoke all on public.tm_week_results from public, anon, authenticated;

/* garde seulement le meilleur temps du joueur ; un jour de marge autour de la semaine pour les fuseaux horaires */
create or replace function public.tm_week_submit(p_space text, p_univ text, p_week date, p_kind text, p_uid text, p_pseudo text, p_horse text, p_pts int, p_pos int, p_n int)
returns json language plpgsql security definer set search_path to 'public' as $$
declare v_best int; v_name text := left(btrim(regexp_replace(coalesce(p_pseudo,''), '[[:cntrl:]<>]', '', 'g')), 24);
begin
  if p_week is null or (now() at time zone 'Europe/Paris')::date not between p_week - 1 and p_week + 7 then
    return json_build_object('ok', false, 'err', 'semaine');
  end if;
  begin
    insert into tm_week_results as t(space,univ,week,kind,uid,pseudo,horse,pts,pos,n)
      values (p_space,p_univ,p_week,p_kind,p_uid,coalesce(nullif(v_name,''),'Joueur'),left(regexp_replace(coalesce(p_horse,''),'[[:cntrl:]<>]','','g'),40),p_pts,p_pos,p_n)
      on conflict (space,univ,week,kind,uid) do update
        set pseudo=excluded.pseudo, horse=excluded.horse, pts=excluded.pts, pos=excluded.pos, n=excluded.n, updated_at=now()
        where excluded.pts < t.pts;
  exception when check_violation or not_null_violation then
    return json_build_object('ok', false, 'err', 'valeurs');
  end;
  select pts into v_best from tm_week_results where space=p_space and univ=p_univ and week=p_week and kind=p_kind and uid=p_uid;
  return json_build_object('ok', true, 'pts', v_best);
end $$;

/* les 50 premiers, le nombre de joueurs et ma place (égalité : le premier arrivé garde sa place) */
create or replace function public.tm_week_top(p_space text, p_univ text, p_week date, p_kind text, p_uid text default null)
returns json language sql stable security definer set search_path to 'public' as $$
  with r as (select pseudo, horse, pts, uid, row_number() over (order by pts, updated_at, uid) k
             from tm_week_results where space=p_space and univ=p_univ and week=p_week and kind=p_kind)
  select json_build_object(
    'top', coalesce((select json_agg(json_build_object('pseudo',pseudo,'horse',horse,'pts',pts,'me',uid is not distinct from p_uid) order by k) from r where k<=50), '[]'::json),
    'total', (select count(*) from r),
    'rank', (select k from r where uid=p_uid));
$$;
revoke all on function public.tm_week_submit(text,text,date,text,text,text,text,int,int,int) from public;
revoke all on function public.tm_week_top(text,text,date,text,text) from public;
grant execute on function public.tm_week_submit(text,text,date,text,text,text,text,int,int,int) to anon, authenticated;
grant execute on function public.tm_week_top(text,text,date,text,text) to anon, authenticated;
