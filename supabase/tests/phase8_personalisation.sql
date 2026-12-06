-- Run against the local stack. Every fixture and quota request rolls back.
begin;

insert into auth.users (id, email) values
  ('30000000-0000-4000-8000-000000000091', 'phase8-personalisation-a@example.invalid'),
  ('30000000-0000-4000-8000-000000000092', 'phase8-personalisation-b@example.invalid');
insert into public.profiles (id) values
  ('30000000-0000-4000-8000-000000000091'),
  ('30000000-0000-4000-8000-000000000092');

do $$
begin
  if exists (select 1 from public.profiles
    where id in ('30000000-0000-4000-8000-000000000091', '30000000-0000-4000-8000-000000000092')
      and personalisation_enabled) then
    raise exception 'personalisation must default off for new accounts';
  end if;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000091', true);
insert into public.user_interests (user_id, category_id)
select auth.uid(), id from public.categories where active order by id limit 1;

do $$
declare
  v_a uuid[];
  v_b uuid[];
  v_a_bump uuid;
  v_b_bump uuid;
begin
  v_a := array(select website_id from public.recommend_website_ids(null, 6));
  select website_id into v_a_bump from public.select_bump_website(
    null, '{}', null, '30000000-0000-4000-8000-000000000093', 0.4);
  perform set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000092', true);
  v_b := array(select website_id from public.recommend_website_ids(null, 6));
  select website_id into v_b_bump from public.select_bump_website(
    null, '{}', null, '30000000-0000-4000-8000-000000000093', 0.4);
  if v_a is distinct from v_b or v_a_bump is distinct from v_b_bump then
    raise exception 'off-state discovery must ignore stored account signals';
  end if;
  perform set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000091', true);
  update public.profiles set personalisation_enabled = true where id = auth.uid();
  if not (select personalisation_enabled from public.profiles where id = auth.uid()) then
    raise exception 'owner could not enable personalisation';
  end if;
  update public.profiles set personalisation_enabled = false
    where id = '30000000-0000-4000-8000-000000000092';
  if found then raise exception 'cross-account setting update was allowed'; end if;
  perform public.recommend_website_ids(null, 6);
  perform public.select_bump_website(
    null, '{}', null, '30000000-0000-4000-8000-000000000094', 0.4);
end;
$$;

rollback;
