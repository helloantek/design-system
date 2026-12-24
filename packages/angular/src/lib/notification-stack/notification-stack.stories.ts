import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsNotificationStack, type Notice } from './notification-stack';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6754-12802';

const meta = {
  title: 'Patterns/Notification Stack',
  decorators: [moduleMetadata({ imports: [DsNotificationStack] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Notification Stack** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsNotificationStack>\` with the same markup and \`ds-notification-stack\` classes as the React NotificationStack. Give it the \`[notices]\` still waiting, newest first, and the batch's \`[total]\` for the counter ("2 of 3"). Pointed at or focused, the stack fans out (\`[fanned]\` keeps it one way); each notice emits \`(dismiss)\` and \`(action)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's Notification Stack sample (6754:12802); the React stories' fixtures.
const DARK_MODE: Notice = { id: 'dark-mode', kind: 'New', tone: 'blue', title: 'Dark mode is here', text: 'Every screen now follows your system theme – or pick one yourself in settings.', actions: [{ id: 'try', label: 'Try it' }] };
const MAINTENANCE: Notice = { id: 'maintenance', kind: 'Notice', title: 'Scheduled maintenance', text: 'We will be offline on Sunday from 02:00 to 03:00 UTC. Your data stays safe.', actions: [{ id: 'status', label: 'View status' }] };
const INVITE: Notice = {
  id: 'invite',
  kind: 'Invite',
  from: { initials: 'MV' },
  title: 'Mara invited you to Design Ops',
  text: 'Join the workspace to see its shared projects, files and comments.',
  actions: [
    { id: 'accept', label: 'Accept invite' },
    { id: 'decline', label: 'Decline' },
  ],
};
const ALL = [DARK_MODE, MAINTENANCE, INVITE];

type Start = 'three' | 'two' | 'fanned' | 'last';

/** The React stories' InboxNotices: one stack that answers in every state. */
class InboxNotices {
  readonly notices = signal<Notice[]>([]);
  readonly total = ALL.length;
  readonly fanned: boolean | undefined;

  constructor(start: Start = 'three') {
    this.notices.set(start === 'two' ? ALL.slice(1) : start === 'last' ? ALL.slice(2) : ALL);
    this.fanned = start === 'fanned' ? true : undefined;
  }

  remove(id: string) {
    this.notices.set(this.notices().filter((n) => n.id !== id));
  }
}

const stack = (s: string) => `<section dsNotificationStack [notices]="${s}.notices()" [total]="${s}.total" [fanned]="${s}.fanned" (dismiss)="${s}.remove($event)" (action)="${s}.remove($event.notice)"></section>`;
const story = (start?: Start): StoryObj => ({
  render: () => ({ props: { s: new InboxNotices(start) }, template: `<div style="width: 360px;">${stack('s')}</div>` }),
});

/** Point at the stack to fan it out; dismiss notices or press their buttons. */
export const Playground = story();

/** Figma's Three waiting: the newest in front. */
export const ThreeWaiting = story('three');

/** Figma's One dismissed: the next in front, one behind. */
export const OneBehind = story('two');

/** Figma's Pointed at: the stack fans out. */
export const Fanned = story('fanned');

/** Figma's Last one: nothing behind it. */
export const LastOne = story('last');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new InboxNotices('three'), b: new InboxNotices('fanned'), c: new InboxNotices('three'), d: new InboxNotices('fanned') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 360px); gap: 40px; align-items: start;">${stack('a')}${stack('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 360px); gap: 40px; align-items: start;">${stack('c')}${stack('d')}</div>
      </div>`,
  }),
};
