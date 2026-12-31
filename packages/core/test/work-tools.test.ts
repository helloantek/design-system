import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  aiColumnAdvance,
  aiColumnProgress,
  aiColumnRetry,
  aiColumnRunning,
  aiColumnStart,
  aiColumnStop,
  extractedFieldState,
  extractionProgress,
  findPhrase,
  formatConfidence,
  isUnsure,
  placeholderWidth,
  sentenceSegments,
} from '../src/index.ts';

test('formatConfidence and isUnsure: whole percent, unsure below 90%', () => {
  assert.equal(formatConfidence(0.976), '98%');
  assert.equal(formatConfidence(1.2), '100%');
  assert.equal(isUnsure(0.88), true);
  assert.equal(isUnsure(0.9), false);
});

test('extractedFieldState: pending, read, conflict, picked, edited', () => {
  assert.equal(extractedFieldState({}), 'pending');
  assert.equal(extractedFieldState({ value: 'x' }), 'read');
  assert.equal(extractedFieldState({ readings: [1, 2] }), 'conflict');
  assert.equal(extractedFieldState({ readings: [1, 2], picked: 0, value: 'x' }), 'picked');
  assert.equal(extractedFieldState({ value: 'x', edited: true, readings: [1, 2] }), 'edited');
});

test('extractionProgress: ready once every field is read and no conflict is left', () => {
  assert.deepEqual(extractionProgress([{ value: 'a' }, {}]), { total: 2, read: 1, conflicts: 0, ready: false });
  assert.deepEqual(extractionProgress([{ value: 'a' }, { readings: [1, 2] }]), { total: 2, read: 2, conflicts: 1, ready: false });
  assert.deepEqual(extractionProgress([{ value: 'a' }, { readings: [1, 2], picked: 1 }]), { total: 2, read: 2, conflicts: 0, ready: true });
  assert.deepEqual([0, 1, 2, 3].map(placeholderWidth), [120, 72, 96, 120]);
});

test('aiColumn: fills from the top, Stop clears the queue, Retry queues a failed cell', () => {
  let s = aiColumnStart(4);
  assert.deepEqual(s, ['filling', 'queued', 'queued', 'queued']);
  assert.equal(aiColumnRunning(s), true);
  s = aiColumnAdvance(s, 0, 'done');
  s = aiColumnAdvance(s, 1, 'failed');
  assert.deepEqual(s, ['done', 'failed', 'filling', 'queued']);
  assert.deepEqual(aiColumnProgress(s), { done: 1, failed: 1, total: 4, text: '1 of 4 · 1 failed', share: 0.25 });
  assert.deepEqual(aiColumnStop(s), ['done', 'failed', 'filling', 'empty']);
  assert.deepEqual(aiColumnRetry(s, 1), ['done', 'queued', 'filling', 'queued']);
  assert.deepEqual(aiColumnRetry(['done', 'failed'], 1), ['done', 'filling']);
  assert.equal(aiColumnRunning(['done', 'failed', 'empty']), false);
});

test('sentenceSegments: the words of each condition, in order, the rest plain', () => {
  const s = 'Deals over $10k owned by me that are hot';
  const segs = sentenceSegments(s, [
    { id: 'owner', from: findPhrase(s, 'owned by me') },
    { id: 'amount', from: findPhrase(s, 'over $10k') },
    { id: 'none', from: findPhrase(s, 'nope') },
  ]);
  assert.deepEqual(segs, [{ text: 'Deals ' }, { text: 'over $10k', condition: 'amount' }, { text: ' ' }, { text: 'owned by me', condition: 'owner' }, { text: ' that are hot' }]);
  assert.deepEqual(sentenceSegments('', []), [{ text: '' }]);
});


import { browserFrameBadge, browserFrameInert, pointerAt } from '../src/browser-frame.ts';

test('browser frame: the badge and who can use the page follow the status; the pointer sits on its target, inside the page', () => {
  assert.equal(browserFrameBadge('live'), 'live');
  assert.equal(browserFrameBadge('loading'), 'live');
  assert.equal(browserFrameBadge('paused'), 'you');
  assert.equal(browserFrameBadge('failed'), null);
  assert.equal(browserFrameInert('live'), true);
  assert.equal(browserFrameInert('paused'), false);
  const page = { left: 100, top: 50, width: 558, height: 274 };
  // Figma: Place order (91 × 28 at 447, 226 in the page) → the pointer at 485, 234.
  assert.deepEqual(pointerAt(page, { left: 547, top: 276, width: 91, height: 28 }), { x: 485, y: 234 });
  assert.deepEqual(pointerAt(page, { left: 700, top: 400, width: 20, height: 20 }), { x: 494, y: 234 });
});

import { formatElapsed, researchPagesProgress, researchStepStates, sourceLetter } from '../src/research.ts';

test('research progress: pages read, the plan steps, elapsed time and source letters', () => {
  assert.deepEqual(researchPagesProgress(['done', 'done', 'done', 'reading', 'queued', 'queued']), { done: 3, total: 6, text: '3 of 6', share: 0.5 });
  assert.equal(researchPagesProgress([]).share, 0);
  assert.deepEqual(researchStepStates(4, 1), ['done', 'running', 'upcoming', 'upcoming']);
  assert.deepEqual(researchStepStates(4, 1, true), ['done', 'stopped', 'upcoming', 'upcoming']);
  assert.deepEqual(researchStepStates(3, 3), ['done', 'done', 'done']);
  assert.equal(formatElapsed(161), '2:41');
  assert.equal(formatElapsed(372), '6:12');
  assert.equal(formatElapsed(5), '0:05');
  assert.equal(sourceLetter('gov.uk'), 'G');
  assert.equal(sourceLetter('https://www.which.co.uk/reviews'), 'W');
});

import { agentDockOrder, agentDockRings, agentDockSummary, livePillProgress, progressRing } from '../src/agent-dock.ts';

test('agent dock: needs you first, the folded count and rings; live pill progress', () => {
  const agents = [
    { id: 'a', status: 'done' as const },
    { id: 'b', status: 'running' as const },
    { id: 'c', status: 'failed' as const },
    { id: 'd', status: 'waiting' as const },
    { id: 'e', status: 'running' as const },
  ];
  assert.deepEqual(agentDockOrder(agents).map((a) => a.id), ['d', 'b', 'e', 'a', 'c']);
  assert.deepEqual(agentDockRings(agents).map((a) => a.id), ['d', 'b', 'e']);
  assert.equal(agentDockSummary(agents).label, '2 running · 1 needs you');
  assert.equal(agentDockSummary([{ status: 'waiting' }]).label, '1 needs you');
  assert.equal(agentDockSummary([{ status: 'done' }]).label, '1 finished');
  assert.deepEqual([0.2, 0.62, 0.74, 0.8, 0, 1].map(progressRing), [2, 5, 6, 6, 1, 8]);
  assert.deepEqual(livePillProgress(3, 1), { step: 2, count: 3, share: 2 / 3, text: '2 of 3', states: ['done', 'running', 'upcoming'] });
  assert.deepEqual(livePillProgress(3, 1, 'stopped').states, ['done', 'upcoming', 'upcoming']);
  assert.deepEqual(livePillProgress(3, 1, 'done').states, ['done', 'done', 'done']);
});
