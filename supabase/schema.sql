-- CAMBIA EL PIN en la última línea (mínimo 8 dígitos) antes de ejecutar
create table clients(id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 60),
 phone text not null unique check(phone ~ '^[0-9]{10,15}$'), day int not null check(day between 1 and 31), month int not null check(month between 1 and 12),
 stamps int not null default 0, visits jsonb not null default '[]', created_at timestamptz not null default now());
create table settings(id int primary key default 1, pin text not null, data jsonb not null default '{}');
-- Sin políticas: nadie lee las tablas directamente, solo mediante estas funciones
alter table clients enable row level security;
alter table settings enable row level security;
create function get_config() returns jsonb language sql security definer set search_path=public as $$ select data from settings where id=1 $$;
create function get_card(p_id uuid) returns jsonb language sql security definer set search_path=public as $$ select to_jsonb(c) from clients c where id=p_id $$;
create function register(p_name text,p_phone text,p_day int,p_month int) returns jsonb language plpgsql security definer set search_path=public as $$
declare r clients;
begin
 insert into clients(name,phone,day,month) values(trim(p_name),p_phone,p_day,p_month) returning * into r;
 return to_jsonb(r);
exception when unique_violation then raise exception 'Ese número ya tiene tarjeta. Pide tu enlace en mostrador.';
end $$;
create function admin(p_pin text,p_action text,p_data jsonb default '{}') returns jsonb language plpgsql security definer set search_path=public as $$
declare total int; c clients; cid uuid := (p_data->>'id')::uuid;
begin
 if not exists(select 1 from settings where pin=p_pin) then perform pg_sleep(1); raise exception 'PIN incorrecto'; end if;
 select coalesce((data->>'sellos')::int,8) into total from settings where id=1;
 if p_action in ('stamp','redeem') then
  select * into c from clients where id=cid for update;
  if p_action='stamp' and c.stamps>=total then raise exception 'Tarjeta llena: canjea el premio'; end if;
  if p_action='redeem' and c.stamps<total then raise exception 'Aún no está completa'; end if;
  update clients set stamps=case when p_action='stamp' then stamps+1 else 0 end,
   visits=jsonb_build_array(jsonb_build_object('at',now(),'type',case when p_action='stamp' then 'sello' else 'canje' end))||visits where id=cid;
 elsif p_action='edit' then
  update clients set name=p_data->>'name',phone=p_data->>'phone',day=(p_data->>'day')::int,month=(p_data->>'month')::int where id=cid;
 elsif p_action='delete' then delete from clients where id=cid;
 elsif p_action='config' then update settings set data=p_data where id=1;
 end if;
 return (select coalesce(jsonb_agg(to_jsonb(x) order by x.name),'[]') from clients x);
end $$;
insert into settings(pin) values('CAMBIA-ESTE-PIN');
grant execute on function get_config(), get_card(uuid), register(text,text,int,int), admin(text,text,jsonb) to anon;
