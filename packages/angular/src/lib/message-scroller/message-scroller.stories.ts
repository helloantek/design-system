import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsAIChatComposer, DsComposerBadges, DsComposerLeading } from '../ai-chat-composer/ai-chat-composer';
import { DsAvatar } from '../avatar/avatar';
import { DsBubble } from '../bubble/bubble';
import { DsButton } from '../button/button';
import { DsCard, DsCardAction, DsCardContent, DsCardFooter, DsCardHeader } from '../card/card';
import { DsDropdownMenu, DsDropdownMenuItem, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { DsEmpty, DsEmptyIcon } from '../empty/empty';
import { riAddLineIcon, riArrowUpLineIcon, riChatSmile2Line, riRefreshLineIcon } from '../internal/remix';
import { DsMarker } from '../marker/marker';
import { DsMessage, DsMessageAvatar } from '../message/message';
import { DsSelect } from '../select/select';
import { DsSlider } from '../slider/slider';
import { DsIcon } from '../slots/slots';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';
import { DsMessageScroller, DsMessageScrollerItem, type MessageScrollerAnimation, type MessageScrollerPosition, type MessageScrollerState } from './message-scroller';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=359-2';

const meta = {
  title: 'Components/Message Scroller',
  decorators: [
    moduleMetadata({
      imports: [
        DsMessageScroller,
        DsMessageScrollerItem,
        DsAIChatComposer,
        DsComposerBadges,
        DsComposerLeading,
        DsAvatar,
        DsBubble,
        DsButton,
        DsCard,
        DsCardAction,
        DsCardContent,
        DsCardFooter,
        DsCardHeader,
        DsDropdownMenu,
        DsDropdownMenuItem,
        DsDropdownMenuTrigger,
        DsEmpty,
        DsEmptyIcon,
        DsIcon,
        DsMarker,
        DsMessage,
        DsMessageAvatar,
        DsSelect,
        DsSlider,
        DsToggle,
        DsToggleGroup,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Message Scroller** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsMessageScroller>\` with \`<div dsMessageScrollerItem>\` turns, the same markup and \`ds-message-scroller\` classes as the React MessageScroller. A chat transcript in a fixed height with a \`fade\` over the bottom edge and buttons to the end (\`scrollToEndButton\`) and the start (\`scrollToStartButton\`). It follows the live edge (\`autoScroll\`), settles a new turn marked \`scrollAnchor\` near the top edge with \`anchorOffset\` px of the previous reply in view, keeps the reader's place when earlier messages load, opens at \`defaultScrollPosition\` and animates new turns (\`animation\`). Export it (\`#scroller="dsMessageScroller"\`) to call \`scrollToStart()\`, \`scrollToEnd()\` and \`scrollToItem(id)\`; \`(scrollStateChange)\` and \`(anchorChange)\` report where the reader is.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// ——— The Figma component's sample: a team thread ———

const person = (initials: string, name: string) =>
  `<span dsAvatar dsMessageAvatar initials="${initials}" name="${name}" style="--avatar-fill: var(--ds-palette-orange-solid); --avatar-ink: var(--ds-primary-foreground);"></span>`;

const thread = `
  <div dsMessageScrollerItem><div dsMarker variant="separator">Today · 92% adopted, 4 screens left</div></div>
  <div dsMessageScrollerItem><div dsMessage sender="Tomás Herrera">${person('TH', 'Tomás Herrera')}<div dsBubble variant="muted">Settings is done. One catch: FieldGroup had a hard-coded 24px between fields, so it now reads space.6.</div></div></div>
  <div dsMessageScrollerItem><div dsMessage sender="Mira Okafor">${person('MO', 'Mira Okafor')}<div dsBubble variant="muted">The last four are in Reports. Who can take them before Friday's 4.2 release cut?</div></div></div>
  <div dsMessageScrollerItem scrollAnchor><div dsMessage align="end"><div dsBubble>Reports is mine. I'll post here once the PR is up.</div></div></div>
  <div dsMessageScrollerItem><div dsMessage sender="Mira Okafor">${person('MO', 'Mira Okafor')}<div dsBubble variant="muted">Yes. Confirmed. The curve points to a microorganism harvesting stellar energy and breeding near carbon dioxide. If &#64;rocky agrees, this is the clue we need.</div></div></div>`;

type PlaygroundArgs = { fade: boolean; scrollToEndButton: boolean; scrollToStartButton: boolean; defaultScrollPosition: MessageScrollerPosition };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { fade: true, scrollToEndButton: true, scrollToStartButton: false, defaultScrollPosition: 'start' },
  argTypes: {
    fade: { name: 'Fade', control: 'boolean' },
    scrollToEndButton: { name: 'Button end', control: 'boolean' },
    scrollToStartButton: { name: 'Button start', control: 'boolean' },
    defaultScrollPosition: { name: 'Opening position', control: 'inline-radio', options: ['start', 'end', 'last-anchor'] },
  },
  render: (args) => ({
    props: args,
    template: `<div style="width: min(448px, -32px + 100vw); background: var(--ds-card);">
      @for (position of [defaultScrollPosition]; track position) {
        <div dsMessageScroller aria-label="Design system thread" [fade]="fade" [scrollToEndButton]="scrollToEndButton" [scrollToStartButton]="scrollToStartButton" [defaultScrollPosition]="position" style="height: 440px;">${thread}</div>
      }
    </div>`,
  }),
};

// ——— The demos: a chat card with a scripted conversation ———

type Turn = { id: string; role: 'user' | 'assistant' | 'marker'; text: string; sender?: string };

const script: { user: string; reply: string }[] = [
  {
    user: "We're shipping offline mode for our notes app next week, and I'm worried about sync conflicts. What happens when two devices edit the same note while offline?",
    reply:
      "That's the classic sync conflict. Give every edit a timestamp and a device ID, then merge changes paragraph by paragraph when the devices reconnect — most edits touch different parts of a note, so they combine cleanly.\n\nWhen two devices change the same paragraph, keep both versions and show a small conflict badge on the note. Nothing is overwritten silently, and the writer decides which version wins.",
  },
  {
    user: 'How do we test that before launch?',
    reply:
      'Script it. Put two test devices in airplane mode, edit the same note on both, then reconnect them in different orders.\n\nCover three cases: different paragraphs, the same paragraph, and one device deleting the note while the other edits it. The last one is where most apps lose data.',
  },
  {
    user: 'And if a user ignores the conflict badge?',
    reply: 'Then both versions stay. The badge is quiet on purpose: it never blocks writing, and the older version moves to the note history after 30 days, so nothing piles up.',
  },
];

const history: Turn[] = script.flatMap(({ user, reply }, i) => [
  { id: `saved-user-${i}`, role: 'user' as const, text: user },
  { id: `saved-reply-${i}`, role: 'assistant' as const, text: reply },
]);

/** A conversation the demos add to: `send` posts the next scripted question and streams its reply word by word. */
class Chat {
  readonly list = signal<Turn[]>([]);
  private step = 0;
  private readonly prompt = signal(script[0].user);
  private timer: ReturnType<typeof setInterval> | undefined;
  private count = 0;

  constructor(private readonly initial: Turn[] = []) {
    this.list.set(initial);
  }

  nextPrompt = () => this.prompt();
  id = (role: string) => `${role}-${++this.count}`;

  private stream(reply: string, sender?: string) {
    const replyId = this.id('reply');
    const words = reply.split(/(?<= )/);
    let shown = 0;
    this.list.update((l) => [...l, { id: replyId, role: 'assistant', text: '', sender }]);
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      shown = Math.min(words.length, shown + 2);
      this.list.update((l) => l.map((t) => (t.id === replyId ? { ...t, text: words.slice(0, shown).join('') } : t)));
      if (shown >= words.length) clearInterval(this.timer);
    }, 50);
  }

  send = () => {
    const { user, reply } = script[this.step % script.length];
    this.step += 1;
    this.prompt.set(script[this.step % script.length].user);
    this.list.update((l) => [...l, { id: this.id('user'), role: 'user', text: user }]);
    setTimeout(() => this.stream(reply), 400);
  };

  reset = () => {
    clearInterval(this.timer);
    this.list.set(this.initial);
    this.step = 0;
    this.prompt.set(script[0].user);
  };
}

const paragraphs = (text: string) => text.split('\n\n');

/** The turns of `list` (an expression), anchoring those `anchor` (an expression of `turn`) picks. */
const turns = (list: string, anchor = "turn.role === 'user'") => `
  @for (turn of ${list}; track turn.id) {
    <div dsMessageScrollerItem [id]="turn.id" [scrollAnchor]="${anchor}">
      @if (turn.role === 'marker') {
        <div dsMarker variant="separator">{{ turn.text }}</div>
      } @else if (turn.role === 'user') {
        <div dsMessage align="end" [sender]="turn.sender"><div dsBubble variant="muted">{{ turn.text }}</div></div>
      } @else {
        <div dsMessage [sender]="turn.sender">@for (paragraph of paragraphs(turn.text); track $index) {<div dsBubble variant="ghost">{{ paragraph }}</div>}</div>
      }
    </div>
  }`;

const NOTE = 'margin: 0px; text-align: center; color: var(--ds-muted-foreground); font-family: var(--ds-font-sans); font-size: 12px; line-height: 16px;';
const HINT = 'color: var(--ds-muted-foreground); font-family: var(--ds-font-sans); font-size: 12px; line-height: 16px;';

/** The demos' card: header (title, description, an action), the scroller, a footer and a note under the card. */
const chatCard = ({ title, description, action = '', body, footer = '', note }: { title: string; description: string; action?: string; body: string; footer?: string; note: string }) => `
  <div style="display: grid; justify-items: center; gap: 12px; width: min(384px, -32px + 100vw);">
    <div dsCard style="width: 100%; box-sizing: border-box;">
      <div dsCardHeader title="${title}" description="${description}">${action}</div>
      <div dsCardContent>${body}</div>
      ${footer ? `<div dsCardFooter justify="between">${footer}</div>` : ''}
    </div>
    <p style="${NOTE}">${note}</p>
  </div>`;

const resetButton = (onClick = 'chat.reset()') => `<button dsButton dsCardAction variant="outline" size="sm" aria-label="Reset the conversation" (click)="${onClick}">${riRefreshLineIcon}</button>`;
const sendButton = `<button dsButton size="sm" aria-label="Send" (click)="chat.send()">${riArrowUpLineIcon}</button>`;

/** AI Chat Composer holding the next scripted prompt (read only); Enter or send posts it. Extra controls go in its badges slot. */
const composer = (badges = '') =>
  `<div dsAIChatComposer style="width: 100%;" [value]="chat.nextPrompt()" (submit)="chat.send()" [dictate]="false"><button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add an attachment">${riAddLineIcon}</button>${badges}</div>`;

const emptyState = (title: string, description: string) =>
  `<div dsEmpty title="${title}" description="${description}" style="height: 100%;">${riChatSmile2Line.replace('<svg ', '<svg dsEmptyIcon ')}</div>`;

const HEIGHT = 'height: 340px;';

/** An empty chat shows `empty` in one item the height of the scroller. */
const orEmpty = (empty: string, anchor?: string) => `@if (chat.list().length) {${turns('chat.list()', anchor)}} @else {<div dsMessageScrollerItem style="${HEIGHT}">${empty}</div>}`;

/** Figma demo "Message Scroller": a new chat; send posts a question that settles at the top and streams the reply. */
export const Demo: StoryObj = {
  render: () => ({
    props: { chat: new Chat(), paragraphs },
    template: chatCard({
      title: 'New Chat',
      description: 'How can I help you today?',
      action: resetButton(),
      note: 'Demo is read only. Press send to send messages.',
      footer: composer(),
      body: `<div dsMessageScroller aria-label="New chat" style="${HEIGHT}">${orEmpty(emptyState('Morning, Shiryoku!', 'What are we working on today? Press send to start a new conversation'))}</div>`,
    }),
  }),
};

/** Figma demo "Anchoring Turns": choose whether the user's or the assistant's turn settles near the top edge. */
export const AnchoringTurns: StoryObj = {
  render: () => ({
    props: { chat: new Chat(), paragraphs, role: signal('user') },
    template: chatCard({
      title: 'Anchoring Turns',
      description: 'Choose which role settles near the top edge.',
      action: resetButton(),
      note: 'Toggle the anchor role, then send messages to compare where turns settle.',
      footer: `<div dsToggleGroup type="single" aria-label="Anchor role" [allowEmpty]="false" [(value)]="role"><button dsToggle value="user">User</button><button dsToggle value="assistant">Assistant</button></div>${sendButton}`,
      body: `<div dsMessageScroller aria-label="Anchored conversation" style="${HEIGHT}">${orEmpty(emptyState('No anchored messages yet', 'Send the first message to see the selected role anchor.'), 'turn.role === role()')}</div>`,
    }),
  }),
};

const groupChat: Turn[] = [
  { id: 'g1', role: 'user', text: '@mary, the astrophage line keeps matching Venus energy output. Can you check my math?' },
  { id: 'g2', role: 'assistant', sender: 'Mary (Agent)', text: 'Yes. Confirmed. The curve points to a microorganism harvesting stellar energy and breeding near carbon dioxide. If @rocky agrees, this is the clue we need.' },
  { id: 'g3', role: 'user', text: 'ping @rocky' },
];

/** Figma demo "Group Chat": when someone joins, a Marker is added and anchored as the next turn. */
export const GroupChat: StoryObj = {
  render: () => {
    const chat = new Chat(groupChat);
    return {
      props: {
        chat,
        paragraphs,
        joined: () => chat.list().some((t) => t.role === 'marker'),
        addRocky: () => {
          chat.list.update((l) => [...l, { id: chat.id('marker'), role: 'marker', text: 'Rocky joined the chat' }]);
          setTimeout(
            () => chat.list.update((l) => [...l, { id: chat.id('rocky'), role: 'assistant', sender: 'Rocky', text: 'Amaze! Math is good. Astrophage eats light, makes more astrophage. Is bad for star. We fix together, question?' }]),
            600,
          );
        },
      },
      template: chatCard({
        title: 'Group Chat',
        description: 'A group chat with several participants and an assistant. The Marker is marked as a turn.',
        action: resetButton(),
        note: 'When a user joins, a marker is created. scrollAnchor on the marker marks it as the next turn.',
        footer: `<div style="display: grid; gap: 8px; width: 100%; text-align: center;">
          <button dsButton variant="secondary" [disabled]="joined()" (click)="addRocky()">Add Rocky</button>
          <span style="${HINT}">This will create a marker and make it the anchor</span>
        </div>`,
        body: `<div dsMessageScroller aria-label="Group chat" style="${HEIGHT}">${turns('chat.list()', "turn.role === 'marker'")}</div>`,
      }),
    };
  },
};

/** Figma demo "Keeping Context Visible": `anchorOffset` keeps part of the previous reply above a new turn. */
export const KeepingContextVisible: StoryObj = {
  render: () => ({
    props: { chat: new Chat(history.slice(0, 2)), paragraphs, peek: signal(64) },
    template: chatCard({
      title: 'Keeping Context Visible',
      description: 'New turns keep part of the previous reply in view.',
      action: resetButton(),
      note: 'Adjust the slider and send. Observe the previous message peek.',
      footer: composer(
        `<span dsComposerBadges style="color: var(--ds-muted-foreground); font-family: var(--ds-font-sans); font-size: 12px; min-width: 40px;">{{ peek() }}px</span><span dsComposerBadges style="width: 80px;"><ds-slider aria-label="Peek" [min]="0" [max]="128" [step]="8" [(value)]="peek" /></span>`,
      ),
      body: `<div dsMessageScroller aria-label="Conversation with context" [anchorOffset]="peek()" style="${HEIGHT}">${turns('chat.list()')}</div>`,
    }),
  }),
};

/** Figma demo "Following the Live Edge": replies stream in and auto-scroll follows them while the reader is at the end. */
export const FollowingTheLiveEdge: StoryObj = {
  render: () => ({
    props: { chat: new Chat(), paragraphs },
    template: chatCard({
      title: 'Streaming Messages',
      description: 'Auto-scroll follows the live edge of the conversation.',
      action: resetButton(),
      note: 'Streaming is simulated. autoScroll is enabled.',
      footer: composer(),
      body: `<div dsMessageScroller aria-label="Streaming conversation" style="${HEIGHT}">${orEmpty(emptyState('Ready to Stream', 'Press send to stream a scripted conversation.'), 'false')}</div>`,
    }),
  }),
};

/** Figma demo "Opening Saved Threads": `defaultScrollPosition` opens a saved transcript at the start, the end or the last anchored turn. */
export const OpeningSavedThreads: StoryObj = {
  render: () => ({
    props: { history, paragraphs, position: signal<MessageScrollerPosition>('last-anchor') },
    template: chatCard({
      title: 'Opening Position',
      description: 'Choose where a saved transcript opens.',
      note: 'Toggle the defaultScrollPosition to see where the transcript starts when you open the thread.',
      footer: `<div dsToggleGroup type="single" variant="outline" aria-label="Opening position" [allowEmpty]="false" [(value)]="position" style="width: 100%;"><button dsToggle value="start">start</button><button dsToggle value="end">end</button><button dsToggle value="last-anchor">last-anchor</button></div>`,
      body: `@for (open of [position()]; track open) {<div dsMessageScroller aria-label="Saved thread" [defaultScrollPosition]="open" style="${HEIGHT}">${turns('history')}</div>}`,
    }),
  }),
};

const earlier: Turn[] = [
  { id: 'e1', role: 'user', text: 'Checkout errors went up after this morning’s deploy. What changed?' },
  { id: 'e2', role: 'assistant', text: 'Only the export queue worker changed. The deploy moved large CSV jobs onto the shared retry policy, which made each failed attempt hold a worker slot longer than before.\n\nThe app deploy did not include checkout, pricing, or billing API changes.' },
];
const latest: Turn[] = [
  { id: 'l1', role: 'user', text: 'Do we need to roll back?' },
  { id: 'l2', role: 'assistant', text: 'Not yet. Queue depth is recovering after we reduced retry concurrency, and the oldest pending job is now under five minutes old.\n\nKeep rollback ready if the queue starts climbing again, but the current trend points toward recovery.' },
  { id: 'l3', role: 'user', text: 'Okay. Post an update in the incident channel.' },
  { id: 'l4', role: 'assistant', text: 'Posted: queue recovering, no rollback for now, next check in 30 minutes.' },
  { id: 'l5', role: 'user', text: 'What should the follow-up ticket say?' },
  { id: 'l6', role: 'assistant', text: 'Give large CSV exports their own retry policy with a lower concurrency cap, and add a queue-depth alert at 500 pending jobs so the next spike pages someone before customers notice.' },
];

/** Figma demo "Loading Earlier Messages": messages added above keep the reader's place. */
export const LoadingEarlierMessages: StoryObj = {
  render: () => {
    const list = signal(latest);
    return {
      props: { list, paragraphs, loaded: () => list().length > latest.length, load: () => list.set([...earlier, ...latest]), reset: () => list.set(latest) },
      template: chatCard({
        title: 'Load History',
        description: 'Prepended messages keep your place.',
        action: resetButton('reset()'),
        note: 'Click Load History to load the entire conversation.',
        footer: `<div style="display: grid; gap: 8px; width: 100%; text-align: center;">
          <button dsButton variant="secondary" [disabled]="loaded()" (click)="load()">Load History</button>
          <span style="${HINT}">Restore earlier messages while keeping your place.</span>
        </div>`,
        body: `<div dsMessageScroller aria-label="Incident thread" defaultScrollPosition="start" style="${HEIGHT}">${turns('list()')}</div>`,
      }),
    };
  },
};

/** Figma demo "Animating New Messages": choose how new turns come in. */
export const AnimatingNewMessages: StoryObj = {
  render: () => ({
    props: {
      chat: new Chat(),
      paragraphs,
      animation: signal<MessageScrollerAnimation>('slide'),
      options: ['none', 'fade', 'slide', 'scale'].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) })),
    },
    template: chatCard({
      title: 'Animation',
      description: 'Choose how user messages are animated when they are added to the conversation.',
      action: resetButton(),
      note: 'Select an animation then click send to see it in action.',
      footer: `<ds-select aria-label="Animation" size="sm" [options]="options" [(value)]="animation" />${sendButton}`,
      body: `<div dsMessageScroller aria-label="Animated conversation" [animation]="animation()" style="${HEIGHT}">${orEmpty(emptyState('No Messages Yet', 'Click the button below to send the first message.'))}</div>`,
    }),
  }),
};

/** Figma demo "Jumping to Messages": the exported scroller is driven from outside. */
export const JumpingToMessages: StoryObj = {
  render: () => ({
    props: { history, paragraphs, questions: script.map((_, i) => i) },
    template: chatCard({
      title: 'Commands',
      description: 'Drive the transcript from outside.',
      action: `<div dsDropdownMenu dsCardAction align="end" aria-label="Jump to">
        <button dsButton dsDropdownMenuTrigger variant="secondary" size="sm">Jump to…</button>
        <div dsDropdownMenuItem (click)="scroller.scrollToStart()">First message</div>
        @for (i of questions; track i) {<div dsDropdownMenuItem (click)="scroller.scrollToItem('saved-user-' + i)">{{ 'Question ' + (i + 1) }}</div>}
        <div dsDropdownMenuItem (click)="scroller.scrollToEnd()">Latest message</div>
      </div>`,
      note: 'Use the controls to jump to any message in the conversation.',
      body: `<div dsMessageScroller #scroller="dsMessageScroller" aria-label="Conversation" style="${HEIGHT}">${turns('history')}</div>`,
    }),
  }),
};

/** Figma demo "Tracking the Reader's Position": `(anchorChange)` drives an outline of the anchored turns. */
export const TrackingTheReadersPosition: StoryObj = {
  render: () => ({
    props: { history, paragraphs, current: signal<string | null>(null), questions: history.filter((t) => t.role === 'user') },
    template: `<div style="display: flex; align-items: center; gap: 16px;">
      ${chatCard({
        title: 'Transcript Outline',
        description: 'Track the current anchored turn.',
        note: 'Open the outline to jump between anchored turns as you read.',
        body: `<div dsMessageScroller #scroller="dsMessageScroller" (anchorChange)="current.set($event)" aria-label="Incident handoff" defaultScrollPosition="start" style="${HEIGHT}">${turns('history')}</div>`,
      })}
      <nav aria-label="Outline" style="display: grid; gap: 2px;">
        @for (q of questions; track q.id; let i = $index) {
          <button type="button" [attr.aria-label]="'Question ' + (i + 1) + ': ' + q.text" [attr.aria-current]="current() === q.id ? 'true' : null" (click)="scroller.scrollToItem(q.id)" style="width: 20px; height: 8px; padding: 0px; border: 0px; background: none; cursor: pointer; display: grid; align-items: center;">
            <span [attr.style]="current() === q.id ? 'display: block; height: 2px; background: var(--ds-foreground); border-radius: 1px;' : 'display: block; height: 1px; background: var(--ds-muted-foreground); border-radius: 1px;'"></span>
          </button>
        }
      </nav>
    </div>`,
  }),
};

const statusText = ({ atStart, atEnd }: MessageScrollerState) =>
  atStart && atEnd ? 'Everything is in view.' : atStart ? 'You are at the top. You can only scroll down.' : atEnd ? 'You are at the latest message. You can only scroll up.' : 'You can scroll up and down.';

/** Figma demo "Reading Scroll State": `(scrollStateChange)` reports where the reader can scroll to. */
export const ReadingScrollState: StoryObj = {
  render: () => ({
    props: { history, paragraphs, state: signal<MessageScrollerState>({ atStart: true, atEnd: false }), statusText },
    template: chatCard({
      title: 'Scroll Status',
      description: 'Where the reader can scroll to from the current position.',
      note: 'Scroll the transcript to see the footer update.',
      footer: `<p role="status" style="margin: 0px; width: 100%; text-align: center; color: var(--ds-muted-foreground); font-family: var(--ds-font-sans); font-size: 13px; line-height: 20px;">{{ statusText(state()) }}</p>`,
      body: `<div dsMessageScroller aria-label="Training plan" defaultScrollPosition="start" scrollToStartButton (scrollStateChange)="state.set($event)" style="${HEIGHT}">${turns('history')}</div>`,
    }),
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-card); padding: 24px;">
          <div dsMessageScroller [aria-label]="'Thread, ' + scheme" defaultScrollPosition="start" scrollToStartButton style="height: 360px;">${thread}</div>
        </div>
      }
    </div>`,
  }),
};
