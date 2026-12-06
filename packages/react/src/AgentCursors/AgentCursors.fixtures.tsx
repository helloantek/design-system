import { RiClaudeFill, RiFigmaFill, RiGeminiFill, RiOpenaiFill } from '@remixicon/react';
import type { CursorAgent, DocBlock, DocComment, DocCursor, DocRun, DocSuggestion } from './AgentCursors';

// The document drawn in Figma (Agent Cursors, 6365:5231): Writer, Designer and Coder at work on a launch plan. Each
// state is one moment of it. The Angular stories use the same, with icons by name.

export const PATH = ['Product', 'Launches'];

export const AGENTS: CursorAgent[] = [
  { id: 'writer', name: 'Writer', icon: <RiClaudeFill />, color: 'violet' },
  { id: 'designer', name: 'Designer', icon: <RiGeminiFill />, color: 'teal' },
  { id: 'coder', name: 'Coder', icon: <RiOpenaiFill />, color: 'pink' },
];

export const PLAN: DocSuggestion = {
  kind: 'suggestion',
  id: 'plan',
  agent: 'writer',
  remove: 'brief',
  add: 'plan',
  reason: '“plan” fits the page: it covers dates and owners, not only the pitch.',
  cost: '$0.02',
};
export const DATE: DocSuggestion = { kind: 'suggestion', id: 'date', agent: 'coder', remove: 'second week of November', add: 'Nov 10', cost: '$0.01' };

const INTRO = 'Teams lose 38% of their week to status updates. Pulse turns that work into a short daily brief, so nobody has to write one.';
const HERO = 'The hero is the brief itself: one calm screen a team lead reads on Monday morning.';
const LAUNCH = 'Launch week: one short post, a demo video and an email to the waitlist.';

const doc = (title: DocRun[], date: DocRun[], image: Partial<Extract<DocBlock, { kind: 'image' }>> = {}): DocBlock[] => [
  { kind: 'title', id: 'title', text: title },
  { kind: 'paragraph', id: 'intro', text: [INTRO] },
  { kind: 'image', id: 'hero', alt: 'Hero image', icon: <RiFigmaFill />, width: 200, height: 110, text: [HERO], ...image },
  { kind: 'heading', id: 'rollout-heading', text: ['Rollout'] },
  { kind: 'code', id: 'rollout', lines: [['const rollout = {'], ['  waitlist: "Nov 3",'], ['  everyone: "', ...date, '",'], ['};']] },
  { kind: 'paragraph', id: 'launch', text: [LAUNCH] },
];

/** Agents at work: Writer types “plan” over “brief”, Designer resizes the image, Coder fixes the date. */
export const AT_WORK = doc(['Pulse 2.0 launch ', { ...PLAN, add: 'pla', typing: true }], [DATE], { width: 220, resizing: 'designer' });
export const CURSORS: DocCursor[] = [
  { agent: 'writer', x: 246, y: 24 },
  { agent: 'designer', x: 256, y: 224 },
  { agent: 'coder', x: 370, y: 318 },
];

/** Suggestion opened: Writer’s “plan”, with why and what it cost. */
export const SUGGESTED = doc(['Pulse 2.0 launch ', PLAN], [DATE]);

/** Comment beside the page, and All accepted: the suggestions are in. */
export const ACCEPTED = doc(['Pulse 2.0 launch plan'], ['second week of November']);
export const COMMENTS: DocComment[] = [
  { id: 'holiday', agent: 'coder', block: 'rollout', text: 'Nov 10 is a Monday holiday in two regions. Ship Nov 11 instead?', needsYou: true, answers: ['Use Nov 11'] },
];
