# AccaMate

AccaMate is an ACCA study app built with Next.js App Router, React, TypeScript, Tailwind CSS, and Supabase. Students can read chapter notes, search formulas, practise questions, and review mistakes, flags, and personal notes.

## Run locally

Use Node.js 24 and npm, matching CI. Run commands from the repository root. For a working sign-in, use an AccaMate development database or [set up an empty Supabase project](docs/supabase.md).

1. Install the locked dependencies with `npm ci`.
2. Copy [.env.example](.env.example) to `.env.local`. In PowerShell use `Copy-Item .env.example .env.local`. On macOS or Linux use `cp .env.example .env.local`. Keep an existing local configuration if you have one.
3. Set both values from the same Supabase project and [configure Google sign-in](docs/supabase.md#google-sign-in).
4. Run `npm run dev`. Open [the login page](http://localhost:3000/login) and sign in. The app redirects to [the dashboard](http://localhost:3000/dashboard). The root URL introduces the study tools and links to the subject catalog.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL, such as `https://your-project-ref.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe publishable key or legacy anon key |

Without these values the home page remains available, sign-in is disabled, and dashboard requests redirect to login. Both values are visible to the browser. Keep secret and service-role keys out of these variables. Restart the dev server after editing them and rebuild deployed apps after changing them. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

## Run checks without a Supabase account

After `npm ci`, run the following in a local shell. The browser suite starts its own Next.js server and a local auth fixture. It intercepts database requests with sample responses. Stop any existing dev server for this checkout first and leave ports `3107` and `54329` available.

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
```

- **Lint and types** — ESLint fails on warnings. TypeScript checks the app and Playwright specs.
- **Unit tests** — Node runs [grading, pagination and summaries](tests/study-logic.test.mjs) and [progress writes and retries](tests/quiz-progress.test.mjs).
- **Browser tests** — [Playwright](tests/e2e/study.spec.ts) covers sign-in redirects, dashboard navigation, review filters, missing answer keys, grading, failed loads and saves, and unsaved notes. Run one case with `npm run test:e2e -- --grep "unsaved draft"`. Inspect failure screenshots and traces in `test-results/`.

[GitHub Actions](.github/workflows/ci.yml) runs on pull requests, pushes to `main`, and manual dispatch. It builds with local fixture values and runs Playwright against the production build. Failed browser runs retain artifacts for seven days. Live OAuth and database permissions require [separate checks](docs/supabase.md#verify-access).

## Find the code

| Change | Start here |
| --- | --- |
| Add a subject | [Subject catalog](src/lib/constants.ts) and matching database content |
| Change a route or sign-in redirect | [App routes](src/app), [middleware](src/middleware.ts), [OAuth callback](src/app/auth/callback/route.ts) |
| Change the subject page | [Header, tabs, sidebar and queries](src/features/subjects) |
| Change dashboard percentages | [Dashboard query](src/features/dashboard/queries.ts), [summary calculations](src/features/progress/summary.ts), [SQL function](supabase/migrations/20261212000000_study_progress.sql) |
| Add a question format | [Answer controls](src/features/quiz/AnswerArea.tsx), [grading](src/features/quiz/grading.ts), then the unit and browser tests |
| Debug missing notes or flags | [Quiz reads](src/features/quiz/queries.ts), [question state](src/features/quiz/useQuestionProgress.ts), [writes](src/features/quiz/progress.ts), [notebook reads](src/features/notes/queries.ts) |
| Change shared styling or math rendering | [UI components](src/components/ui), [design system](design-system/accamate/MASTER.md) and [theme tokens](design-system/accamate/tokens.css) |
| Change a database column | [Database guide](docs/supabase.md), [generated types](src/lib/supabase/database.types.ts) |

Routes compose feature components. Each feature keeps Supabase calls in its query module. [useResource](src/hooks/useResource.ts) ignores results from previous routes. Pass a stable loader or a callback memoized with its route parameters. [readPages](src/lib/supabase/readPages.ts) needs an exact count and a stable sort with a unique tie-breaker.

## Add study content

Use a development database with administrator access. The dashboard lists the subjects in the catalog, even when their database content is empty.

1. Match the catalog ID exactly, for example `F3` for Financial Accounting. Create the corresponding `subjects` row before adding chapters.
2. Set `chapters.type` to `THEORY` for notebook content or `PRACTICE` for quizzes. Use `order_index` to control display order. Chapter theory, questions, options, and explanations support Markdown and KaTeX.
3. Set both `questions.subject_id` and `questions.chapter_id` to match the practice chapter. Supply the prompt in `content` and the key in `correct_option`.

| `question_type` | Example key | Grading |
| --- | --- | --- |
| `SINGLE` | `C` | One letter matching an option from A through F |
| `TRUE_FALSE` | `B` | A defaults to True and B to False |
| `MULTIPLE` | `A,E,F` | Exact set of comma-separated letters, in any order |
| `SHORT_ANSWER` | `Cost of sales; COS` | Semicolon-separated alternatives, ignoring case and surrounding whitespace |

Store option text in `option_a` through `option_f`. Fill A and B explicitly for ordinary choice questions because empty values display True and False. A blank answer key enables **Skip question**. Skipping writes no attempt, but the question still counts toward the progress denominator.

**Restart** shows the whole chapter and preserves saved progress. **Continue** skips questions currently marked correct. **Redo Mistakes** selects rows with `is_correct = false`. **Review Flagged** selects rows with `is_flagged = true`. The exam date belongs to the student and applies across subjects.

## Deploy

1. Confirm the target database has the [progress function and access policies](docs/supabase.md). Configure the production domain for Google sign-in.
2. Set both public environment variables in the deployment environment before the build. Use the target project's values. CI uses local test values.
3. Run `npm ci` and `npm run build`. For a Node host, run `npm start`. A managed Next.js host can run the build and serve the app directly.
4. Visit `/login`, sign in, answer a question, save a note, and reload the notebook. Confirm the note persists and the dashboard shows the expected progress.

The CI workflow verifies changes. Application deployment and database migrations are separate release steps.
