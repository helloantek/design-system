import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { DecisionTree } from './DecisionTree';
import { DRAFT, OPTIONS, QUESTION } from './DecisionTree.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6399-6355';

const meta = {
  title: 'Patterns/Decision Tree',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Decision Tree** ([open in Figma](${FIGMA_URL})): an agent asking a person to decide. The \`question\` sits on the left with the agent, its risk and the context; the \`options\` branch out from it, each with a follow-up question (\`then\`) and the \`outcomes\` it leads to. The agent's pick (\`pick\`) is lit violet until the person chooses (\`choice\`, \`onChoiceChange\`); then the chosen way is lit blue and everything else fades. A risky outcome (\`risk\`) is amber and asks someone to sign it off (\`escalate\`, \`onEscalate\`); "Other…" lets the person write their own answer (\`onSend\`), which goes back to the agent as a new branch. \`waiting\`, \`index\` / \`count\` and \`onNext\` move through the decisions waiting.

**When to use:** an agent reaches a decision it should not take alone, and the options lead to different follow-ups.
**When not to use:** the answer is yes or no (use Decision Card or Permission Request), or the options have no outcomes worth showing.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

function Live() {
  const [sent, setSent] = useState(0);
  return <DecisionTree key={sent} question={QUESTION} options={OPTIONS} waiting={2} index={1} count={2} onNext={() => setSent((n) => n + 1)} onSend={() => setSent((n) => n + 1)} />;
}

/** Pick a branch or an outcome, go with the agent's pick, or write your own. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Waiting for you. */
export const WaitingForYou: StoryObj = {
  render: () => box(<DecisionTree question={QUESTION} options={OPTIONS} waiting={2} index={1} count={2} onNext={() => {}} />),
};

/** Figma's Path chosen. */
export const PathChosen: StoryObj = {
  render: () => box(<DecisionTree question={QUESTION} options={OPTIONS} waiting={1} index={1} count={2} onNext={() => {}} defaultChoice={{ option: 'offer', outcome: 'two-years' }} />),
};

/** Figma's Writing your own. */
export const WritingYourOwn: StoryObj = {
  render: () => box(<DecisionTree question={QUESTION} options={OPTIONS} waiting={2} index={1} count={2} onNext={() => {}} defaultChoice={{ option: 'other' }} defaultDraft={DRAFT} />),
};

/** Figma's Risky outcome picked. */
export const RiskyOutcomePicked: StoryObj = {
  render: () => box(<DecisionTree question={QUESTION} options={OPTIONS} waiting={2} index={1} count={2} onNext={() => {}} defaultChoice={{ option: 'accept', outcome: 'sign-off' }} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <DecisionTree question={{ ...QUESTION, ask: `${QUESTION.ask} (${scheme})` }} options={OPTIONS} waiting={2} index={1} count={2} />
          <DecisionTree question={{ ...QUESTION, ask: `${QUESTION.ask} (${scheme}, chosen)` }} options={OPTIONS} waiting={1} index={1} count={2} defaultChoice={{ option: 'offer', outcome: 'two-years' }} />
        </div>
      ))}
    </div>
  ),
};
