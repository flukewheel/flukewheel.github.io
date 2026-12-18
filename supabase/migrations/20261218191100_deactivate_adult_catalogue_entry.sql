-- The catalogue is intended to exclude adult content. This entry is
-- documented as containing NSFW material and must not be discoverable.
update public.websites
set active = false
where id = '20000000-0000-4000-8000-000000000212'::uuid
  and normalised_url = 'https://edramatica.com/Main_Page';
