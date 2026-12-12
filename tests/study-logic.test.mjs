import assert from 'node:assert/strict';
import test from 'node:test';
import { gradeMultiple, gradeShortAnswer } from '../src/features/quiz/grading.ts';
import { dashboardProgress, formatProgress, subjectProgress } from '../src/features/progress/summary.ts';
import { readPages } from '../src/lib/supabase/readPages.ts';

test('pagination follows the actual API limit and reads past 1,000 records', async () => {
  const records = Array.from({ length: 1250 }, (_, index) => index);
  const offsets = [];
  const result = await readPages(async (from, to) => {
    offsets.push(from);
    return { data: records.slice(from, Math.min(to + 1, from + 250)), count: records.length };
  });
  assert.deepEqual(offsets, [0, 250, 500, 750, 1000]);
  assert.deepEqual(result, records);
});

test('empty results are valid but missing pages cannot silently truncate progress', async () => {
  assert.deepEqual(await readPages(async () => ({ data: [], count: 0 })), []);
  await assert.rejects(readPages(async () => ({ data: [], count: 10 })), /Incomplete/);
  await assert.rejects(readPages(async () => ({ data: [], count: null })), /Missing/);
});

test('multiple choice accepts reordered options without mutating selections', () => {
  const choices = Object.freeze(['F', 'A', 'E']);
  assert.equal(gradeMultiple('A, E, F', choices), true);
  assert.equal(gradeMultiple('A, F', choices), false);
  assert.equal(gradeMultiple('A, E, F', ['A', 'E']), false);
});

test('short answers support alternatives, whitespace and mixed case', () => {
  assert.equal(gradeShortAnswer('Cost of sales; COS', ' cos '), true);
  assert.equal(gradeShortAnswer('Cost of sales; COS', 'Cost'), false);
  assert.equal(gradeShortAnswer('COS;', ' '), false);
});

test('large papers show partial mastery until every question is correct', () => {
  assert.equal(formatProgress(0, 816), '0%');
  assert.equal(formatProgress(1, 816), '<1%');
  assert.equal(formatProgress(408, 816), '50%');
  assert.equal(formatProgress(815, 816), '>99%');
  assert.equal(formatProgress(816, 816), '100%');
});

test('chapter summaries include unassigned questions and weight by question count', () => {
  const chapter = { subject_id: 'F1', chapter_id: 'chapter', total: 2, correct: 1, mistakes: 1, flagged: 1 };
  const other = { ...chapter, chapter_id: null, total: 1, correct: 0, mistakes: 0 };
  const summary = subjectProgress([chapter, other]);
  const dashboard = dashboardProgress([{ ...chapter, chapter_id: null, total: 3, flagged: 2 }]);
  assert.deepEqual(dashboard, { F1: 33 });
  assert.equal(summary.progress, dashboard.F1);
  assert.equal(summary.mistakesCount, 1);
  assert.equal(summary.flaggedCount, 2);
  assert.deepEqual(summary.chapters.get('chapter'), { total: 2, correct: 1 });
  assert.equal(summary.chapters.size, 1);
  assert.equal(subjectProgress([]).progress, 0);
});
