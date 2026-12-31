import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveDeepResearch, LiveWebSearch, Research, Search } from './ResearchProgress.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8376-18600';

const meta = {
  title: 'Patterns/Research Progress',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Research Progress** ([open in Figma](${FIGMA_URL})): an assistant looking things up, as a quick web search or a deep research run.

**WebSearch** shows where a search got (\`state\`): \`searching\` lists the \`queries\` as they are sent (the newest on a blue tint) over placeholders; \`reading\` reads the \`pages\` one at a time (\`done\`, \`reading\`, \`queued\`) with a meter and a count; \`done\` folds to one line (Read 6 pages from 3 searches, \`elapsed\`) above the answer. The header opens and folds it (\`open\`, \`defaultOpen\`, \`onOpenChange\`).

**DeepResearch** shows a longer run (\`status\` running, stopped or done) for one \`question\`: its \`phase\` on a Stepper bar (Search, Read, Write), its \`plan\` with the \`step\` it works on (the plan folds: \`planOpen\`), the \`sources\` it found with a \`summary\` and the \`elapsed\` time, Stop (\`onStop\`) and Resume (\`onResume\`: it keeps its place, the \`footer\` says where it stopped), and once done the \`report\`'s sections with the sources each cites and Open report (\`onOpenReport\`). \`researchPagesProgress\`, \`researchStepStates\` and \`formatElapsed\` (ds-core) work out the counts.

**When to use:** showing what an assistant searched and read before it answers (web search), or a research run that takes minutes and ends in a report (deep research).
**When not to use:** a single tool call (use a tool call row in the chat), or background work with no sources (use Agent Dock).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (width: number, node: ReactNode) => <div style={{ width }}>{node}</div>;

/** The web search live: queries go out, pages are read one at a time, then it folds above the answer. */
export const WebSearchPlayground: StoryObj = {
  name: 'Web search · Playground',
  render: () => box(480, <LiveWebSearch />),
};

/** Figma's Web search · Searching: queries appear as they are sent. */
export const WebSearchSearching: StoryObj = {
  name: 'Web search · Searching',
  render: () => box(480, <Search moment="searching" />),
};

/** Figma's Web search · Reading: one page at a time, with a meter. */
export const WebSearchReading: StoryObj = {
  name: 'Web search · Reading',
  render: () => box(480, <Search moment="reading" />),
};

/** Figma's Web search · Done: folds to one line above the answer; the header opens it. */
export const WebSearchDone: StoryObj = {
  name: 'Web search · Done',
  render: () => box(480, <Search moment="done" />),
};

/** Deep research live: through the plan, counting sources and time; Stop keeps its place, Resume goes on. */
export const DeepResearchPlayground: StoryObj = {
  name: 'Deep research · Playground',
  render: () => box(560, <LiveDeepResearch />),
};

/** Figma's Deep research · Running: plan, phase, sources, Stop. */
export const DeepResearchRunning: StoryObj = {
  name: 'Deep research · Running',
  render: () => box(560, <Research moment="running" />),
};

/** Figma's Deep research · Stopped: keeps its place, Resume. */
export const DeepResearchStopped: StoryObj = {
  name: 'Deep research · Stopped',
  render: () => box(560, <Research moment="stopped" />),
};

/** Figma's Deep research · Done: the report's sections with cited sources. */
export const DeepResearchDone: StoryObj = {
  name: 'Deep research · Done',
  render: () => box(560, <Research moment="done" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '480px 560px', gap: 40, alignItems: 'start' }}>
          <Search moment="reading" />
          <Research moment="running" />
        </div>
      ))}
    </div>
  ),
};
