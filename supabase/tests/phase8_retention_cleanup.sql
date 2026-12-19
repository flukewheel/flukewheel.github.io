-- Local rollback-only check of each retention boundary and the daily job.
begin;

insert into auth.users (id, email) values
  ('73000000-0000-4000-8000-000000000001', 'retention-check@example.invalid');

insert into public.websites
  (id, original_url, normalised_url, title, description, approval_status, active, approved_at)
values ('73000000-0000-4000-8000-000000000031',
  'https://retention-check.example.invalid/', 'https://retention-check.example.invalid/',
  'Retention fixture', 'Temporary test entry.', 'approved', false, now());

insert into public.website_submissions
  (id, submitter_id, raw_url, normalised_url, status, submitted_at, reviewed_at)
values
  ('73000000-0000-4000-8000-000000000011', null,
    'https://guest-old.example.invalid/', 'https://guest-old.example.invalid/',
    'pending', now() - interval '181 days', null),
  ('73000000-0000-4000-8000-000000000012', null,
    'https://guest-new.example.invalid/', 'https://guest-new.example.invalid/',
    'pending', now() - interval '179 days', null),
  ('73000000-0000-4000-8000-000000000013',
    '73000000-0000-4000-8000-000000000001',
    'https://member-old.example.invalid/', 'https://member-old.example.invalid/',
    'rejected', now() - interval '14 months', now() - interval '13 months'),
  ('73000000-0000-4000-8000-000000000014',
    '73000000-0000-4000-8000-000000000001',
    'https://member-pending.example.invalid/', 'https://member-pending.example.invalid/',
    'pending', now() - interval '14 months', null),
  ('73000000-0000-4000-8000-000000000015',
    '73000000-0000-4000-8000-000000000001',
    'https://member-new.example.invalid/', 'https://member-new.example.invalid/',
    'approved', now() - interval '12 months', now() - interval '11 months'),
  ('73000000-0000-4000-8000-000000000016', null,
    'https://guest-held.example.invalid/', 'https://guest-held.example.invalid/',
    'pending', now() - interval '181 days', null);

insert into private.moderation_events
  (id, action, target_type, target_id, created_at, retention_hold_until)
values
  ('73000000-0000-4000-8000-000000000021', 'reviewed', 'submission',
    '73000000-0000-4000-8000-000000000011', now() - interval '1 day', null),
  ('73000000-0000-4000-8000-000000000022', 'reviewed', 'website',
    '73000000-0000-4000-8000-000000000031', now() - interval '13 months', null),
  ('73000000-0000-4000-8000-000000000023', 'reviewed', 'website',
    '73000000-0000-4000-8000-000000000031', now() - interval '13 months',
    now() + interval '1 month'),
  ('73000000-0000-4000-8000-000000000024', 'reviewed', 'submission',
    '73000000-0000-4000-8000-000000000016', now() - interval '13 months',
    now() + interval '1 month');

insert into private.validation_jobs
  (id, submission_id, status, updated_at)
values
  ('73000000-0000-4000-8000-000000000041',
    '73000000-0000-4000-8000-000000000013', 'complete', now() - interval '100 days'),
  ('73000000-0000-4000-8000-000000000042',
    '73000000-0000-4000-8000-000000000014', 'complete', now() - interval '100 days'),
  ('73000000-0000-4000-8000-000000000043',
    '73000000-0000-4000-8000-000000000015', 'complete', now() - interval '80 days');

insert into private.report_reviews
  (website_id, reviewed_by, reviewed_at, note)
values ('73000000-0000-4000-8000-000000000031',
  '73000000-0000-4000-8000-000000000001', now() - interval '13 months',
  'Personal review note');

insert into private.report_rate (user_id, website_id, last_report_at)
values
  ('73000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001', now() - interval '3 days'),
  ('73000000-0000-4000-8000-000000000001',
    '73000000-0000-4000-8000-000000000031', now() - interval '1 day');

select private.run_retention_cleanup();

do $$
begin
  if exists (select 1 from public.website_submissions
      where id in ('73000000-0000-4000-8000-000000000011',
        '73000000-0000-4000-8000-000000000013'))
    or (select count(*) from public.website_submissions
      where id in ('73000000-0000-4000-8000-000000000012',
        '73000000-0000-4000-8000-000000000014',
        '73000000-0000-4000-8000-000000000015',
        '73000000-0000-4000-8000-000000000016')) <> 4 then
    raise exception 'submission cutoff failed';
  end if;
  if exists (select 1 from private.moderation_events
      where id in ('73000000-0000-4000-8000-000000000021',
        '73000000-0000-4000-8000-000000000022'))
    or (select count(*) from private.moderation_events
      where id in ('73000000-0000-4000-8000-000000000023',
        '73000000-0000-4000-8000-000000000024')) <> 2 then
    raise exception 'moderation cleanup or hold failed';
  end if;
  if not exists (select 1 from private.report_reviews
      where website_id = '73000000-0000-4000-8000-000000000031'
        and reviewed_by is null and note = 'Review record expired') then
    raise exception 'report review marker was not preserved and scrubbed';
  end if;
  if exists (select 1 from private.validation_jobs
      where id = '73000000-0000-4000-8000-000000000041')
    or not exists (select 1 from private.validation_jobs
      where id = '73000000-0000-4000-8000-000000000042')
    or not exists (select 1 from private.validation_jobs
      where id = '73000000-0000-4000-8000-000000000043') then
    raise exception 'validation job retention failed';
  end if;
  if exists (select 1 from private.report_rate
      where user_id = '73000000-0000-4000-8000-000000000001'
        and website_id = '20000000-0000-4000-8000-000000000001')
    or not exists (select 1 from private.report_rate
      where user_id = '73000000-0000-4000-8000-000000000001'
        and website_id = '73000000-0000-4000-8000-000000000031') then
    raise exception 'report rate retention failed';
  end if;
  if (select count(*) from cron.job
      where jobname = 'flukewheel-retention-cleanup') <> 1
    or has_function_privilege('anon',
      'private.run_retention_cleanup(timestamptz)', 'EXECUTE') then
    raise exception 'cleanup schedule or privilege failed';
  end if;
end;
$$;

rollback;
