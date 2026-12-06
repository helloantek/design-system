import type { Meta, StoryObj } from '@storybook/react-vite';
import { RiAddLine, RiArrowDownSLine } from '@remixicon/react';
import { streamTarget } from '@helloantek/ds-core';
import { useState, type ReactNode } from 'react';
import { AIChatComposer } from '../AIChatComposer';
import { Button } from '../Button';
import { CollaborationStream, type StreamItem, type StreamMessage } from './CollaborationStream';
import { AGENTS, CONVERSATION, DETAILS, LIVE, QUESTION } from './CollaborationStream.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6362-4986';

const meta = {
  title: 'Patterns/Collaboration Stream',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Collaboration Stream** ([open in Figma](${FIGMA_URL})): what agents actually say to each other. A quiet chat of \`items\` where every message shows who it is \`from\` and who it is \`to\` (an agent, \`you\` or \`everyone\`); \`handoff\`s and questions for you (\`question\`) are tagged, \`files\` are chips that open a preview (\`onOpenFile\`), and Details shows what a message cost (\`details\`). A question offers its answers (\`onAnswer\`) and Reply, which answers it in the composer (\`answering\`). Filter by agent at the top (\`filter\`); under the \`composer\` the stream says who it writes to.

**When to use:** several agents work together and people want to see and steer what they tell each other.
**When not to use:** one assistant answering you (use Message and AI Chat Composer).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (stream: ReactNode) => <div style={{ width: 600 }}>{stream}</div>;
const plus = <Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label="Add files or tools" />;
const model = (
  <Button variant="ghost" size="sm" trailingIcon={<RiArrowDownSLine />}>
    Opus 5.5 High
  </Button>
);
const PLACEHOLDER = 'Message the agents, @ to name one';
const composer = (value?: string, label?: string) => <AIChatComposer layout="row" placeholder={PLACEHOLDER} defaultValue={value} inputLabel={label} leading={plus} model={model} />;

function Live() {
  const [items, setItems] = useState<StreamItem[]>(CONVERSATION);
  const [filter, setFilter] = useState('everyone');
  const [answering, setAnswering] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const asker = (id: string | null) => items.find((x): x is StreamMessage => x.id === id && !('kind' in x))?.from;
  const send = (text: string, to = streamTarget(filter, asker(answering))) => {
    setItems((all) => [...all, { id: `sent-${all.length}`, from: 'you', to, time: '14:13', text }]);
    setDraft('');
    setAnswering(null);
  };

  return (
    <CollaborationStream
      agents={AGENTS}
      items={items}
      live
      filter={filter}
      onFilterChange={setFilter}
      answering={answering}
      onAnsweringChange={setAnswering}
      onAnswer={(message, answer) => send(answer, asker(message))}
      composer={<AIChatComposer layout="row" placeholder={PLACEHOLDER} value={draft} onValueChange={setDraft} onSubmit={(text) => send(text)} leading={plus} model={model} />}
    />
  );
}

/** Filter by agent, open a message's details, answer the question or Reply and write in the composer. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Live. */
export const LiveConversation: StoryObj = {
  render: () => box(<CollaborationStream agents={AGENTS} items={LIVE} live composer={composer()} />),
};

/** Figma's A question for you: Reply answers it in the composer. */
export const AQuestionForYou: StoryObj = {
  render: () => box(<CollaborationStream agents={AGENTS} items={QUESTION} live defaultAnswering="which-price" composer={composer('Ship $12, keep $15 for annual billing.')} />),
};

/** Figma's Filtered to Writer: what Writer sent or got; the composer writes to Writer. */
export const FilteredToWriter: StoryObj = {
  render: () => box(<CollaborationStream agents={AGENTS} items={CONVERSATION} live defaultFilter="writer" composer={composer('@Writer')} />),
};

/** Figma's Message details open: the model, tokens, cost, tools and time of Researcher's message. */
export const MessageDetailsOpen: StoryObj = {
  render: () => box(<CollaborationStream agents={AGENTS} items={DETAILS} live defaultOpenDetails={['prices']} composer={composer()} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 600px)', gap: 32, alignItems: 'start' }}>
          <CollaborationStream agents={AGENTS} items={LIVE} live labels={{ title: `Agent conversation (${scheme})` }} composer={composer(undefined, `Message (${scheme})`)} />
          <CollaborationStream
            agents={AGENTS}
            items={QUESTION}
            live
            defaultAnswering="which-price"
            defaultOpenDetails={['cut']}
            labels={{ title: `Agent conversation (${scheme}, question)` }}
            composer={composer('Ship $12, keep $15 for annual billing.', `Message (${scheme}, question)`)}
          />
        </div>
      ))}
    </div>
  ),
};
