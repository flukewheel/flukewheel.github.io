-- A broad comics site is not a pornography listing solely because some
-- independently operated pages offer adult material. The previous
-- deactivation applied a broader rule than the owner intended.
update public.websites
set active = true
where id = '20000000-0000-4000-8000-000000000130'::uuid
  and normalised_url = 'https://globalcomix.com/browse/comics'
  and approval_status = 'approved';
