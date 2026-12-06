import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AgentFindings } from './AgentFindings';
import { CHECKING, CLEAN, DONE, DONE_FEED, FEED, OPENED, OPENED_FEED } from './AgentFindings.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6368-5354';

const meta = {
  title: 'Patterns/Agent Findings',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Findings** ([open in Figma](${FIGMA_URL})): a swarm of agents checking something at once. One calm row per agent (\`agents\`) with what it checks now, its progress (\`checked\` of \`checks\`) and how many critical issues and warnings it found; the header adds them up. Below, the \`findings\` arrive in a short feed, newest on top, each with its severity, the agent, the place and when; once every agent is done the feed lists all of them, most severe first. A finding opens to its detail (\`openFinding\`) with Open in editor (\`onOpen\`) and Dismiss (\`onDismiss\`).

**When to use:** a swarm of agents checks one thing from many angles (security, tests, accessibility) and reports issues by severity.
**When not to use:** one agent does one check (show its result in Agent Monitor), or the findings are not graded by severity.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 600 }}>{node}</div>;

function Live() {
  const [findings, setFindings] = useState(FEED);
  return <AgentFindings agents={CHECKING} findings={findings} onDismiss={(id) => setFindings((all) => all.filter((f) => f.id !== id))} />;
}

/** Open a finding, then Dismiss it. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Checking: halfway, four findings so far. */
export const Checking: StoryObj = {
  render: () => box(<AgentFindings agents={CHECKING} findings={FEED} />),
};

/** Figma's Finding opened: what Prover found, Open in editor and Dismiss. */
export const FindingOpened: StoryObj = {
  render: () => box(<AgentFindings agents={OPENED} findings={OPENED_FEED} defaultOpenFinding="supply" />),
};

/** Figma's Done with findings: every finding, most severe first. */
export const DoneWithFindings: StoryObj = {
  render: () => box(<AgentFindings agents={DONE} findings={DONE_FEED} />),
};

/** Figma's Clean: all checks passed. */
export const Clean: StoryObj = {
  render: () => box(<AgentFindings agents={CLEAN} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 600px)', gap: 40, alignItems: 'start' }}>
          <AgentFindings agents={OPENED} findings={OPENED_FEED} defaultOpenFinding="supply" labels={{ title: `Verification (${scheme})`, agents: `Agents (${scheme})` }} />
          <AgentFindings agents={CLEAN} labels={{ title: `Verification (${scheme}, clean)`, agents: `Agents (${scheme}, clean)` }} />
        </div>
      ))}
    </div>
  ),
};
