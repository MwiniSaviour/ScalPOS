-- 0023_remove_test_entitlement_bypasses.sql
-- Production entitlement: trial window or an active enterprise subscription only.
-- No email comp-list or demo-org bypass.

create or replace function public.org_has_cloud(org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.orgs o
    where o.id = org
      and (
        exists (
          select 1 from public.subscriptions s
          where s.org_id = o.id
            and s.plan = 'enterprise'
            and s.status = 'active'
        )
        or coalesce(o.trial_started_at, o.created_at) > now() - interval '7 days'
      )
  )
$$;

drop table if exists public.testers;
