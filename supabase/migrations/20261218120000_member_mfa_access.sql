-- Require AAL2 for private member rows when the account has a verified factor.
-- SECURITY DEFINER keeps auth.mfa_factors unreadable to browser roles. The
-- function returns only whether the current JWT satisfies this account rule.
create function public.member_mfa_access()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select (select auth.uid()) is not null
    and (
      coalesce((select auth.jwt()->>'aal'), 'aal1') = 'aal2'
      or not exists (
        select 1 from auth.mfa_factors
        where user_id = (select auth.uid()) and status = 'verified'
      )
    );
$$;

revoke all on function public.member_mfa_access() from public, anon, authenticated;
grant execute on function public.member_mfa_access() to authenticated;

create policy profiles_mfa_access on public.profiles as restrictive to authenticated
  using ((select public.member_mfa_access()))
  with check ((select public.member_mfa_access()));

create policy user_interests_mfa_access on public.user_interests as restrictive to authenticated
  using ((select public.member_mfa_access()))
  with check ((select public.member_mfa_access()));

create policy website_reactions_mfa_access on public.website_reactions as restrictive to authenticated
  using ((select public.member_mfa_access()))
  with check ((select public.member_mfa_access()));

create policy bookmarks_mfa_access on public.bookmarks as restrictive to authenticated
  using ((select public.member_mfa_access()))
  with check ((select public.member_mfa_access()));

create policy bump_history_mfa_access on public.bump_history as restrictive to authenticated
  using ((select public.member_mfa_access()))
  with check ((select public.member_mfa_access()));

create policy website_submissions_mfa_access on public.website_submissions as restrictive to authenticated
  using ((select public.member_mfa_access()))
  with check ((select public.member_mfa_access()));

create policy avatars_mfa_access on storage.objects as restrictive to authenticated
  using (bucket_id <> 'avatars' or (select public.member_mfa_access()))
  with check (bucket_id <> 'avatars' or (select public.member_mfa_access()));
