create or replace function public.join_class_by_code(p_join_code text)
returns table (
  id uuid,
  name text,
  join_code text,
  teacher_id uuid,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_class_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.profiles where profiles.id = auth.uid() and role = 'student'
  ) then
    return;
  end if;

  select c.id into target_class_id
  from public.classrooms c
  where c.join_code = upper(trim(p_join_code))
    and c.archived_at is null
  for share;

  if target_class_id is null then
    return;
  end if;

  insert into public.class_memberships (class_id, student_id)
  values (target_class_id, auth.uid())
  on conflict (class_id, student_id) do nothing;

  return query
  select c.id, c.name, c.join_code, c.teacher_id, c.created_at
  from public.classrooms c
  where c.id = target_class_id;
end;
$$;
