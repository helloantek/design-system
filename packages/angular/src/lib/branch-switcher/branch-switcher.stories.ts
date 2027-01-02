import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsBranchSwitcher, DsBranchSwitcherIcon, type BranchVersion } from './branch-switcher';
import { riClaudeFill } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8470-19357';

const meta = {
  title: 'Patterns/Branch Switcher',
  decorators: [moduleMetadata({ imports: [DsBranchSwitcher, DsBranchSwitcherIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Branch Switcher** ([open in Figma](${FIGMA_URL})), with **Message Edit**, for Angular: \`<section dsBranchSwitcher>\` with the same markup and \`ds-branch-switcher\` classes as the React BranchSwitcher. ‹ 2 / 3 › steps between the \`versions\` (\`[(current)]\`); Edit turns the message into a field, Send emits \`(send)\` (off until the text changes), Esc cancels; Retry (\`retryable\`) emits \`(retry)\`, the thumbs \`(rate)\`. The assistant's logo is marked \`dsBranchSwitcherIcon\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's BranchSwitcher.fixtures has it.
const LATEST_ANSWER = 'Agents can now work right inside your tools: seven new patterns, from Extracted Fields to Bulk Generation.\nPlus two small fixes you asked for, in Select and the Angular Date Picker.';
const VERSIONS: BranchVersion[] = [
  {
    id: 'v1',
    message: 'Summarize the v2.81 release.',
    time: '2:09 PM',
    answer: 'Version 2.81 adds the stage 12 patterns (Extracted Fields, AI Column, NL Filter, Browser Frame, Research Progress, Agent Dock and Bulk Generation), a Select that shows the picked option’s label, and a fix for typed dates in the Angular Date Picker.',
  },
  {
    id: 'v2',
    message: 'Summarize the v2.81 release for the changelog.',
    time: '2:11 PM',
    edited: true,
    answer: 'v2.81: seven stage 12 patterns for agents inside work tools, Select shows the picked label, and typed dates in the Angular Date Picker no longer stick.',
  },
  { id: 'v3', message: 'Write a two-line summary of the v2.81 release for the changelog, in a friendly tone.', time: '2:14 PM', edited: true, answer: LATEST_ANSWER },
];
const WRITING: BranchVersion[] = [...VERSIONS.slice(0, 2), { ...VERSIONS[2], time: 'now', answer: undefined, writing: true }];
const EDITED = 'Write a two-line summary of the v2.81 release for the changelog, in a friendly tone, and mention the Select fix first.';

const logo = riClaudeFill.replace('<svg ', '<svg dsBranchSwitcherIcon ');
const card = (attrs: string) => `<section dsBranchSwitcher assistant="Claude" ${attrs}>${logo}</section>`;
const box = (node: string) => `<div style="width: 500px;">${node}</div>`;

type Moment = 'latest' | 'earlier' | 'writing' | 'edit' | 'unchanged';
const exchange = (moment: Moment) =>
  card(
    [
      `[versions]="${moment === 'writing' ? 'writing' : 'versions'}"`,
      'retryable',
      moment === 'earlier' ? '[current]="0"' : '',
      moment === 'edit' || moment === 'unchanged' ? '[editing]="true"' : '',
      moment === 'edit' ? '[draft]="edited"' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
const props = { versions: VERSIONS, writing: WRITING, edited: EDITED };
const still = (moment: Moment): StoryObj => ({ render: () => ({ props, template: box(exchange(moment)) }) });

/** ‹ › between three versions; Edit and Send makes version 4, Retry asks again. */
export const Playground: StoryObj = {
  render: () => {
    const versions = signal(VERSIONS);
    const add = (message: string) => {
      const id = `v${Date.now().toString(36)}`;
      versions.update((v) => [...v, { id, message, time: 'now', edited: true, writing: true }]);
      setTimeout(() => {
        const answer = 'Select now shows the option you picked, and typed dates in the Angular Date Picker no longer stick.\nAgents also get seven new patterns that work right inside your tools.';
        versions.update((v) => v.map((x) => (x.id === id ? { ...x, writing: false, answer } : x)));
      }, 1400);
    };
    return { props: { versions, add }, template: box(card('[versions]="versions()" retryable (send)="add($event)" (retry)="add(versions()[$event].message)"')) };
  },
};

/** Figma's Latest: version 3 of 3, Next is off. */
export const Latest = still('latest');
/** Figma's Earlier: version 1 of 3, message and answer change together. */
export const Earlier = still('earlier');
/** Figma's Writing: a new version waits for its answer. */
export const Writing = still('writing');
/** Figma's Message Edit: the message becomes a field, Send makes version 4. */
export const MessageEdit = still('edit');
/** Figma's Message Edit, unchanged: Send stays off until the text changes. */
export const MessageEditUnchanged = still('unchanged');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">
        ${exchange('latest')}
        ${exchange('edit')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
