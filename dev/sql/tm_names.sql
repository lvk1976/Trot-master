/* Registre des noms (dev/noms.js) : un nom d'écurie, de driver/jockey ou de cheval n'appartient qu'à un seul joueur.
   Table séparée, sans lien avec les tables du jeu public. Trot et galop ont chacun leurs noms (univ),
   la version de test et le jeu public aussi (space).
   La table n'est pas lisible depuis le jeu : on passe uniquement par tm_name_claim. */
create table if not exists public.tm_names(
  space text not null check (space in ('dev','prod')),
  univ  text not null check (univ in ('trot','galop')),
  field text not null check (field in ('en','dn','h','x')),  -- écurie, driver/jockey, cheval, caractéristiques du cheval offert
  key   text not null check (char_length(key) between 2 and 80),
  owner text not null check (owner ~ '^[A-Z2-9]{8}$'),
  label text not null check (char_length(label) <= 80),
  created_at timestamptz not null default now(),
  primary key (space, univ, field, key)
);
create index if not exists tm_names_owner on public.tm_names(space, univ, owner);
alter table public.tm_names enable row level security;
revoke all on public.tm_names from public, anon, authenticated;

/* « Écurie du Bocage », « ecurie DU bocage » et « du Bocage » donnent la même clé */
create or replace function public.tm_name_key(p_field text, p_v text) returns text
language plpgsql immutable set search_path to 'public' as $$
declare s text;
begin
  s := lower(replace(replace(replace(replace(coalesce(p_v,''),'œ','oe'),'Œ','oe'),'æ','ae'),'Æ','ae'));
  s := regexp_replace(normalize(s, NFD), '[\u0300-\u036f]', '', 'g');
  if p_field = 'en' and char_length(regexp_replace(regexp_replace(s, '^\s*ecurie\s+', ''), '[^a-z0-9]', '', 'g')) >= 3 then
    s := regexp_replace(s, '^\s*ecurie\s+', '');
  end if;
  return regexp_replace(s, '[^a-z0-9]', '', 'g');
end $$;

/* p_names : [{"f":"en","v":"Écurie du Bocage"}, …]. Tout est réservé, ou rien.
   p_dry = true : vérifie sans réserver. p_drop : ancien nom de cheval à libérer.
   Réponse : {"ok":true|false,"taken":[positions des noms déjà pris]} */
create or replace function public.tm_name_claim(p_space text, p_univ text, p_owner text, p_names jsonb, p_dry boolean default false, p_drop text default null)
returns json language plpgsql security definer set search_path to 'public' as $$
declare r record; v_taken int[] := '{}'; v_owner text;
begin
  if p_owner is null or p_owner !~ '^[A-Z2-9]{8}$' or p_space is null or p_space not in ('dev','prod') or p_univ is null or p_univ not in ('trot','galop')
     or p_names is null or jsonb_typeof(p_names) <> 'array' or jsonb_array_length(p_names) not between 1 and 30 then
    return json_build_object('ok', false, 'err', 'demande');
  end if;
  if exists (select 1 from jsonb_array_elements(p_names) x
             where coalesce(x->>'f','') not in ('en','dn','h','x') or char_length(coalesce(x->>'v','')) > 80
                or char_length(tm_name_key(x->>'f', x->>'v')) < 2) then
    return json_build_object('ok', false, 'err', 'nom');
  end if;
  if p_dry then
    select coalesce(array_agg((o-1)::int order by o), '{}') into v_taken
      from jsonb_array_elements(p_names) with ordinality t(x,o)
      join tm_names n on n.space=p_space and n.univ=p_univ and n.field=x->>'f' and n.key=tm_name_key(x->>'f', x->>'v') and n.owner<>p_owner;
    return json_build_object('ok', cardinality(v_taken)=0, 'taken', v_taken);
  end if;
  if (select count(*) from tm_names where space=p_space and univ=p_univ and owner=p_owner) > 400 then
    return json_build_object('ok', false, 'err', 'limite');
  end if;
  begin
    -- toujours dans le même ordre, pour que deux demandes simultanées ne se bloquent pas
    for r in select x->>'f' f, x->>'v' v, tm_name_key(x->>'f', x->>'v') k, (o-1)::int i
               from jsonb_array_elements(p_names) with ordinality t(x,o) order by 1,3 loop
      insert into tm_names(space,univ,field,key,owner,label) values (p_space,p_univ,r.f,r.k,p_owner,r.v) on conflict do nothing;
      select owner into v_owner from tm_names where space=p_space and univ=p_univ and field=r.f and key=r.k;
      if v_owner is distinct from p_owner then v_taken := v_taken || r.i; end if;
      -- un joueur n'a qu'un nom d'écurie et un nom de driver : le précédent est libéré
      if r.f in ('en','dn') then
        delete from tm_names where space=p_space and univ=p_univ and field=r.f and owner=p_owner and key<>r.k;
      end if;
    end loop;
    if cardinality(v_taken) > 0 then raise exception using errcode = 'TM001'; end if;
    if p_drop is not null then
      delete from tm_names n where n.space=p_space and n.univ=p_univ and n.field='h' and n.owner=p_owner and n.key=tm_name_key('h',p_drop)
        and not exists (select 1 from jsonb_array_elements(p_names) x where x->>'f'='h' and tm_name_key('h',x->>'v')=n.key);
    end if;
  exception when sqlstate 'TM001' then
    return json_build_object('ok', false, 'taken', v_taken);
  end;
  return json_build_object('ok', true, 'taken', '[]'::json);
end $$;
revoke all on function public.tm_name_key(text,text) from public, anon, authenticated;
revoke all on function public.tm_name_claim(text,text,text,jsonb,boolean,text) from public;
grant execute on function public.tm_name_claim(text,text,text,jsonb,boolean,text) to anon, authenticated;
