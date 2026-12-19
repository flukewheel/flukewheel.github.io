-- Small daily retention job. Keep this out of the Data API and bound each
-- pass so cleanup never holds large tables for an unbounded transaction.
alter table private.moderation_events
  add column retention_hold_until timestamptz;

create function private.run_retention_cleanup(p_as_of timestamptz default now())
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_submission_ids uuid[] := '{}';
  v_submissions integer := 0;
  v_events integer := 0;
  v_reviews integer := 0;
  v_validation_jobs integer := 0;
  v_report_rate integer := 0;
begin
  if p_as_of is null then
    raise exception 'retention cutoff required' using errcode = '22023';
  end if;

  -- Guest suggestions expire 180 days after submission, including pending
  -- ones. Reviewed member suggestions expire 12 months after the decision.
  -- Account deletion already removes member suggestions immediately.
  select coalesce(array_agg(expired.id), '{}') into v_submission_ids
  from (
    select s.id from public.website_submissions s
    where ((s.submitter_id is null and s.submitted_at < p_as_of - interval '180 days')
      or (s.submitter_id is not null and s.status <> 'pending'
        and s.reviewed_at < p_as_of - interval '12 months'))
      and not exists (
        select 1 from private.moderation_events e
        where e.target_type = 'submission' and e.target_id = s.id
          and e.retention_hold_until > p_as_of
      )
    order by s.submitted_at, s.id
    limit 500
  ) expired;

  if cardinality(v_submission_ids) > 0 then
    delete from private.moderation_events e
    where e.target_type = 'submission' and e.target_id = any(v_submission_ids);
    delete from public.website_submissions s where s.id = any(v_submission_ids);
    get diagnostics v_submissions = row_count;
  end if;

  -- A review row is also the marker that suppresses already-handled reports.
  -- Remove its personal note/actor while retaining the marker and timestamp.
  with expired as (
    select website_id from private.report_reviews
    where reviewed_at < p_as_of - interval '12 months'
      and (reviewed_by is not null or note <> 'Review record expired')
    order by reviewed_at, website_id limit 500
  )
  update private.report_reviews r
  set reviewed_by = null, note = 'Review record expired'
  from expired where r.website_id = expired.website_id;
  get diagnostics v_reviews = row_count;

  -- Moderation records can be held for a specific, time-bounded investigation.
  with expired as (
    select id from private.moderation_events
    where created_at < p_as_of - interval '12 months'
      and (retention_hold_until is null or retention_hold_until <= p_as_of)
    order by created_at, id limit 500
  )
  delete from private.moderation_events e using expired
  where e.id = expired.id;
  get diagnostics v_events = row_count;

  -- Completed validation jobs are useful only while their submission is
  -- pending. Keep jobs for unresolved submissions and active retry leases.
  with expired as (
    select j.id from private.validation_jobs j
    join public.website_submissions s on s.id = j.submission_id
    where s.status <> 'pending' and j.status in ('complete', 'failed')
      and j.updated_at < p_as_of - interval '90 days'
    order by j.updated_at, j.id limit 500
  )
  delete from private.validation_jobs j using expired
  where j.id = expired.id;
  get diagnostics v_validation_jobs = row_count;

  -- Report throttling lasts one hour. Two days leaves a safety margin.
  with expired as (
    select user_id, website_id from private.report_rate
    where last_report_at < p_as_of - interval '2 days'
    order by last_report_at, user_id, website_id limit 500
  )
  delete from private.report_rate r using expired
  where r.user_id = expired.user_id and r.website_id = expired.website_id;
  get diagnostics v_report_rate = row_count;

  return pg_catalog.jsonb_build_object(
    'submissions', v_submissions, 'moderation_events', v_events,
    'report_reviews_scrubbed', v_reviews,
    'validation_jobs', v_validation_jobs, 'report_rate', v_report_rate
  );
end;
$$;

revoke all on function private.run_retention_cleanup(timestamptz)
  from public, anon, authenticated, service_role;

select cron.schedule('flukewheel-retention-cleanup', '37 4 * * *',
  $$select private.run_retention_cleanup()$$);
