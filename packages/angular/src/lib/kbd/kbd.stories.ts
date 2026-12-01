import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { remix } from '../fixtures';
import { DsInput, DsSuffix } from '../input/input';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsTooltip } from '../tooltip/tooltip';
import { DsKbd, DsKbdGroup } from './kbd';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=251-2';

const meta = {
  title: 'Components/Kbd',
  decorators: [moduleMetadata({ imports: [DsKbd, DsKbdGroup, DsButton, DsIcon, DsLeadingIcon, DsInput, DsSuffix, DsTooltip] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Kbd** and **Kbd Group** ([open in Figma](${FIGMA_URL})) for Angular: \`<kbd dsKbd>\` and \`<kbd dsKbdGroup>\` with the same markup and \`ds-kbd\` classes as the React Kbd. \`variant\` (\`default\` · \`inverted\` for dark surfaces), \`size\` (\`default\` 20 · \`sm\` 16 px), an icon and the key text as content; a symbol can carry a spoken \`label\` ("Command" for ⌘).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const svg = (d: string) =>
  `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"></path></svg>`;
const enter = svg('M9 10 4 15l5 5M20 4v7a4 4 0 0 1-4 4H4');
const arrowUp = svg('m5 12 7-7 7 7M12 19V5');
// The player's icons (16 px), as icon-only buttons.
const big = (body: string) =>
  `<svg dsIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const player = {
  shuffle: big('<path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" />'),
  previous: big('<path d="M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432zM3 20V4" />'),
  pause: big('<rect x="14" y="3" width="5" height="18" rx="1" /><rect x="5" y="3" width="5" height="18" rx="1" />'),
  next: big('<path d="M21 4v16M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" />'),
  repeat: big('<path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3" />'),
};
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; letter-spacing: -0.005em;';
const muted = `${text} color: var(--ds-muted-foreground);`;

type PlaygroundArgs = { variant: 'default' | 'inverted'; size: 'default' | 'sm'; keyText: string; icon: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', size: 'default', keyText: '⌘', icon: false },
  argTypes: {
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'inverted'] },
    size: { name: 'Size', control: 'inline-radio', options: ['default', 'sm'] },
    keyText: { name: 'Key' },
    icon: { name: 'Icon' },
  },
  render: (args) => ({
    props: args,
    template: `<div [attr.style]="variant === 'inverted' ? 'display: inline-flex; padding: 12px; border-radius: 8px; background: var(--ds-foreground);' : 'display: inline-flex; padding: 12px; border-radius: 8px;'">
      <kbd dsKbd [variant]="variant" [size]="size">@if (icon) { ${enter} }{{ keyText }}</kbd>
    </div>`,
  }),
};

/** Figma Variant × Size; Inverted on the Tooltip's dark surface, where it is used. */
export const VariantsAndSizes: StoryObj = {
  render: () => ({
    template: `<div style="display: flex; gap: 24px; align-items: center;">
      <div style="display: flex; gap: 8px; align-items: center;">
        <kbd dsKbd>⌘</kbd>
        <kbd dsKbd size="sm">⌘</kbd>
      </div>
      <div style="display: flex; gap: 8px; align-items: center; padding: 8px; border-radius: 8px; background: var(--ds-foreground);">
        <kbd dsKbd variant="inverted">⌘</kbd>
        <kbd dsKbd variant="inverted" size="sm">⌘</kbd>
      </div>
      <kbd dsKbdGroup><kbd dsKbd>⌘</kbd><kbd dsKbd>K</kbd></kbd>
      <kbd dsKbd label="Enter">${enter}</kbd>
      <kbd dsKbdGroup><kbd dsKbd label="Shift">${arrowUp}</kbd><kbd dsKbd>Tab</kbd></kbd>
    </div>`,
  }),
};

/** Figma demo "Kbd": a list of shortcuts; symbols carry spoken names. */
export const Shortcuts: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 12px; width: 320px;">
      <span style="${text} color: var(--ds-foreground); font-weight: 500;">Keyboard shortcuts</span>
      <dl style="display: grid; gap: 12px; margin: 0px;">
        <div style="display: flex; justify-content: space-between; align-items: center;"><dt style="${muted}">Play or pause</dt><dd style="margin: 0px; display: flex;"><kbd dsKbd>Space</kbd></dd></div>
        <div style="display: flex; justify-content: space-between; align-items: center;"><dt style="${muted}">Next track</dt><dd style="margin: 0px; display: flex;"><kbd dsKbdGroup><kbd dsKbd label="Command">⌘</kbd><kbd dsKbd label="Right arrow">→</kbd></kbd></dd></div>
        <div style="display: flex; justify-content: space-between; align-items: center;"><dt style="${muted}">Previous track</dt><dd style="margin: 0px; display: flex;"><kbd dsKbdGroup><kbd dsKbd label="Command">⌘</kbd><kbd dsKbd label="Left arrow">←</kbd></kbd></dd></div>
        <div style="display: flex; justify-content: space-between; align-items: center;"><dt style="${muted}">Like the song</dt><dd style="margin: 0px; display: flex;"><kbd dsKbd>L</kbd></dd></div>
        <div style="display: flex; justify-content: space-between; align-items: center;"><dt style="${muted}">Search</dt><dd style="margin: 0px; display: flex;"><kbd dsKbdGroup><kbd dsKbd label="Command">⌘</kbd><kbd dsKbd>K</kbd></kbd></dd></div>
      </dl>
    </div>`,
  }),
};

/** Figma demo "In an input": Input's `shortcut` draws a key and sets `aria-keyshortcuts`; a Kbd Group goes in the suffix. */
export const InAnInput: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; width: 320px;">
      <ds-input aria-label="Search" placeholder="Search songs, artists, podcasts" aria-keyshortcuts="Meta+K">
        ${remix('search', 'dsLeadingIcon')}
        <kbd dsKbdGroup dsSuffix aria-hidden="true"><kbd dsKbd>⌘</kbd><kbd dsKbd>K</kbd></kbd>
      </ds-input>
      <ds-input aria-label="Message" placeholder="Write a message" shortcut="↵" />
    </div>`,
  }),
};

/** Figma demo "In a tooltip": Tooltip's `shortcut` draws Inverted sm keys. */
export const InATooltip: StoryObj = {
  render: () => ({
    template: `<div style="display: flex; align-items: center; gap: 8px; padding-top: 48px;">
      <button dsButton variant="ghost" aria-label="Shuffle">${player.shuffle}</button>
      <button dsButton variant="ghost" aria-label="Previous">${player.previous}</button>
      <ds-tooltip content="Pause" [shortcut]="['Space']" [open]="true"><button dsButton aria-label="Pause">${player.pause}</button></ds-tooltip>
      <button dsButton variant="ghost" aria-label="Next">${player.next}</button>
      <button dsButton variant="ghost" aria-label="Repeat">${player.repeat}</button>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: flex; gap: 16px; align-items: center;">
          <kbd dsKbdGroup><kbd dsKbd>⌘</kbd><kbd dsKbd>K</kbd></kbd>
          <kbd dsKbd size="sm">Esc</kbd>
          <span style="display: inline-flex; gap: 2px; padding: 6px; border-radius: 6px; background: var(--ds-foreground);"><kbd dsKbd variant="inverted" size="sm">Space</kbd></span>
        </div>
      }
    </div>`,
  }),
};
