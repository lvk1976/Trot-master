/* Classements des drivers (jockeys au galop) et des entraîneurs (dev/classements.js).
   Tables séparées, sans lien avec les tables du jeu public.
   tm_rank_races : une ligne par course comptée ; elle évite de compter deux fois un envoi répété et limite le nombre de courses par jour.
   tm_rank_month : les totaux par mois. L'année est la somme de ses mois.
   role : driver (toutes les courses du joueur) ou entraineur (celles courues avec un cheval de son écurie).
   Les tables ne sont pas lisibles depuis le jeu : on passe uniquement par tm_rank_submit et tm_rank_top,
   qui ne montrent jamais l'identifiant des autres joueurs. */
create table if not exists public.tm_rank_races(
  space text not null check (space in ('dev','prod')),
  univ  text not null check (univ in ('trot','galop')),
  uid   text not null check (uid ~ '^[A-Za-z0-9_-]{4,40}$'),
  rid   text not null check (rid ~ '^[A-Za-z0-9_-]{6,40}$'),
  day   date not null,
  level text not null check (level in ('debutant','medium','confirme')),
  disc  text not null check ((univ='trot' and disc in ('attele','monte')) or (univ='galop' and disc in ('plat','obstacle'))),
  own   boolean not null,
  win   boolean not null,
  created_at timestamptz not null default now(),
  primary key (space, univ, uid, rid)
);
create index if not exists tm_rank_races_day on public.tm_rank_races(space, univ, uid, day);

create table if not exists public.tm_rank_month(
  space text not null, univ text not null, role text not null check (role in ('driver','entraineur')),
  level text not null, disc text not null, month date not null check (extract(day from month) = 1),
  uid text not null, pseudo text not null, ecurie text not null,
  wins int not null default 0, races int not null default 0, last_win timestamptz,
  primary key (space, univ, role, level, month, disc, uid)
);
create index if not exists tm_rank_month_uid on public.tm_rank_month(space, univ, uid);
alter table public.tm_rank_races enable row level security;
alter table public.tm_rank_month enable row level security;
revoke all on public.tm_rank_races, public.tm_rank_month from public, anon, authenticated;

/* p_races : [{id, day, lv, disc, own, win}], 50 au plus. Une course se déclare dans les 3 jours (panne de réseau).
   Rend la liste des identifiants traités (acceptés, déjà connus ou refusés pour de bon) : le jeu les retire de sa file. */
create or replace function public.tm_rank_submit(p_space text, p_univ text, p_uid text, p_pseudo text, p_ecurie text, p_races json)
returns json language plpgsql security definer set search_path to 'public' as $$
declare x json; v_day date; v_today date := (now() at time zone 'Europe/Paris')::date; v_done json[] := '{}'; v_ok int := 0; v_new int; v_role text;
  v_name text := left(btrim(regexp_replace(coalesce(p_pseudo,''), '[[:cntrl:]<>]', '', 'g')), 24);
  v_ec   text := left(btrim(regexp_replace(coalesce(p_ecurie,''), '[[:cntrl:]<>]', '', 'g')), 32);
begin
  if p_races is null or json_typeof(p_races) <> 'array' or json_array_length(p_races) > 50 then
    return json_build_object('ok', false, 'err', 'valeurs');
  end if;
  v_name := coalesce(nullif(v_name,''),'Joueur'); v_ec := coalesce(nullif(v_ec,''), v_name);
  perform pg_advisory_xact_lock(hashtextextended('tm_rank'||p_space||p_univ||p_uid, 0));
  for x in select * from json_array_elements(p_races) loop
    v_done := v_done || (x->'id');
    begin
      v_day := least((x->>'day')::date, v_today);
      if v_day is null or v_day < v_today - 3 then continue; end if;
      if (select count(*) from tm_rank_races where space=p_space and univ=p_univ and uid=p_uid and day=v_day) >= 100 then continue; end if;
      insert into tm_rank_races(space,univ,uid,rid,day,level,disc,own,win)
        values (p_space,p_univ,p_uid,x->>'id',v_day,x->>'lv',x->>'disc',(x->>'own')::boolean,(x->>'win')::boolean) on conflict do nothing;
      get diagnostics v_new = row_count;
      if v_new = 0 then continue; end if;
      foreach v_role in array case when (x->>'own')::boolean then array['driver','entraineur'] else array['driver'] end loop
        insert into tm_rank_month as t(space,univ,role,level,disc,month,uid,pseudo,ecurie,wins,races,last_win)
          values (p_space,p_univ,v_role,x->>'lv',x->>'disc',date_trunc('month',v_day)::date,p_uid,v_name,v_ec,
                  (x->>'win')::boolean::int,1,case when (x->>'win')::boolean then now() end)
          on conflict (space,univ,role,level,month,disc,uid) do update
            set wins=t.wins+excluded.wins, races=t.races+1, last_win=coalesce(excluded.last_win,t.last_win), pseudo=excluded.pseudo, ecurie=excluded.ecurie;
      end loop;
      v_ok := v_ok + 1;
    exception when data_exception or check_violation or not_null_violation then null;
    end;
  end loop;
  return json_build_object('ok', true, 'n', v_ok, 'done', array_to_json(v_done));
end $$;

/* Les 50 premiers entre deux mois compris (le même mois deux fois, ou janvier et décembre), le nombre de classés et ma ligne.
   Il faut au moins une victoire. Égalité : le moins de courses courues, puis la dernière victoire la plus ancienne. p_disc null : toutes les disciplines. */
create or replace function public.tm_rank_top(p_space text, p_univ text, p_role text, p_level text, p_disc text, p_from date, p_to date, p_uid text default null)
returns json language sql stable security definer set search_path to 'public' as $$
  with a as (select uid, sum(wins)::int w, sum(races)::int n, max(last_win) lw,
                    (array_agg(pseudo order by month desc, last_win desc nulls last))[1] pseudo, (array_agg(ecurie order by month desc, last_win desc nulls last))[1] ecurie
             from tm_rank_month where space=p_space and univ=p_univ and role=p_role and level=p_level and month between p_from and p_to and (p_disc is null or disc=p_disc) group by uid),
  r as (select *, row_number() over (order by w desc, n, lw, uid) k from a where w > 0)
  select json_build_object(
    'top', coalesce((select json_agg(json_build_object('n',pseudo,'e',ecurie,'w',w,'r',n,'me',uid is not distinct from p_uid) order by k) from r where k<=50), '[]'::json),
    'total', (select count(*) from r),
    'me', (select json_build_object('k',(select k from r where r.uid=a.uid),'w',w,'r',n) from a where uid=p_uid));
$$;
revoke all on function public.tm_rank_submit(text,text,text,text,text,json) from public;
revoke all on function public.tm_rank_top(text,text,text,text,text,date,date,text) from public;
grant execute on function public.tm_rank_submit(text,text,text,text,text,json) to anon, authenticated;
grant execute on function public.tm_rank_top(text,text,text,text,text,date,date,text) to anon, authenticated;
