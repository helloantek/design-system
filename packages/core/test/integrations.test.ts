import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addressProblem, integrationGroups, integrationInFocus, integrationMove, maskKey, settingsChanged, suggestAddress } from '../src/integrations.ts';

const APPS = [
  { id: 'figma', name: 'Figma', category: 'Design' },
  { id: 'notion', name: 'Notion', category: 'Docs & wiki', connected: true },
  { id: 'drive', name: 'Google Drive', category: 'Files', keywords: ['gdrive'] },
  { id: 'slack', name: 'Slack', category: 'Messages', connected: true },
];
const ids = (list: { id: string }[]) => list.map((i) => i.id);

test('integrationGroups: connected first, each part in the order given', () => {
  const all = integrationGroups(APPS);
  assert.deepEqual([ids(all.connected), ids(all.available)], [['notion', 'slack'], ['figma', 'drive']]);
});

test('integrationGroups: every word, in the name, the category or the keywords', () => {
  assert.deepEqual(ids(integrationGroups(APPS, ' WIKI ').connected), ['notion']);
  assert.deepEqual(ids(integrationGroups(APPS, 'drive files').available), ['drive']);
  assert.deepEqual(ids(integrationGroups(APPS, 'gdrive').available), ['drive']);
  const none = integrationGroups(APPS, 'zap');
  assert.equal(none.connected.length + none.available.length, 0);
});

test('integrationInFocus and integrationMove: the one asked for, else the first; the ends stop', () => {
  assert.equal(integrationInFocus(APPS, 'drive')?.id, 'drive');
  assert.equal(integrationInFocus(APPS, 'gone')?.id, 'figma');
  assert.equal(integrationInFocus([], 'drive'), null);
  assert.equal(integrationMove(APPS, 'figma', 'ArrowDown'), 'notion');
  assert.equal(integrationMove(APPS, 'slack', 'ArrowDown'), 'slack');
  assert.equal(integrationMove(APPS, 'figma', 'ArrowUp'), 'figma');
  assert.equal(integrationMove(APPS, 'figma', 'a'), null);
  assert.equal(integrationMove([], null, 'ArrowDown'), null);
});

test('addressProblem: empty, spaces, characters, the wrong domain', () => {
  assert.equal(addressProblem('acme.slack.com', 'slack.com'), null);
  assert.equal(addressProblem('  '), 'empty');
  assert.equal(addressProblem('acme slack', 'slack.com'), 'spaces');
  assert.equal(addressProblem('https://acme.slack.com', 'slack.com'), 'characters');
  assert.equal(addressProblem('-acme.slack.com', 'slack.com'), 'characters');
  assert.equal(addressProblem('acme.com', 'slack.com'), 'domain');
  assert.equal(addressProblem('slack.com', 'slack.com'), 'domain');
  assert.equal(addressProblem('acme'), 'domain');
});

test('suggestAddress: a valid address from what was typed', () => {
  assert.equal(suggestAddress('acme slack', 'slack.com'), 'acme-slack.slack.com');
  assert.equal(suggestAddress('https://Acme Inc.slack.com/home', 'slack.com'), 'acme-inc.slack.com');
  assert.equal(suggestAddress('!!', 'slack.com'), null);
});

test('maskKey: the prefix and the last four; a short key shows nothing of itself', () => {
  assert.equal(maskKey('xoxb-2481-7710-93bd3f9a'), 'xoxb-••••••••••••3f9a');
  assert.equal(maskKey('abc'), '••••••••••••');
});

test('settingsChanged: any value that differs', () => {
  const saved = { address: 'acme.slack.com', zone: 'berlin' };
  assert.equal(settingsChanged(saved, { ...saved }), false);
  assert.equal(settingsChanged(saved, { ...saved, zone: 'london' }), true);
});
