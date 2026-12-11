import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riOpenaiFill } from '../internal/remix';
import { DsContextMap, DsContextMapIcon, type ContextMapAgent, type ContextPart } from './context-map';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6391-5931';

const meta = {
  title: 'Patterns/Context Map',
  decorators: [moduleMetadata({ imports: [DsContextMap, DsContextMapIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Context Map** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsContextMap>\` with the same markup and \`ds-context-map\` classes as the React ContextMap. Give it the window's \`[parts]\` and its size as \`[window]\`; \`[agents]\` and \`[(agent)]\` drive the switch, with logos as named \`<ng-template dsContextMapIcon="…">\`s. Near the limit it emits \`(compact)\`; after a compaction pass \`[compacted]\` and listen to \`(showBefore)\`. \`[(hovered)]\` is the tile whose tooltip shows.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The window drawn in Figma (Context Map, 6391:5931); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsContextMapIcon="claude">${riClaudeFill}</ng-template><ng-template dsContextMapIcon="openai">${riOpenaiFill}</ng-template>`;

const AGENTS: ContextMapAgent[] = [
  { id: 'fixer', name: 'Checkout fixer', icon: 'claude' },
  { id: 'reviewer', name: 'Code reviewer', icon: 'openai' },
];

const WINDOW = 200000;

const receipt = (note?: string): ContextPart => ({
  id: 'receipt',
  name: 'receipt.tsx',
  kind: 'file',
  tokens: 23800,
  note,
  details: [
    { label: 'Read', value: '3 times, last at 14:02' },
    { label: 'Why', value: 'Renders the seat prices' },
  ],
});
const payment: ContextPart = { id: 'payment', name: 'payment.ts', kind: 'file', tokens: 17600, details: [{ label: 'Read', value: 'Once, at 13:48' }] };
const files: ContextPart[] = [
  { id: 'stripe', name: 'stripe.ts', kind: 'file', tokens: 11800 },
  { id: 'checkout', name: 'checkout.ts', kind: 'file', tokens: 8200 },
];
const runs: ContextPart[] = [
  { id: 'run', name: 'Test run', kind: 'result', tokens: 22400, details: [{ label: 'Ran', value: 'pnpm test checkout, 13:51' }] },
  { id: 'run-20', name: 'Test run 20×', kind: 'result', tokens: 21200 },
  { id: 'search', name: 'Search results', kind: 'result', tokens: 15600 },
];
const instructions: ContextPart[] = [
  { id: 'tools', name: 'Tool definitions', kind: 'tools', tokens: 14800, group: 'context', details: [{ label: 'Tools', value: '12, from 3 servers' }] },
  { id: 'system', name: 'System prompt', kind: 'instructions', tokens: 6200, group: 'context' },
  { id: 'memory', name: 'Memory', kind: 'instructions', tokens: 4000, group: 'context' },
];

/** Filling: 182k of 200k. */
const FILLING: ContextPart[] = [
  receipt('read 3×'),
  payment,
  ...files,
  ...runs,
  { id: 'chat', name: 'Chat', kind: 'chat', tokens: 36500, note: '14 turns', group: 'context' },
  ...instructions,
];

/** Near the limit: 194k, one more test run and four more turns. */
const NEAR_LIMIT: ContextPart[] = [
  ...runs,
  { id: 'run-21', name: 'Test run 21×', kind: 'result', tokens: 6300 },
  receipt('read 3×'),
  payment,
  ...files,
  { id: 'chat', name: 'Chat', kind: 'chat', tokens: 42100, note: '18 turns', group: 'context' },
  ...instructions,
];

/** Compacted: 18 turns and 3 test runs became one summary. */
const COMPACTED: ContextPart[] = [
  receipt(),
  payment,
  ...instructions,
  { id: 'chat', name: 'Chat', kind: 'chat', tokens: 8200, note: '2 turns', group: 'context' },
  { id: 'summary', name: 'Summary', kind: 'chat', tokens: 6400, note: '18 turns', group: 'context' },
  { id: 'run-22', name: 'Test run 22×', kind: 'result', tokens: 11000, group: 'context' },
];

const COMPACTED_NOTE = 'Compacted at 14:20: 18 turns and 3 test runs became one summary. 194k → 96k.';

const story = (props: Record<string, unknown>, attrs: string): StoryObj => ({
  render: () => ({
    props: { AGENTS, WINDOW, ...props },
    template: `<div style="width: 640px;"><section dsContextMap [agents]="AGENTS" [window]="WINDOW" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** Hover or focus a tile; Compact now squeezes the window, Show before brings it back. */
export const Playground: StoryObj = {
  render: () => ({
    props: { AGENTS, WINDOW, parts: NEAR_LIMIT, note: undefined as string | undefined, compact() { this['parts'] = COMPACTED; this['note'] = COMPACTED_NOTE; }, before() { this['parts'] = NEAR_LIMIT; this['note'] = undefined; } },
    template: `<div style="width: 640px;"><section dsContextMap [agents]="AGENTS" [window]="WINDOW" [parts]="parts" [compacted]="note" (compact)="compact()" (showBefore)="before()">${ICONS}</section></div>`,
  }),
};

/** Figma's Filling. */
export const Filling = story({ parts: FILLING }, '[parts]="parts"');

/** Figma's Tile hovered. */
export const TileHovered = story({ parts: FILLING }, '[parts]="parts" hovered="receipt"');

/** Figma's Near the limit. */
export const NearTheLimit = story({ parts: NEAR_LIMIT }, '[parts]="parts"');

/** Figma's Compacted. */
export const Compacted = story({ parts: COMPACTED, note: COMPACTED_NOTE }, '[parts]="parts" [compacted]="note"');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { AGENTS, WINDOW, FILLING, NEAR_LIMIT },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsContextMap [agents]="AGENTS" [window]="WINDOW" [parts]="FILLING" hovered="receipt" [labels]="{ title: 'Context (' + scheme + ')' }">${ICONS}</section>
          <section dsContextMap [agents]="AGENTS" [window]="WINDOW" [parts]="NEAR_LIMIT" [labels]="{ title: 'Context (' + scheme + ', near the limit)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
