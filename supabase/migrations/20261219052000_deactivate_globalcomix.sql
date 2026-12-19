-- GlobalComix permits adult comics and says its service is not intended for
-- children under 13. Its broad browse page conflicts with the catalogue's
-- no-explicit-adult-content rule and cannot be kept as a child-safe listing.
update public.websites
set active = false
where id = '20000000-0000-4000-8000-000000000130'::uuid
  and normalised_url = 'https://globalcomix.com/browse/comics';
