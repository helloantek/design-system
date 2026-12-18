import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guideGroupDone, guideOpenGroup, guideProgress, guideTaskStates, nextStep, stepsDone, tipsShown, toggleId } from '../src/onboarding.ts';

const steps = ['tools', 'notifications', 'blockers', 'priorities', 'project'].map((id) => ({ id }));
const groups = [
  { id: 'workspace', tasks: [{ id: 'name' }, { id: 'invite' }, { id: 'calendar' }] },
  { id: 'billing', tasks: [{ id: 'payment' }, { id: 'plan' }] },
  { id: 'account', tasks: [{ id: 'verify' }] },
];

test('stepsDone and nextStep: 2 of 5, the next one offers Start; none left when all are done', () => {
  assert.deepEqual(stepsDone(steps, ['tools', 'notifications']), { done: 2, total: 5 });
  assert.equal(nextStep(steps, ['tools', 'notifications']), 'blockers');
  assert.equal(nextStep(steps, steps.map((s) => s.id)), null);
});

test('guideTaskStates: the first task not done is ready, the ones after it locked', () => {
  assert.deepEqual(guideTaskStates(groups[0], []), ['ready', 'locked', 'locked']);
  assert.deepEqual(guideTaskStates(groups[1], ['payment']), ['done', 'ready']);
  assert.equal(guideGroupDone(groups[1], ['payment', 'plan']), true);
});

test('guideOpenGroup and guideProgress: a group done opens the next; hidden groups drop out of the count', () => {
  const done = ['name', 'invite', 'calendar', 'payment'];
  assert.equal(guideOpenGroup(groups, []), 'workspace');
  assert.equal(guideOpenGroup(groups, done), 'billing');
  assert.equal(guideOpenGroup(groups, done, ['billing']), 'account');
  assert.equal(guideProgress(groups, done).done, 4);
  assert.equal(guideProgress(groups, done).total, 6);
  assert.deepEqual(guideProgress(groups, ['verify'], ['account']), { groups: groups.slice(0, 2), done: 0, total: 5 });
});

test('tipsShown: the first six and the rest below; taken ones count', () => {
  const tips = Array.from({ length: 9 }, (_, i) => ({ id: `t${i}` }));
  const r = tipsShown(tips, ['t0', 't2']);
  assert.equal(r.shown.length, 6);
  assert.equal(r.more, 3);
  assert.equal(r.done, 2);
  assert.equal(r.total, 9);
});

test('toggleId: on, off, and forced', () => {
  assert.deepEqual(toggleId(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(toggleId(['a', 'b'], 'a'), ['b']);
  assert.deepEqual(toggleId(['a'], 'a', true), ['a']);
});
