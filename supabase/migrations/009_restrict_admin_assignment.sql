-- Signup metadata is supplied by the user, including on OAuth signup.
create or replace function public.profile_role_from_metadata(raw_role text)
returns public.user_role
language sql immutable
set search_path = ''
as $$
  select case when raw_role in ('student', 'teacher')
    then raw_role::public.user_role end;
$$;

-- Keep the existing ownership policies and role-change trigger in force.
create policy profiles_restrict_admin_insert on public.profiles
as restrictive for insert to authenticated
with check (role is distinct from 'admin' or (select public.is_admin()));

create policy profiles_restrict_admin_update on public.profiles
as restrictive for update to authenticated
with check (role is distinct from 'admin' or (select public.is_admin()));
