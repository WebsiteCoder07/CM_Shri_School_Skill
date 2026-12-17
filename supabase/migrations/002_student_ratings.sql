-- Student ratings: half-star increments from 0.5 to 5.0.
-- Ratings are visible to all authenticated school staff, while the trigger
-- enforces admin-only changes and records every change in the audit log.

alter table public.students
  add column if not exists rating numeric(2,1);

alter table public.students
  drop constraint if exists students_rating_range;
alter table public.students
  add constraint students_rating_range
  check (
    rating is null or (
      rating >= 0.5
      and rating <= 5.0
      and mod(rating * 2, 1) = 0
    )
  );

create index if not exists idx_students_rating
  on public.students (rating desc nulls last);

create or replace function public.protect_student_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  changed_by_email text;
begin
  if new.rating is distinct from old.rating then
    if auth.uid() is not null
       and coalesce(public.current_user_role(), 'teacher'::public.user_role) <> 'admin'::public.user_role then
      raise exception 'Only admins can change student ratings';
    end if;

    -- Keep the audit event atomic with the rating update. Trusted database
    -- maintenance without an authenticated user is not attributed to a person.
    if auth.uid() is not null then
      select email into changed_by_email
      from public.profiles
      where id = auth.uid();

      insert into public.activity_logs (user_id, user_email, action, entity_type, entity_id, details)
      values (
        auth.uid(),
        changed_by_email,
        'rating_updated',
        'student',
        new.id,
        jsonb_build_object(
          'student_name', new.full_name,
          'old_rating', old.rating,
          'new_rating', new.rating
        )
      );
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_students_rating_protect on public.students;
create trigger trg_students_rating_protect
  before update on public.students
  for each row execute function public.protect_student_rating();

-- Trigger functions are invoked by the table update; explicit privileges keep
-- this migration compatible with restricted Supabase API roles.
grant execute on function public.protect_student_rating() to authenticated, service_role;
