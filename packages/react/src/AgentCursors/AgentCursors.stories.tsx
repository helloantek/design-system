import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AgentCursors, type DocBlock, type DocComment, type DocRun } from './AgentCursors';
import { ACCEPTED, AGENTS, AT_WORK, COMMENTS, CURSORS, PATH, SUGGESTED } from './AgentCursors.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6365-5231';

const meta = {
  title: 'Patterns/Agent Cursors',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Cursors** ([open in Figma](${FIGMA_URL})): agents work in a document like multiplayer teammates. Each has a live pointer with its name (\`cursors\`, in px on the page, in the agent's \`color\`). Edits arrive as suggestions in the \`blocks\` (struck words in red, new words in green), typed letter by letter (\`typing\`); a suggestion opens a card with why, what it cost, Accept and Reject (\`openSuggestion\`, \`onAccept\`, \`onReject\`). An agent resizes an image in place (\`resizing\`) or fixes code, and leaves \`comments\` beside the page (\`onAnswer\`, \`onReply\`). The bar says who is in the document, what waits for you and what it cost (\`cost\`), with Accept all (\`onAcceptAll\`); when the agents are \`done\` it says so.

**When to use:** agents edit a document people also work in, and people review each change where it is.
**When not to use:** one AI edit to a piece of prose (use Inline Diff); a change to review as a whole (use Diff).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (doc: ReactNode) => <div style={{ width: 600, paddingRight: 60 }}>{doc}</div>;

/** Accepting keeps a suggestion's new words, rejecting its old ones. */
const settle = (blocks: DocBlock[], id: string | null, accept: boolean): DocBlock[] => {
  const runs = (text: DocRun[]): DocRun[] =>
    text.map((run) => (typeof run === 'string' || (id !== null && run.id !== id) ? run : ((accept ? run.add : run.remove) ?? '')));
  return blocks.map((b) => (b.kind === 'code' ? { ...b, lines: b.lines.map(runs) } : b.kind === 'image' ? { ...b, text: b.text && runs(b.text) } : { ...b, text: runs(b.text) }));
};

function Live() {
  const [blocks, setBlocks] = useState<DocBlock[]>(SUGGESTED);
  const [comments, setComments] = useState<DocComment[]>(COMMENTS);
  return (
    <AgentCursors
      path={PATH}
      agents={AGENTS}
      blocks={blocks}
      comments={comments}
      cost="$1.00"
      onAccept={(id) => setBlocks((all) => settle(all, id, true))}
      onReject={(id) => setBlocks((all) => settle(all, id, false))}
      onAcceptAll={() => setBlocks((all) => settle(all, null, true))}
      onAnswer={() => setComments([])}
      onReply={() => setComments([])}
    />
  );
}

/** Open a suggestion, Accept or Reject it, or Accept all; answer Coder's comment. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Agents at work. */
export const AgentsAtWork: StoryObj = {
  render: () => box(<AgentCursors path={PATH} agents={AGENTS} blocks={AT_WORK} cursors={CURSORS} cost="$1.00" />),
};

/** Figma's Suggestion opened: why Writer chose “plan”, what it cost, Accept or Reject. */
export const SuggestionOpened: StoryObj = {
  render: () => box(<AgentCursors path={PATH} agents={AGENTS} blocks={SUGGESTED} cost="$1.00" defaultOpenSuggestion="plan" />),
};

/** Figma's Comment beside the page: Coder asks about the date, and the code is outlined until you answer. */
export const CommentBesideThePage: StoryObj = {
  render: () => box(<AgentCursors path={PATH} agents={AGENTS} blocks={ACCEPTED} comments={COMMENTS} cost="$0.40" />),
};

/** Figma's All accepted: the agents left. */
export const AllAccepted: StoryObj = {
  render: () => box(<AgentCursors path={PATH} agents={AGENTS} blocks={ACCEPTED} done />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 600px)', gap: 96, alignItems: 'start' }}>
          <AgentCursors path={PATH} agents={AGENTS} blocks={AT_WORK} cursors={CURSORS} cost="$1.00" labels={{ title: `Shared document (${scheme})`, path: `Document (${scheme})` }} />
          <AgentCursors path={PATH} agents={AGENTS} blocks={SUGGESTED} comments={COMMENTS} cost="$1.00" defaultOpenSuggestion="plan" labels={{ title: `Shared document (${scheme}, open)`, path: `Document (${scheme}, open)` }} />
        </div>
      ))}
    </div>
  ),
};
