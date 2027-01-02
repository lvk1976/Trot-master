/* Course du jour (dev/quotidien.js) : la meilleure réduction kilométrique de chaque joueur, par jour. Trois essais au plus.
   Table séparée, sans lien avec les tables du jeu public. Le jour est celui du jeu (temps universel : il change à 1 h du matin
   à Paris en hiver, 2 h en été). Un résultat est accepté le jour même, plus 20 minutes pour une course commencée juste avant la fin.
   La table n'est pas lisible depuis le jeu : on passe uniquement par tm_day_submit et tm_day_top,
   qui ne montrent jamais l'identifiant des autres joueurs. */
create table if not exists public.tm_day_results(
  space  text not null check (space in ('dev','prod')),
  univ   text not null check (univ in ('trot','galop')),
  day    date not null,
  uid    text not null check (uid ~ '^[A-Za-z0-9_-]{4,40}$'),
  pseudo text not null check (char_length(pseudo) between 1 and 24),
  pts    int  not null check (pts between 450 and 1300),                  -- réduction en dixièmes de seconde : 1’10”0 = 700
  pos    int  not null check (pos between 1 and 20),
  n      int  not null check (n between 2 and 20),
  updated_at timestamptz not null default now(),
  primary key (space, univ, day, uid)
);
create index if not exists tm_day_results_rank on public.tm_day_results(space, univ, day, pts, updated_at);
alter table public.tm_day_results enable row level security;
revoke all on public.tm_day_results from public, anon, authenticated;

/* garde seulement le meilleur temps du joueur */
create or replace function public.tm_day_submit(p_space text, p_univ text, p_day date, p_uid text, p_pseudo text, p_pts int, p_pos int, p_n int)
returns json language plpgsql security definer set search_path to 'public' as $$
declare v_best int; v_now timestamp := now() at time zone 'utc'; v_name text := left(btrim(regexp_replace(coalesce(p_pseudo,''), '[[:cntrl:]<>]', '', 'g')), 24);
begin
  if p_day is null or v_now < p_day or v_now >= p_day + interval '1 day 20 minutes' then
    return json_build_object('ok', false, 'err', 'jour');
  end if;
  begin
    insert into tm_day_results as t(space,univ,day,uid,pseudo,pts,pos,n)
      values (p_space,p_univ,p_day,p_uid,coalesce(nullif(v_name,''),'Joueur'),p_pts,p_pos,p_n)
      on conflict (space,univ,day,uid) do update
        set pseudo=excluded.pseudo, pts=excluded.pts, pos=excluded.pos, n=excluded.n, updated_at=now()
        where excluded.pts < t.pts;
  exception when check_violation or not_null_violation then
    return json_build_object('ok', false, 'err', 'valeurs');
  end;
  select pts into v_best from tm_day_results where space=p_space and univ=p_univ and day=p_day and uid=p_uid;
  return json_build_object('ok', true, 'pts', v_best);
end $$;

/* les 50 premiers, le nombre de joueurs, ma place (égalité : le premier arrivé garde sa place), et si le classement est définitif */
create or replace function public.tm_day_top(p_space text, p_univ text, p_day date, p_uid text default null)
returns json language sql stable security definer set search_path to 'public' as $$
  with r as (select pseudo, pts, uid, row_number() over (order by pts, updated_at, uid) k
             from tm_day_results where space=p_space and univ=p_univ and day=p_day)
  select json_build_object(
    'top', coalesce((select json_agg(json_build_object('pseudo',pseudo,'pts',pts,'me',uid is not distinct from p_uid) order by k) from r where k<=50), '[]'::json),
    'total', (select count(*) from r),
    'rank', (select k from r where uid=p_uid),
    'fini', (now() at time zone 'utc') >= p_day + interval '1 day 20 minutes');
$$;
revoke all on function public.tm_day_submit(text,text,date,text,text,int,int,int) from public;
revoke all on function public.tm_day_top(text,text,date,text) from public;
grant execute on function public.tm_day_submit(text,text,date,text,text,int,int,int) to anon, authenticated;
grant execute on function public.tm_day_top(text,text,date,text) to anon, authenticated;
