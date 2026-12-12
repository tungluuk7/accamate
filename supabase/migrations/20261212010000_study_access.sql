-- Keep table privileges and row policies aligned with the browser client.
set local lock_timeout = '3s';

alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.questions enable row level security;
alter table public.formulas enable row level security;
alter table public.resources enable row level security;
alter table public.knowledge_notes enable row level security;
alter table public.user_progress enable row level security;
alter table public.user_settings enable row level security;

revoke all privileges on table
  public.subjects, public.chapters, public.questions, public.formulas,
  public.resources, public.knowledge_notes, public.user_progress, public.user_settings
from public, anon, authenticated;

grant select on table public.subjects, public.chapters, public.questions,
  public.formulas, public.resources, public.knowledge_notes to authenticated;
grant select, insert, update on table public.user_progress, public.user_settings
  to authenticated;

create policy subjects_read on public.subjects for select to authenticated using (true);
create policy chapters_read on public.chapters for select to authenticated using (true);
create policy questions_read on public.questions for select to authenticated using (true);
create policy formulas_read on public.formulas for select to authenticated using (true);
create policy resources_read on public.resources for select to authenticated using (true);

-- An unassigned note is private until an administrator assigns an owner.
create policy knowledge_notes_read_own on public.knowledge_notes
  for select to authenticated using (user_id = (select auth.uid()));

create policy progress_read_own on public.user_progress
  for select to authenticated using (user_id = (select auth.uid()));
create policy progress_insert_own on public.user_progress
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy progress_update_own on public.user_progress
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy settings_read_own on public.user_settings
  for select to authenticated using (user_id = (select auth.uid()));
create policy settings_insert_own on public.user_settings
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy settings_update_own on public.user_settings
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
