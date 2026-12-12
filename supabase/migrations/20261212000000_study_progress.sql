create index if not exists questions_subject_chapter_order_idx
  on public.questions (subject_id, chapter_id, order_index, id);

-- Omit the subject for one row per subject. For a subject, return one row
-- per chapter, including an unassigned group for the overall percentage.
create or replace function public.study_progress_summary(p_subject_id text default null)
returns table (
  subject_id text,
  chapter_id uuid,
  total bigint,
  correct bigint,
  mistakes bigint,
  flagged bigint
)
language sql stable security invoker
set search_path = ''
as $$
  select q.subject_id,
         case when p_subject_id is not null then q.chapter_id end,
         count(*),
         count(*) filter (where p.is_correct is true),
         count(*) filter (where p.is_correct is false),
         count(*) filter (where p.is_flagged is true)
  from public.questions q
  left join public.user_progress p
    on p.question_id = q.id and p.user_id = (select auth.uid())
  where q.subject_id is not null
    and (p_subject_id is null or q.subject_id = p_subject_id)
    and (select auth.uid()) is not null
  group by 1, 2
  order by 1, 2;
$$;

revoke execute on function public.study_progress_summary(text) from public, anon;
grant execute on function public.study_progress_summary(text) to authenticated;
