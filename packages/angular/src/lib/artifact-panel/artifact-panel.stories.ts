import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsArtifactCard, DsArtifactPanel, type ArtifactVersion } from './artifact-panel';
import { riClaudeFill } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8475-20070';

const meta = {
  title: 'Patterns/Artifact Panel',
  decorators: [moduleMetadata({ imports: [DsArtifactCard, DsArtifactPanel, DsButton] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Artifact Panel** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsArtifactPanel>\` with the same markup and \`ds-artifact-panel\` classes as the React ArtifactPanel. All \`versions\` of a file, oldest first; v1 v2 v3 step through them (\`[(version)]\`, the newest by default), the lines that changed from the version before are marked and counted. Copy and Download take the version in view (\`(copyVersion)\`, \`(download)\`). To stream one, add it, let its text grow and set \`writing\`: the panel follows it until you scroll up. \`closable\` offers Close (\`(close)\`). \`<div dsArtifactCard>\` is the same file inside an answer, with Open.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's ArtifactPanel.fixtures has it.
const notes = (intro: string, dock: string, fix: string, end = '') =>
  `# Release notes · v2.81\n\n${intro}\n\n## What’s new\n- Extracted Fields, AI Column and NL Filter\n- Browser Frame and Research Progress\n- ${dock}\n\n## Fixes\n- Select shows the picked option’s label\n- ${fix}\n${end}`;

const NOTES: ArtifactVersion[] = [
  { text: notes('This release adds seven patterns.', 'Agent Dock and Bulk Generation', 'Date Picker fix'), time: '12 min ago', note: '1:58 PM' },
  { text: notes('This release adds seven patterns for agents.', 'Agent Dock and Bulk Generation', 'Date Picker fix'), time: '6 min ago', note: 'Says who they are for' },
  {
    text: notes('Agents can now work right inside your tools.', 'Agent Dock with the Live Pill, and Bulk Generation', 'Typed dates stay in the Angular Date Picker', '\nReleased 1 January 2027\n'),
    time: '2 min ago',
    note: 'A friendlier intro, the date added',
  },
];

const FOURTH = notes(
  'Agents can now work right inside your tools, from a form filled in for you to a whole column written row by row.',
  'Agent Dock with the Live Pill, and Bulk Generation',
  'Typed dates stay in the Angular Date Picker',
  '\nReleased 1 January 2027\n',
);

const parse = (rejected: string, disabled: string) =>
  `export function parseTyped(input: string, day: Day) {\n  const parsed = parseDate(input);\n  if (!parsed) return ${rejected};\n  if (isDisabled(parsed)) {\n    return ${disabled};\n  }\n  return { day: parsed, text: format(parsed) };\n}\n`;

const CODE: ArtifactVersion[] = [
  { text: parse("{ day, text: '' }", '{ day, text: input }'), time: '9 min ago', note: '2:01 PM' },
  { text: parse('{ day, text: input }', '{ day, text: format(day) }'), time: '2 min ago', note: 'Keep the typed day when it’s rejected' },
];


const logo = riClaudeFill.replace('<svg ', '<svg aria-hidden="true" ').replace('width="24" height="24"', 'width="16" height="16"');
const chat = (text: string, children: string) => `
  <div data-chat="" style="display: flex; flex-direction: column; gap: 8px; padding: 16px; border-radius: 12px; background: var(--ds-card); box-shadow: inset 0 0 0 1px var(--ds-border), var(--ds-surface-card); color: var(--ds-foreground); font: 14px/20px var(--ds-font-sans); letter-spacing: -0.005em;">
    <div style="display: flex; align-items: center; gap: 6px; font-weight: 500;">${logo}Claude</div>
    <div>${text}</div>
    ${children}
  </div>`;
const box = (node: string) => `<div style="width: min(500px, -32px + 100vw);">${node}</div>`;
const panel = (attrs: string) => `<section dsArtifactPanel closable ${attrs}></section>`;
const NOTES_PANEL = 'name="release-notes.md" [versions]="notes"';

const LATEST = panel(NOTES_PANEL);
const CODE_PANEL = panel('name="dateParse.ts" kind="code" [versions]="code"');
const props = { notes: NOTES, code: CODE, writing: [...NOTES, { text: FOURTH.slice(0, FOURTH.indexOf(' Progress')), time: 'now' }] };
const still = (template: string): StoryObj => ({ render: () => ({ props, template: box(template) }) });

/** Step through the versions, copy or download one, close and open the panel, and ask for a version that streams in. */
export const Playground: StoryObj = {
  render: () => {
    const open = signal(true);
    const written = signal<number | null>(null);
    const writing = () => written() !== null && written()! < FOURTH.length;
    const versions = signal(NOTES);
    const ask = () => {
      written.set(0);
      versions.set([...NOTES, { text: '', time: 'now', note: 'A longer intro' }]);
      open.set(true);
      const tick = setInterval(() => {
        written.update((n) => Math.min(FOURTH.length, (n ?? 0) + 3));
        versions.set([...NOTES, { text: FOURTH.slice(0, written()!), time: 'now', note: 'A longer intro' }]);
        if (!writing()) clearInterval(tick);
      }, 20);
    };
    // Closing the panel takes its button away: focus goes back to Open.
    const close = (root: HTMLElement) => {
      open.set(false);
      root.querySelector<HTMLElement>('.ds-artifact-card button')?.focus();
    };
    const words = () => (written() === null ? 'Here are the notes, in a friendlier tone and with the release date.' : writing() ? 'Writing a longer intro.' : 'The intro now says what agents can do.');
    return {
      props: { open, written, writing, versions, ask, close, words },
      template: box(`
        <div #root style="display: grid; gap: 16px;">
          ${chat(
            '{{ words() }}',
            `<div dsArtifactCard name="release-notes.md" [meta]="'Document · v' + versions().length" (open)="open.set(true)"></div>
            <div><button dsButton variant="outline" size="xs" [disabled]="written() !== null" (click)="ask()">Ask for a longer intro</button></div>`,
          )}
          @if (open()) {
            <section dsArtifactPanel name="release-notes.md" [versions]="versions()" [writing]="writing()" closable (close)="close(root)"></section>
          }
        </div>`),
    };
  },
};

/** Figma's Latest: v3 in view, the lines changed from v2 are marked. */
export const Latest: StoryObj = still(LATEST);
/** Figma's Earlier: v1, the first version has nothing to compare. */
export const Earlier: StoryObj = still(panel(`${NOTES_PANEL} [version]="1"`));
/** Figma's Writing: v4 streams in, the text follows the caret. */
export const Writing: StoryObj = still(panel('name="release-notes.md" [versions]="writing" writing'));
/** Figma's Code: monospace with line numbers, changed lines marked. */
export const Code: StoryObj = still(CODE_PANEL);
/** Figma's Copied: Copy confirms, then goes back. */
export const Copied: StoryObj = still(panel(`${NOTES_PANEL} defaultCopied`));
/** Figma's In the chat: the answer holds a card that opens the panel. */
export const InTheChat: StoryObj = still(chat('Here are the notes, in a friendlier tone and with the release date.', '<div dsArtifactCard name="release-notes.md" meta="Document · v3 · 10 lines"></div>'));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 500px 500px; gap: 40px; align-items: start;">
        ${LATEST}
        ${CODE_PANEL}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
