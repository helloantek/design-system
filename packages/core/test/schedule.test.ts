import assert from 'node:assert/strict';
import { test } from 'node:test';
import { autoPlace, scheduleRowHeight, scheduleShareHigh, sessionUsage, type ScheduleTaskLike } from '../src/schedule.ts';

const SESSIONS = ['tue-7', 'wed-7', 'thu-7', 'tue-12', 'wed-12', 'thu-12', 'tue-17', 'wed-17', 'thu-17'].map((id) => ({ id, past: id === 'tue-7' }));
// Figma's Manual: four tasks to schedule.
const TASKS: ScheduleTaskLike[] = [
  { id: 'upgrade', share: 30, session: 'tue-7' },
  { id: 'triage', share: 25, session: 'wed-7' },
  { id: 'api', share: 45, session: 'wed-7' },
  { id: 'ship', share: 60, session: 'thu-7' },
  { id: 'metrics', share: 40, session: 'tue-12' },
  { id: 'auth-1', share: 60, session: 'tue-12' },
  { id: 'auth-2', share: 80, session: 'tue-17' },
  { id: 'help', share: 20, session: 'wed-17' },
  { id: 'flaky', share: 35 },
  { id: 'themes', share: 25 },
  { id: 'billing', share: 90 },
  { id: 'changelog', share: 20 },
];

test('sessionUsage adds the shares up and reads free, used, full or over', () => {
  assert.deepEqual(sessionUsage(TASKS, 'wed-7'), { used: 70, state: 'used' });
  assert.deepEqual(sessionUsage(TASKS, 'tue-12'), { used: 100, state: 'full' });
  assert.deepEqual(sessionUsage(TASKS, 'wed-12'), { used: 0, state: 'free' });
  assert.deepEqual(sessionUsage([{ id: 'a', share: 90, session: 's' }, { id: 'b', share: 25, session: 's' }], 's'), { used: 115, state: 'over' });
  assert.deepEqual([scheduleShareHigh(80), scheduleShareHigh(60)], [true, false]);
});

test('scheduleRowHeight follows the drafts', () => {
  assert.deepEqual([0, 1, 2, 3].map(scheduleRowHeight), [135, 135, 222, 303]);
});

test('autoPlace fills the first session each task fits, biggest first, never a past one', () => {
  const { tasks, unplaced, moved } = autoPlace(TASKS, SESSIONS);
  const at = (id: string) => tasks.find((t) => t.id === id)!.session;
  assert.deepEqual([at('billing'), at('flaky'), at('themes'), at('changelog')], ['wed-12', 'thu-7', 'wed-7', 'thu-12']);
  assert.equal(moved, 4);
  assert.deepEqual(unplaced, []);
  assert.ok(SESSIONS.every((s) => sessionUsage(tasks, s.id).used <= 100));
  assert.equal(at('upgrade'), 'tue-7');
  assert.equal(autoPlace([{ id: 'x', share: 120 }], SESSIONS).unplaced[0], 'x');
});
