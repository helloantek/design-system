import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAvatar } from '../avatar/avatar';
import { DsBadge } from '../badge/badge';
import { DsBubble } from '../bubble/bubble';
import { DsButton } from '../button/button';
import { remix } from '../fixtures';
import { DsIcon } from '../slots/slots';
import { DsMessage, DsMessageAvatar, DsMessageBadge, DsMessageFooter, DsMessageGroup, DsMessageGroupAvatar, DsMessageHeader, DsMessageTyping, type MessageAlign } from './message';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=348-2';

const meta = {
  title: 'Components/Message',
  decorators: [
    moduleMetadata({
      imports: [DsMessage, DsMessageAvatar, DsMessageBadge, DsMessageHeader, DsMessageFooter, DsMessageGroup, DsMessageGroupAvatar, DsMessageTyping, DsAvatar, DsBadge, DsBubble, DsButton, DsIcon],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Message** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsMessage>\`, one sender's bubbles with their avatar (\`dsMessageAvatar\`) beside the last bubble, a header (\`sender\`, a badge marked \`dsMessageBadge\`) and a \`footer\` (time, or content marked \`dsMessageFooter\`: receipts, actions). \`align\` (\`start\` · \`end\`); \`<div dsMessageGroup>\` stacks a sender's messages 8 px apart with the avatar (an \`ng-template[dsMessageGroupAvatar]\`) on the last one; \`<p dsMessageTyping>\` is the "is typing…" line.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const column = (gap: number) => `width: min(448px, -32px + 100vw); display: flex; flex-direction: column; gap: ${gap}px;`;
// Fallback avatars in a palette solid with primary-foreground initials, as in the demos.
const person = (initials: string, name: string, hue: string, slot = 'dsMessageAvatar') =>
  `<span dsAvatar ${slot} initials="${initials}" name="${name}" style="--avatar-fill: var(--ds-palette-${hue}-solid); --avatar-ink: var(--ds-primary-foreground);"></span>`;
const jonas = (slot?: string) => person('J', 'Jonas Lindqvist', 'orange', slot);
const mira = (slot?: string) => person('M', 'Mira Okafor', 'lime', slot);
const olivia = (slot?: string) => person('O', 'Olivia Miller', 'orange', slot);
const iconButton = (name: Parameters<typeof remix>[0], label: string) => `<button dsButton variant="ghost" size="xs" aria-label="${label}">${remix(name, 'dsIcon')}</button>`;

type PlaygroundArgs = { align: MessageAlign; avatar: boolean; header: boolean; footer: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { align: 'start', avatar: true, header: true, footer: true },
  argTypes: {
    align: { name: 'Align', control: 'inline-radio', options: ['start', 'end'] },
    avatar: { name: 'Avatar', control: 'boolean' },
    header: { name: 'Header', control: 'boolean' },
    footer: { name: 'Footer', control: 'boolean' },
  },
  render: (args) => ({
    props: args,
    template: `<div style="${column(0)}">
      @if (align === 'end') {
        <div dsMessage align="end" [sender]="header ? 'Mira Okafor' : undefined" [footer]="footer ? '9:05 AM · Seen by Jonas and Priya' : undefined">
          @if (avatar) {${mira()}}
          <div dsBubble>Great. Is Billing blocked on the sticky-header variant, or on capacity?</div>
        </div>
      } @else {
        <div dsMessage [sender]="header ? 'Jonas Lindqvist' : undefined" [footer]="footer ? 'Today, 9:02 AM' : undefined">
          @if (avatar) {${jonas()}}
          <div dsBubble variant="muted">Biggest jump was Data Table — Checkout replaced their last three local tables. Only Billing is still on the legacy grid.</div>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Message": a team thread with senders, team badges, grouped messages, receipts and a typing line. */
export const Demo: StoryObj = {
  render: () => ({
    template: `<div style="${column(16)}" role="log" aria-label="Payments thread">
      <div dsMessageGroup>
        <ng-template dsMessageGroupAvatar>${jonas('')}</ng-template>
        <div dsMessage sender="Jonas Lindqvist">
          <span dsBadge dsMessageBadge shape="pill">Payments</span>
          <div dsBubble variant="muted">Weekly checkout digest is in: 84% of payments now go through the new checkout, up from 79% last week.</div>
        </div>
        <div dsMessage footer="Today, 9:02 AM">
          <div dsBubble variant="muted">Biggest jump was the mobile app — it retired its last three legacy payment screens. Only invoices still use the old flow.</div>
        </div>
      </div>
      <div dsMessage align="end" footer="9:05 AM · Seen by Jonas and Olivia">
        ${mira()}
        <div dsBubble>Great. Are invoices blocked on the saved-cards feature, or on capacity?</div>
      </div>
      <div dsMessage sender="Olivia Miller" footer="9:11 AM">
        ${olivia()}
        <span dsBadge dsMessageBadge shape="pill">Billing squad</span>
        <div dsBubble>Capacity. Saved cards shipped in checkout 3.1 and work for us — the switch is scoped for the Oct 6 sprint.</div>
      </div>
      <p dsMessageTyping>Olivia is typing…</p>
    </div>`,
  }),
};

/** Figma demo "Actions": copy, share and pin under a message, and a send error with a retry. */
export const Actions: StoryObj = {
  render: () => ({
    template: `<div style="${column(16)}">
      <div dsMessage>
        <span dsMessageFooter style="display: flex;">${iconButton('fileCopy', 'Copy')}${iconButton('shareForward', 'Share')}${iconButton('pushpin', 'Pin')}</span>
        <span dsMessageFooter style="margin-inline-start: 2px;">Just now</span>
        <div dsBubble variant="muted">Did the new pricing page go live with this morning's deploy?</div>
      </div>
      <div dsMessage align="end">
        <span dsMessageFooter role="alert" style="color: var(--ds-destructive-foreground);">Failed to send</span>
        <ng-container dsMessageFooter>${iconButton('refresh', 'Retry')}</ng-container>
        <div dsBubble>Yes, it shipped together with the annual plans and the new FAQ.</div>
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
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: flex; flex-direction: column; gap: 16px;">
          <div dsMessage sender="Jonas Lindqvist" footer="Today, 9:02 AM">
            ${jonas()}
            <span dsBadge dsMessageBadge shape="pill">Payments</span>
            <div dsBubble variant="muted">Checkout is at 84 % this week.</div>
          </div>
          <div dsMessage align="end" footer="Seen">
            ${mira()}
            <div dsBubble>Nice, ship the rest on Monday.</div>
          </div>
          <p dsMessageTyping>Jonas is typing…</p>
        </div>
      }
    </div>`,
  }),
};
