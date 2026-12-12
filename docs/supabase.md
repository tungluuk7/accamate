# Supabase setup and maintenance

Choose the setup path for your database. The app uses eight tables in `public`, Supabase Auth, and the `study_progress_summary` function.

| Starting point | Action |
| --- | --- |
| Existing AccaMate project | [Check the installed schema](#check-the-installed-schema) and configure sign-in. Skip the baseline. |
| Empty development project | [Create the baseline](#empty-project-only), then apply both migrations in order. |
| Existing tables without the performance or access updates | Compare the installed objects with the migration SQL. Apply only missing changes. |

## Google sign-in

There are two redirects. Google returns to Supabase first. Supabase then returns to AccaMate.

1. In Supabase Auth, open the Google provider and copy its callback URL. In the Google Cloud web OAuth client, register that exact URL as an authorized redirect URI. For hosted Supabase it usually looks like `https://your-project-ref.supabase.co/auth/v1/callback`.
2. Enable Google in Supabase Auth and enter the Google client ID and secret there. Keep the Google secret out of the Next.js environment template.
3. In Supabase Auth URL Configuration, set the Site URL to the app's primary origin. Add `http://localhost:3000/auth/callback` to the allowed redirects for development. For production, add the exact HTTPS callback, for example `https://study.example.com/auth/callback`.
4. Use the same host and port in the browser. The [login page](../src/app/(auth)/login/page.tsx) builds the redirect from the current origin. The [callback route](../src/app/auth/callback/route.ts) exchanges the code for a session and redirects to `/dashboard`.

See [Google sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) and [redirect URL configuration](https://supabase.com/docs/guides/auth/redirect-urls).

## Check the installed schema

Run these read-only queries in the target project's SQL editor. The first query should list eight tables with RLS enabled. The second should return the summary function and index. Compare any existing policies with the access migration before making changes.

```sql
select t.tablename, t.rowsecurity, count(p.policyname) as policies
from pg_tables t
left join pg_policies p using (schemaname, tablename)
where t.schemaname = 'public'
  and t.tablename in ('subjects', 'chapters', 'questions', 'resources',
                      'formulas', 'knowledge_notes', 'user_progress', 'user_settings')
group by t.tablename, t.rowsecurity
order by t.tablename;

select to_regprocedure('public.study_progress_summary(text)') as summary_function,
       to_regclass('public.questions_subject_chapter_order_idx') as question_index;
```

The existing AccaMate project received both changes directly through SQL. A migration history listing alone can miss manually installed objects. Replaying the access migration would try to create duplicate policies.

## Empty project only

The original tables predate the tracked migrations. Use this schema-only baseline once in an **empty Supabase development project**. It requires the Supabase-managed `auth.users` table. RLS starts enabled so the tables stay private until you apply the access migration. The baseline contains no users or course materials.

```sql
begin;

create table public.subjects (
  id text primary key,
  code text not null,
  name text not null,
  level text not null
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id text references public.subjects(id) on delete cascade,
  title text not null,
  order_index integer not null,
  theory_content text,
  type text default 'THEORY'
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id text references public.subjects(id),
  chapter_id uuid references public.chapters(id),
  content text not null,
  option_a text,
  option_b text,
  option_c text,
  option_d text,
  correct_option text,
  explanation text,
  question_type text default 'SINGLE',
  order_index integer,
  option_e text,
  option_f text
);

create table public.formulas (
  id uuid primary key default gen_random_uuid(),
  subject_id text not null,
  title text not null,
  formula_content text not null,
  explanation text,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  subject_id text not null,
  title text not null,
  description text,
  resource_type text default 'PDF',
  url text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.knowledge_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  subject_id text references public.subjects(id),
  chapter_id uuid references public.chapters(id),
  title text not null,
  theory_content text,
  updated_at timestamptz default now()
);

create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  question_id uuid references public.questions(id),
  is_correct boolean default false,
  is_flagged boolean default false,
  user_note text,
  last_attempted timestamptz default now(),
  personal_note text,
  unique (user_id, question_id)
);

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  exam_date date
);

alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.questions enable row level security;
alter table public.formulas enable row level security;
alter table public.resources enable row level security;
alter table public.knowledge_notes enable row level security;
alter table public.user_progress enable row level security;
alter table public.user_settings enable row level security;

commit;
```

Run each linked file in the SQL editor in its own transaction, with `begin;` before the file contents and `commit;` after them.

1. [Progress migration](../supabase/migrations/20261212000000_study_progress.sql) creates the question lookup index and the authenticated summary function.
2. [Access migration](../supabase/migrations/20261212010000_study_access.sql) sets table grants and creates 12 policies. Its lock timeout applies within the transaction.

Run the schema checks above, then add a practice chapter. This optional example creates one F3 question for an empty project.

```sql
begin;
insert into public.subjects (id, code, name, level)
values ('F3', 'FA', 'Financial Accounting', 'Applied Knowledge');

with chapter as (
  insert into public.chapters (subject_id, title, order_index, type)
  values ('F3', 'Accounting equation', 1, 'PRACTICE')
  returning id, subject_id
)
insert into public.questions (
  subject_id, chapter_id, content, option_a, option_b, correct_option,
  explanation, question_type, order_index
)
select subject_id, id, 'Assets are 120 and liabilities are 45. What is equity?',
       '75', '165', 'A', 'Equity equals assets less liabilities.', 'SINGLE', 1
from chapter;
commit;
```

## Verify access

Use two test accounts in separate browser profiles on a development project. The SQL editor normally has administrative privileges. Playwright uses fixtures. Test the actual student sessions for these checks.

1. Open `/dashboard` while signed out. Expect a redirect to `/login`.
2. Sign in as the first student. Open F3 → Practice and answer the example question with A. Save a flag, a personal note, and an exam date. Reload and check the notebook, flagged review, and dashboard. With the example as the only question, F3 should show 100%.
3. Sign in as the second student. Confirm that the first student's note, flags, progress, and exam date are absent. Save a different note and confirm that the first profile still sees its own note.

| Tables | Browser access |
| --- | --- |
| `subjects`, `chapters`, `questions`, `formulas`, `resources` | Signed-in students can read shared content. Administrators manage it. |
| `user_progress`, `user_settings` | Students can select, insert, and update their own rows. |
| `knowledge_notes` | Students can read rows assigned to them. Unassigned rows are admin-only. |

Anonymous users have no access to these tables. The notebook reads `user_progress.personal_note`. Each student/question pair has one progress row. Answer, flag, and note saves update their own fields. On the first insert, the database defaults `is_correct` to false and `last_attempted` to the insertion time. A flag or note saved before answering can therefore appear in mistake review.

## Maintain the schema

- Add new changes as timestamped SQL files in [supabase/migrations](../supabase/migrations). Test on a development project before release. Include grants and RLS policies for new tables.
- Keep the unique `(user_id, question_id)` constraint for progress upserts and the question foreign key for embedded quiz and notebook queries.
- Regenerate [database.types.ts](../src/lib/supabase/database.types.ts) from the updated project's public schema. In Supabase, use the TypeScript generator on the API documentation page, replace the file, review the diff, then run `npm run typecheck` and `npm test`. [Type generation guide](https://supabase.com/docs/guides/api/rest/generating-types)
- The dashboard calls `study_progress_summary()` for subject totals. A subject page passes `p_subject_id` for chapter totals. Questions without a chapter contribute to the subject total. The function uses the signed-in student's ID, so running it without a session can return zero rows.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Google redirects to the wrong site | Match the browser origin and the allowed AccaMate callback, then check Google's separate Supabase callback. |
| Dashboard shows a retry screen | Check the project URL and key, the summary function, and the signed-in role's access. |
| A subject appears with no practice chapters | Match the catalog ID, chapter `subject_id`, and uppercase `PRACTICE` type. |
| A quiz offers only Skip | Supply a nonblank `correct_option` using the [question format guide](../README.md#add-study-content). |
