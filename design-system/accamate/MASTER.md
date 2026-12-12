# AccaMate design system

Generated with UI UX Pro Max for education, e-learning and gamification. This master adapts its tactile claymorphism direction for adult ACCA students. Check pages/ for overrides before applying the global rules.

## Palette and type

Use [tokens.css](tokens.css) directly in the root layout. [tokens.json](tokens.json) contains the light DTCG equivalents. Keep both files aligned when changing a light token. Dark mode remaps surfaces, ink and status colors in CSS.

| Role | Fill | Text |
| --- | --- | --- |
| Primary action | primary with primary-edge | on-primary |
| Brand emphasis | blush | brand |
| Selected or informative | sky | info |
| Mastery or correct | mint | success |
| Milestone or note | cream | gold |
| Retry or incorrect | coral | destructive |
| Reading | background, card or muted | foreground or muted-foreground |

Reserve bright accent and reward for graphics. Use Nunito Variable 800–1000 for rounded headings, controls and scores. Use Nunito Sans Variable for body copy at 16px or more with 1.5 line height. Use tabular numerals. Both ship locally.

## Layout and behavior

- Space on a 4px scale with 8px control gaps, 16–24px panel padding and 32–64px section gaps.
- Give interactive tiles a 2px edge, 12–20px radius and 3–4px bottom lip. Press down within 100ms. Transition color over 180ms. Keep focus visible and disable motion when requested.
- Pair Lucide icons with labels. Use the original red panda and study illustrations for orientation and celebration. Never use emoji icons.
- At desktop widths, keep study navigation on the left. Show the progress column only for the dashboard and subject. Below 1024px use a top utility strip and five bottom destinations. Reserve safe areas. Quiz takes over the viewport with an independent scrolling prompt and a persistent action area.
- Use visible field labels and native dialogs. Leave errors in place with a retry. Aim for 4.5:1 text and 3:1 required control contrast in each theme, 44px minimum targets, keyboard access and no hidden focus.

## Flow and data contract

- Home leads to sign-in or the protected dashboard. Google OAuth, callback and session errors use the original Supabase flow. Theme and lofi controls stay available throughout.
- Dashboard groups all 13 catalog papers by level. Recommend an unfinished paper using current progress. No time-based activity is inferred. Subject pages include an account-wide exam date, theory, resources, chapter practice, mistake and flag review, formula search and personal notes.
- Chapter and formula readers preserve math. Personal notes pair saved text with its original question, explanation and last attempt when available.
- Start or continue skips mastered questions. Restart preserves saved progress. Review filters remain server-side. Single and true/false grade immediately. Multiple and free text require checking. Missing keys allow a skip without a write. Save answers, flags and notes independently, retry failures and confirm discarding an edit.
- Progress is correct divided by total from study_progress_summary. Accuracy uses correct divided by correct plus mistakes. No attempts means no accuracy value. Use exact counts to determine completion. Never infer locked content, XP or streaks. Quiz score lives only for the current session.

## Pre-delivery

Check light, dark, keyboard, reduced motion, enlarged text and safe areas at phone portrait and landscape, tablet, 1024px and 1440px. Exercise empty, pending, failed, retry and success states. Run lint, typecheck, unit, build and browser checks.
