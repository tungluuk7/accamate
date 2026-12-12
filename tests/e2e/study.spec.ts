import { expect, test, type Page } from '@playwright/test';

const quiz = '/dashboard/F3/quiz/basics';
const questions = [
  {
    id: 'one', content: 'Select both accounts', question_type: 'MULTIPLE',
    option_a: 'Office', option_b: 'Inventory', option_e: 'Cash', option_f: 'Sales',
    correct_option: 'E,F',
  },
  {
    id: 'two', content: 'Name the measure', question_type: 'SHORT_ANSWER',
    correct_option: 'Cost of sales; COS',
  },
];

async function signIn(page: Page) {
  const session = {
    access_token: 'local-student',
    refresh_token: 'local-refresh',
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: 'student', role: 'authenticated' },
  };
  await page.context().addCookies([{
    name: 'sb-127-auth-token',
    value: 'base64-' + Buffer.from(JSON.stringify(session)).toString('base64url'),
    url: 'http://127.0.0.1:3107',
  }]);
}

async function mockStudyData(page: Page, options: {
  failSave?: boolean;
  failLoad?: boolean;
  masteredFirst?: boolean;
  missingKey?: boolean;
} = {}) {
  await signIn(page);
  const writes: Record<string, unknown>[] = [];
  const rows: Record<string, unknown[]> = {
    'rpc/study_progress_summary': [
      { subject_id: 'F3', chapter_id: 'basics', total: 2, correct: 1, mistakes: 0, flagged: 0 },
    ],
    chapters: [{ id: 'basics', title: 'Basics', type: 'PRACTICE' }],
    resources: [],
    user_settings: [],
    questions: questions.map((question, index) => ({
      ...question,
      correct_option: options.missingKey && index === 0 ? null : question.correct_option,
      user_progress: options.masteredFirst && index === 0 ? [{ is_correct: true }] : [],
    })),
  };

  await page.route('http://127.0.0.1:54329/rest/v1/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname.slice('/rest/v1/'.length);
    if (path === 'user_progress' && request.method() === 'POST') {
      writes.push(request.postDataJSON());
      if (options.failSave && writes.length === 1) {
        return route.fulfill({ status: 400, json: { message: 'Save failed' } });
      }
      return route.fulfill({ status: 201 });
    }
    if (path === 'questions' && options.failLoad) {
      return route.fulfill({ status: 403, json: { message: 'Load failed' } });
    }
    const data = rows[path];
    if (!data) return route.fulfill({ status: 404 });
    const range = data.length ? `0-${data.length - 1}/${data.length}` : '*/0';
    return route.fulfill({
      json: data,
      headers: { 'Content-Range': range, 'Access-Control-Expose-Headers': 'Content-Range' },
    });
  });
  return writes;
}

test.beforeEach(async ({ page }) => {
  await page.route('https://cdn.pixabay.com/**', route => route.abort());
});

for (const [mode, filter, expected] of [
  ['mistakes', 'user_progress.is_correct', 'eq.false'],
  ['flagged', 'user_progress.is_flagged', 'eq.true'],
]) {
  test(`${mode} review requests only matching progress for this student and subject`, async ({ page }) => {
    await mockStudyData(page);
    const pending = page.waitForRequest('**/rest/v1/questions?*');
    await page.goto(`/dashboard/F3/quiz/${mode}`);
    const params = new URL((await pending).url()).searchParams;
    expect(params.get('subject_id')).toBe('eq.F3');
    expect(params.get('user_progress.user_id')).toBe('eq.student');
    expect(params.get('user_progress')).toBe('not.is.null');
    expect(params.get(filter)).toBe(expected);
    expect(params.has('chapter_id')).toBe(false);
    await expect(page.getByText('Select both accounts')).toBeVisible();
  });
}

test('skipping an ungraded question does not create an attempt', async ({ page }) => {
  const writes = await mockStudyData(page, { missingKey: true });
  await page.goto(quiz);
  await page.getByRole('button', { name: 'Skip question' }).click();
  await expect(page.getByText('Question 2 of 2')).toBeVisible();
  expect(writes).toHaveLength(0);
});

test('signed-out dashboard and failed sign-in return to login', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
  await page.goto('/auth/callback?error=access_denied');
  await expect(page.getByText(/sign-in didn’t finish/)).toBeVisible();
});

test('dashboard progress leads to the first unmastered question', async ({ page }) => {
  await mockStudyData(page, { masteredFirst: true });
  await page.goto('/dashboard');
  await expect(page.getByRole('progressbar', { name: 'Financial Accounting' }))
    .toHaveAttribute('aria-valuenow', '50');
  await page.getByRole('link', { name: 'Continue (50%)' }).click();
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(page.getByText('1/2 questions mastered')).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByText('Question 1 of 1')).toBeVisible();
  await expect(page.getByText('Name the measure')).toBeVisible();
});

test('a failed quiz load can be retried', async ({ page }) => {
  const options = { failLoad: true };
  await mockStudyData(page, options);
  await page.goto(quiz);
  await expect(page.getByText(/Couldn’t load your quiz/)).toBeVisible();
  options.failLoad = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Select both accounts')).toBeVisible();
});

test('grade E/F and short answers, retry saves and isolate notes and flags', async ({ page }) => {
  const writes = await mockStudyData(page, { failSave: true });
  await page.goto(quiz);
  await page.getByRole('button', { name: /Sales/ }).click();
  await page.getByRole('button', { name: /Cash/ }).click();
  await page.getByRole('button', { name: 'Check Answers' }).click();
  const next = page.getByRole('button', { name: 'Next Question' });
  await expect(page.getByText(/Couldn’t save your answer/)).toBeVisible();
  await expect(next).toBeDisabled();
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(next).toBeEnabled();
  expect(writes[0]).toMatchObject({ question_id: 'one', is_correct: true });
  expect(writes[1]).toEqual(writes[0]);
  await page.getByRole('button', { name: 'Flag Question' }).click();
  await page.getByRole('button', { name: 'Personal Note' }).click();
  await page.getByRole('textbox').fill('Review this');
  await page.getByRole('button', { name: 'Save Note' }).click();
  await next.click();
  await expect(page.getByText('Name the measure')).toBeVisible();
  expect(writes[2]).toEqual({ user_id: 'student', question_id: 'one', is_flagged: true });
  expect(writes[3]).toEqual({ user_id: 'student', question_id: 'one', personal_note: 'Review this' });
  await expect(page.getByRole('button', { name: 'Flag Question' })).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveCount(1);
  await page.getByRole('textbox').fill(' cos ');
  await page.getByRole('button', { name: 'Check Answer' }).click();
  await expect(page.getByRole('heading', { name: 'Correct!', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Complete Quiz' }).click();
  await expect(page).toHaveURL(/\/dashboard\/F3$/);
  expect(writes[4]).toMatchObject({ question_id: 'two', is_correct: true });
});

test('cancel keeps an unsaved draft and explicit exit discards it', async ({ page }) => {
  const writes = await mockStudyData(page);
  await page.goto(quiz);
  await page.getByRole('button', { name: 'Personal Note' }).click();
  await page.getByRole('textbox').fill('Unfinished');
  const exit = page.getByRole('button', { name: 'Exit Quiz' });
  await exit.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('textbox')).toHaveValue('Unfinished');
  await exit.click();
  await page.getByRole('button', { name: 'Leave question' }).click();
  await expect(page).toHaveURL(/\/dashboard\/F3$/);
  expect(writes).toHaveLength(0);
});
