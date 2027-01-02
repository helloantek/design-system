import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsConversationList, DsConversationListIcon, type ConversationListChat } from './conversation-list';
import { riClaudeFill, riGeminiFill, riOpenaiFill } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8469-19213';

const meta = {
  title: 'Patterns/Conversation List',
  decorators: [moduleMetadata({ imports: [DsConversationList, DsConversationListIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Conversation List** ([open in Figma](${FIGMA_URL})) for Angular: \`<nav dsConversationList>\` with the same markup and \`ds-conversation-list\` classes as the React ConversationList. Pinned chats, then chats by day (\`group\`); the open chat (\`activeId\`) is raised. On hover a row offers Pin, Rename and Delete (\`(pinChange)\`, \`(rename)\`, \`(delete)\` after 5 s of Undo); a chat that is \`naming\` shows a spinner; the search (\`[(query)]\`) filters and marks the match. Logos are \`<ng-template dsConversationListIcon="…">\`, named by each chat's \`icon\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's ConversationList.fixtures has it.
const CHATS: ConversationListChat[] = [
  { id: 'budget', title: 'Q1 budget plan', model: 'Opus 5.5', icon: 'claude', pinned: true, group: 'Today' },
  { id: 'release', title: 'Release notes for v2.81', model: 'Sonnet 5.6', icon: 'claude', group: 'Today' },
  { id: 'onboarding', title: 'Onboarding email draft', model: 'GPT-5', icon: 'openai', group: 'Today' },
  { id: 'churn', title: 'SQL for the churn report', model: 'Gemini 3', icon: 'gemini', group: 'Today' },
  { id: 'lisbon', title: 'Trip to Lisbon in May', model: 'Haiku 5.5', icon: 'claude', group: 'Yesterday' },
  { id: 'flaky', title: 'Fix the flaky login test', model: 'Opus 5.5', icon: 'claude', group: 'Yesterday' },
  { id: 'pricing', title: 'Pricing page copy', model: 'GPT-5', icon: 'openai', group: 'Previous 7 days' },
  { id: 'review', title: 'Budget review notes', model: 'Gemini 3', icon: 'gemini', group: 'Previous 7 days' },
];
const NAMING: ConversationListChat = { id: 'new', title: '', icon: 'claude', group: 'Today', naming: true };

const ICONS = `<ng-template dsConversationListIcon="claude">${riClaudeFill}</ng-template><ng-template dsConversationListIcon="openai">${riOpenaiFill}</ng-template><ng-template dsConversationListIcon="gemini">${riGeminiFill}</ng-template>`;
const list = (attrs: string) => `<nav dsConversationList ${attrs}>${ICONS}</nav>`;
const box = (node: string) => `<div style="width: 300px;">${node}</div>`;

type Moment = 'rest' | 'hover' | 'rename' | 'deleted' | 'naming' | 'search' | 'empty';
const chats = (moment: Moment) => {
  const attrs = [`[chats]="${moment === 'naming' ? 'withNaming' : 'chats'}"`, 'activeId="release"'];
  if (moment === 'hover') attrs.push('hover="onboarding"');
  if (moment === 'rename') attrs.push('renaming="release"');
  if (moment === 'deleted') attrs.push('deleting="churn"', '[remaining]="4"');
  if (moment === 'search') attrs.push('query="budget"');
  if (moment === 'empty') attrs.push('query="invoice"');
  return list(attrs.join(' '));
};
const still = (moment: Moment): StoryObj => ({ render: () => ({ props: { chats: CHATS, withNaming: [CHATS[0], NAMING, ...CHATS.slice(1)] }, template: box(chats(moment)) }) });

/** The history live: open, pin, rename, delete (Undo for 5 s), New chat names itself, and the search. */
export const Playground: StoryObj = {
  render: () => {
    const items = signal(CHATS);
    const active = signal<string | null>('release');
    const newChat = () => {
      const id = `chat-${Date.now().toString(36)}`;
      const title = 'Standup agenda for Monday';
      items.update((c) => [{ id, title: '', model: 'Sonnet 5.6', icon: 'claude', group: 'Today', naming: true }, ...c]);
      active.set(id);
      setTimeout(() => {
        for (let i = 1; i <= title.length; i++) setTimeout(() => items.update((c) => c.map((chat) => (chat.id === id ? { ...chat, naming: false, title: title.slice(0, i) } : chat))), i * 40);
      }, 1200);
    };
    return {
      props: {
        items,
        active,
        newChat,
        pin: (e: { id: string; pinned: boolean }) => items.update((c) => c.map((chat) => (chat.id === e.id ? { ...chat, pinned: e.pinned } : chat))),
        rename: (e: { id: string; title: string }) => items.update((c) => c.map((chat) => (chat.id === e.id ? { ...chat, title: e.title } : chat))),
        remove: (id: string) => items.update((c) => c.filter((chat) => chat.id !== id)),
      },
      template: box(list('[chats]="items()" [activeId]="active()" (select)="active.set($event)" (newChat)="newChat()" (pinChange)="pin($event)" (rename)="rename($event)" (delete)="remove($event)"')),
    };
  },
};

/** Figma's At rest: the open chat raised. */
export const AtRest = still('rest');
/** Figma's Hover: Pin, Rename and Delete in the model's place. */
export const Hover = still('hover');
/** Figma's Rename: the row is a field. */
export const Rename = still('rename');
/** Figma's Deleted: Undo for a few seconds. */
export const Deleted = still('deleted');
/** Figma's New chat: a spinner until it is named. */
export const NewChat = still('naming');
/** Figma's Search: matching chats, the match in bold. */
export const Search = still('search');
/** Figma's No match: Clear search. */
export const NoMatch = still('empty');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 300px); gap: 40px; align-items: start;">
        ${chats('hover')}
        ${chats('deleted')}
      </div>`;
    return { props: { chats: CHATS }, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
