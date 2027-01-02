import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { DsAIChatComposer, DsAIChatComposerToken, DsComposerBadges, DsComposerHeader, DsComposerLeading, DsComposerModel, type AIChatComposerState } from './ai-chat-composer';
import { DsDropdownIcon, DsDropdownMenu, DsDropdownMenuCheckboxItem, DsDropdownMenuItem, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownMenuSeparator, DsDropdownMenuSub, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { attachmentImage, remix } from '../fixtures';
import { DsAttachment, DsAttachmentAction } from '../attachment/attachment';
import { riAddLineIcon, riArrowDownSLineTrail, riGlobalLineIcon, riSearchEyeLineIcon } from '../internal/remix';
import { sampleVoice } from '../internal/sample-voice';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=1623-141714';

const meta = {
  title: 'Components/AI Chat Composer',
  decorators: [moduleMetadata({ imports: [DsAIChatComposer, DsAIChatComposerToken, DsComposerBadges, DsComposerHeader, DsComposerLeading, DsComposerModel, DsBadge, DsButton, DsIcon, DsTrailingIcon,
    DsDropdownMenu, DsDropdownMenuTrigger, DsDropdownMenuItem, DsDropdownMenuSub, DsDropdownMenuSeparator, DsDropdownMenuCheckboxItem, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownIcon, DsAttachment, DsAttachmentAction] })],
  parameters: {
    docs: {
      description: {
        component: `Sort UI 2.0 **AI Chat Composer** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsAIChatComposer>\` renders the same markup and \`ds-ai-composer\` classes as the React AIChatComposer. \`layout\` × \`state\`; content marked \`dsComposerLeading\` (the + menu), \`dsComposerBadges\` (tools), \`dsComposerModel\` (the model picker) and \`dsComposerHeader\` (attachments). The prompt grows to 8 lines (24 maximized), Enter sends (\`(submit)\`), Shift+Enter adds a line, /commands are tinted; \`[(value)]\`. \`<mark dsAIChatComposerToken>\` draws a /command elsewhere. \`variant="docked"\` leaves the box out and keeps only a line above, for the bottom of a small card.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(448px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'width: min(448px, -32px + 100vw);';
const plus = `<button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or tools">${riAddLineIcon}</button>`;
const model = `<button dsButton dsComposerModel variant="ghost" size="sm">Opus 5.5 High${riArrowDownSLineTrail}</button>`;
const LONG = [
  'Draft the release notes for version 4.2 of the mobile app.',
  '',
  'Highlights: offline mode for saved trips, a new map style, faster sync on slow networks.',
  'Fixes: the share sheet no longer closes on rotation; push notifications respect quiet hours.',
  'Tone: friendly and short, one line per change, no marketing language.',
  'Audience: people who already use the app every week.',
  'Format: a title, three highlights, then the fixes as a list.',
  'Also suggest a one-line summary for the store listing.',
  'Keep it under 120 words.',
].join('\n');

const badges = `<span dsBadge dsComposerBadges size="lg" color="blue" removable>${riGlobalLineIcon}Web search</span><span dsBadge dsComposerBadges size="lg" color="blue" removable>${riSearchEyeLineIcon}Research</span>`;

type PlaygroundArgs = { variant: 'default' | 'docked'; layout: 'auto' | 'row' | 'column'; state: AIChatComposerState; placeholder: string; dictate: boolean; maximize: boolean; badges: boolean; header: boolean; disabled: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', layout: 'auto', state: 'default', placeholder: 'Ask about anything…', dictate: true, maximize: false, badges: false, header: false, disabled: false },
  argTypes: {
    variant: { name: 'Style', control: 'inline-radio', options: ['default', 'docked'] },
    layout: { name: 'Layout', control: 'inline-radio', options: ['auto', 'row', 'column'] },
    state: { name: 'State', control: 'inline-radio', options: ['default', 'recording', 'transcribing'] },
    placeholder: { name: 'Placeholder' },
    dictate: { name: 'Dictate' },
    maximize: { name: 'Maximize', description: 'Always show the expand button (Column)' },
    badges: { name: 'Badges', description: 'Bar Type=Badges' },
    header: { name: 'Header', description: 'Attachments above the text' },
    disabled: { name: 'Disabled' },
  },
  render: (args) => ({
    props: { ...args, value: signal('') },
    template: `<div dsAIChatComposer style="${WIDTH}" [variant]="variant" [layout]="layout" [state]="state" [placeholder]="placeholder" [dictate]="dictate" [maximize]="maximize || 'auto'" [disabled]="disabled"
      [(value)]="value" (submit)="value.set('')">${plus}${model}
      @if (header) {
        <div dsAttachment dsComposerHeader type="card" style="--attachment-width: 120px; --attachment-height: 120px;" title="acme-audit.docx" typeLabel="DOCX" description="2.1 MB"></div>
      }
      @if (badges) {
        <span dsBadge dsComposerBadges size="lg" color="blue" removable>${riGlobalLineIcon}Web search</span>
      }
      @if (badges) {
        <span dsBadge dsComposerBadges size="lg" color="blue" removable>${riSearchEyeLineIcon}Research</span>
      }
    </div>`,
  }),
};

export const Demo: StoryObj = {
  render: () => {
    const tools = signal(['search', 'research']);
    const drop = (tool: string) => tools.update((t) => t.filter((x) => x !== tool));
    return {
      props: { tools, drop },
      template: `<div style="display: grid; gap: 24px; ${WIDTH}">
        <div dsAIChatComposer>${plus}${model}</div>
        <div dsAIChatComposer layout="column" value="Use /release-notes to draft the notes for version 4.2 of the mobile app.">${plus}${model}</div>
        <div dsAIChatComposer layout="column" state="recording">${plus}${model}</div>
        <div dsAIChatComposer>${plus}${model}
          @if (tools().includes('search')) {
            <span dsBadge dsComposerBadges size="lg" color="blue" removable (remove)="drop('search')">${riGlobalLineIcon}Web search</span>
          }
          @if (tools().includes('research')) {
            <span dsBadge dsComposerBadges size="lg" color="blue" removable (remove)="drop('research')">${riSearchEyeLineIcon}Research</span>
          }
        </div>
      </div>`,
    };
  },
};

/** Figma demo "With attachments": a picture and a document in the header, removable before sending. */
export const WithAttachments: StoryObj = {
  render: () => {
    const items = signal(['picture', 'doc']);
    const remove = (name: string, id: string) =>
      `<button dsButton dsAttachmentAction variant="ghost" size="xs" aria-label="Remove ${name}" (click)="drop('${id}')">${remix('close', 'dsIcon')}</button>`;
    return {
      props: { items, attachmentImage, drop: (id: string) => items.update((i) => i.filter((x) => x !== id)) },
      template: `<div dsAIChatComposer style="${WIDTH}" value="Compare the peak in the photo with the one in the audit.">
        <button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or photos" (click)="items.set(['picture', 'doc'])">${riAddLineIcon}</button>${model}
        @if (items().includes('picture')) {
          <div dsAttachment dsComposerHeader type="image" style="--attachment-width: 120px; --attachment-height: 120px;" title="red-forest-peak.webp" description="1.4 MB" [src]="attachmentImage">${remove('red-forest-peak.webp', 'picture')}</div>
        }
        @if (items().includes('doc')) {
          <div dsAttachment dsComposerHeader type="card" style="--attachment-width: 120px; --attachment-height: 120px;" title="acme-audit.docx" typeLabel="DOCX" description="2.1 MB">${remove('acme-audit.docx', 'doc')}</div>
        }
      </div>`,
    };
  },
};

/** Figma demo "Long text": past 8 lines the prompt scrolls and the expand button appears; expanded it grows to 24. */
export const LongText: StoryObj = {
  render: () => ({ props: { long: LONG }, template: `<div dsAIChatComposer style="${WIDTH}" [value]="long">${plus}${model}</div>` }),
};

export const Dictation: StoryObj = {
  render: () => {
    const state = signal<AIChatComposerState>('default');
    const value = signal('');
    const levels = signal<number[]>(Array(48).fill(0));
    let tick: ReturnType<typeof setInterval> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    return {
      props: {
        state,
        value,
        levels,
        dictate: () => {
          levels.set(Array(48).fill(0));
          state.set('recording');
          clearInterval(tick);
          let n = 0;
          tick = setInterval(() => levels.update((l) => [...l.slice(1), sampleVoice(n++)]), 120);
        },
        cancel: () => {
          clearInterval(tick);
          clearTimeout(timer);
          state.set('default');
        },
        stop: () => {
          clearInterval(tick);
          state.set('transcribing');
          timer = setTimeout(() => {
            value.update((v) => (v ? `${v} ` : '') + 'Summarize the vendor review for the team.');
            state.set('default');
          }, 1500);
        },
      },
      template: `<div dsAIChatComposer style="${WIDTH}" [state]="state()" [value]="value()" (valueChange)="value.set($event)" (submit)="value.set('')" [levels]="levels()" (dictate)="dictate()" (cancelRecording)="cancel()" (stopRecording)="stop()">${plus}${model}</div>`,
    };
  },
};

/** Figma's dropdowns: the + menu (files, project, skills, connectors, web search, research) and the model picker with effort. */
export const Menus: StoryObj = {
  parameters: { layout: 'padded' },
  render: () => ({
    props: { search: true, research: false, name: 'Opus 5.5', effort: 'High', models: ['Opus 5.5', 'Fable 5.1', 'Sonnet 5.5', 'Haiku 4.5'], efforts: ['Low', 'Medium', 'High'] },
    template: `<div style="padding-bottom: 280px; ${WIDTH}">
      <div dsAIChatComposer>
        <div dsDropdownMenu dsComposerLeading>
          <button dsButton dsDropdownMenuTrigger variant="ghost" size="sm" aria-label="Add files or tools">${riAddLineIcon}</button>
          <div dsDropdownMenuItem>${remix('imageAdd', 'dsDropdownIcon')}Add files or photos</div>
          <div dsDropdownMenuSub label="Add to project">${remix('folderAdd', 'dsDropdownIcon')}<div dsDropdownMenuItem>Mobile app 4.2</div><div dsDropdownMenuItem>Vendor review</div></div>
          <div dsDropdownMenuSub label="Skills">${remix('sparkling', 'dsDropdownIcon')}<div dsDropdownMenuItem>release-notes</div><div dsDropdownMenuItem>meeting-summary</div></div>
          <div dsDropdownMenuSub label="Connectors">${remix('plug', 'dsDropdownIcon')}<div dsDropdownMenuItem>Calendar</div><div dsDropdownMenuItem>Drive</div></div>
          <div dsDropdownMenuSeparator></div>
          <div dsDropdownMenuCheckboxItem [(checked)]="search">Web search</div>
          <div dsDropdownMenuCheckboxItem [(checked)]="research">Research</div>
        </div>
        @if (search) {
          <span dsBadge dsComposerBadges size="lg" color="blue" removable (remove)="search = false">${riGlobalLineIcon}Web search</span>
        }
        @if (research) {
          <span dsBadge dsComposerBadges size="lg" color="blue" removable (remove)="research = false">${riSearchEyeLineIcon}Research</span>
        }
        <div dsDropdownMenu dsComposerModel align="end" aria-label="Model">
          <button dsButton dsDropdownMenuTrigger variant="ghost" size="sm">{{ name }} {{ effort }}${riArrowDownSLineTrail}</button>
          <div dsDropdownMenuRadioGroup label="Model" [value]="name" (valueChange)="name = $event || name">
            @for (m of models; track m) {
              <div dsDropdownMenuRadioItem [value]="m">{{ m }}</div>
            }
          </div>
          <div dsDropdownMenuSeparator></div>
          <div dsDropdownMenuRadioGroup label="Effort" [value]="effort" (valueChange)="effort = $event || effort">
            @for (e of efforts; track e) {
              <div dsDropdownMenuRadioItem [value]="e">{{ e }}</div>
            }
          </div>
        </div>
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="display: grid; gap: 16px; padding: 24px; background: var(--ds-background);">
          <div dsAIChatComposer [inputLabel]="'Message, ' + scheme">${plus}${model}</div>
          <div dsAIChatComposer [inputLabel]="'Message with a command, ' + scheme" layout="column" value="Use /release-notes for version 4.2.">${plus}${model}${badges}</div>
          <div dsAIChatComposer [inputLabel]="'Message while recording, ' + scheme" state="recording">${plus}${model}</div>
          <div dsAIChatComposer [inputLabel]="'Message while transcribing, ' + scheme" state="transcribing">${plus}${model}</div>
        </div>
      }
    </div>`,
  }),
};

/** Figma Style=Docked: no box of its own, for the bottom of a small card; its three states in both layouts. */
export const Docked: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px; ${WIDTH}">${(['row', 'column'] as const)
      .flatMap((layout) =>
        (['default', 'recording', 'transcribing'] as const).map(
          (state) =>
            `<div style="padding-top: 40px; border-radius: var(--ds-radius-xl); background: var(--ds-card); box-shadow: inset 0 0 0 1px var(--ds-border);"><div dsAIChatComposer variant="docked" inputLabel="Message, ${layout} ${state}" layout="${layout}" state="${state}">${plus}${model}</div></div>`,
        ),
      )
      .join('')}</div>`,
  }),
};

/** Figma "AI Chat Composer Token": a /command in a sent message. */
export const Token: StoryObj = {
  render: () => ({
    template: `<p style="margin: 0px; color: var(--ds-foreground); font-family: var(--ds-font-sans); font-size: 13px; line-height: 20px;">Use <mark dsAIChatComposerToken>/release-notes</mark> to draft the notes for version 4.2.</p>`,
  }),
};
