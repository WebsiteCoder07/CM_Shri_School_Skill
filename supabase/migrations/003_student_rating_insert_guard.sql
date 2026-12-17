-- Enforce the same admin-only rating rule on student creation as updates.
-- The normal student form creates unrated students; this also protects direct
-- API inserts from setting a rating without administrator approval.

create or replace function public.protect_student_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  changed_by_email text;
  previous_rating numeric;
  rating_changed boolean;
begin
  if tg_op = 'INSERT' then
    previous_rating := null;
    rating_changed := new.rating is not null;
  else
    previous_rating := old.rating;
    rating_changed := new.rating is distinct from old.rating;
  end if;

  if rating_changed then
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
          'old_rating', previous_rating,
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
  before insert or update on public.students
  for each row execute function public.protect_student_rating();

grant execute on function public.protect_student_rating() to authenticated, service_role;
