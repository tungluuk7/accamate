import assert from 'node:assert/strict';
import test from 'node:test';
import { createClient } from '@supabase/supabase-js';
import { saveProgress } from '../src/features/quiz/progress.ts';

function mockDatabase(responses = []) {
  const writes = [];
  const client = createClient('https://quiz.example.test', 'test-key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (url, request) => {
        const endpoint = new URL(url);
        writes.push({
          table: endpoint.pathname,
          conflict: endpoint.searchParams.get('on_conflict'),
          body: JSON.parse(request.body),
        });
        return responses.shift() ?? new Response(null, { status: 201 });
      },
    },
  });
  return { client, writes };
}

test('each quiz action writes only its own fields to the intended question', async () => {
  const { client, writes } = mockDatabase();
  const attemptedAt = '2026-12-12T10:00:00Z';
  await saveProgress(client, 'student', 1, { kind: 'answer', correct: false, attemptedAt });
  await saveProgress(client, 'student', 1, { kind: 'flag', flagged: true });
  await saveProgress(client, 'student', 1, { kind: 'note', text: 'Review' });
  await saveProgress(client, 'student', 2, { kind: 'note', text: '' });
  await saveProgress(client, 'student', 2, { kind: 'flag', flagged: false });

  for (const write of writes) {
    assert.equal(write.table, '/rest/v1/user_progress');
    assert.equal(write.conflict, 'user_id,question_id');
  }
  assert.deepEqual(writes.map(write => write.body), [
    { user_id: 'student', question_id: 1, is_correct: false, last_attempted: attemptedAt },
    { user_id: 'student', question_id: 1, is_flagged: true },
    { user_id: 'student', question_id: 1, personal_note: 'Review' },
    { user_id: 'student', question_id: 2, personal_note: '' },
    { user_id: 'student', question_id: 2, is_flagged: false },
  ]);
});

test('a failed save rejects and retrying preserves the original attempt', async () => {
  const { client, writes } = mockDatabase([
    Response.json({ message: 'Save failed' }, { status: 400 }),
  ]);
  const attempt = { kind: 'answer', correct: true, attemptedAt: '2026-12-12T10:00:00Z' };
  await assert.rejects(saveProgress(client, 'student', 'q1', attempt), { message: 'Save failed' });
  await saveProgress(client, 'student', 'q1', attempt);
  assert.deepEqual(writes[1], writes[0]);
});
