import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { JudgeBracket, type JudgeMatch } from './JudgeBracket';
import { ANSWERS, FINAL_ANSWERS, JUDGE, JUDGING, TASK, TOO_CLOSE, WINNER } from './JudgeBracket.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6395-6030';

const meta = {
  title: 'Patterns/Judge Bracket',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Judge Bracket** ([open in Figma](${FIGMA_URL})): a judge model (\`judge\`) picking the best of several \`answers\` in knock-out \`matches\`, listed round by round. The winner of each match runs on along a solid elbow and the loser greys out; a match being judged leaves its next slot empty, and a match the judge can't call (\`status: 'tie'\`) turns amber and waits for a person to pick (\`onPick\`). Click any answer to open its match below the bracket (\`open\`, \`onOpenChange\`): both answers, the judge's scores and \`why\`. Once the final is done, the winner's way turns green and the result offers to use it (\`onUse\`).

**When to use:** several agents or models answered the same task and a judge model ranks them pairwise.
**When not to use:** the answers get one score each (use a ranked list), or there are only two (compare them side by side).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

function Live() {
  const [matches, setMatches] = useState<JudgeMatch[]>(TOO_CLOSE);
  return (
    <JudgeBracket
      task={TASK}
      judge={JUDGE}
      answers={FINAL_ANSWERS}
      matches={matches}
      onPick={(index, answer) => setMatches((now) => now.map((m, i) => (i === index ? { ...m, status: 'done', winner: answer } : m)))}
    />
  );
}

/** The final is too close to call: pick one, then click any answer to open its match. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Judging. */
export const Judging: StoryObj = {
  render: () => box(<JudgeBracket task={TASK} judge={JUDGE} answers={ANSWERS} matches={JUDGING} />),
};

/** Figma's Match opened: the first quarterfinal. */
export const MatchOpened: StoryObj = {
  render: () => box(<JudgeBracket task={TASK} judge={JUDGE} answers={ANSWERS} matches={JUDGING} defaultOpen={0} />),
};

/** Figma's Winner. */
export const Winner: StoryObj = {
  render: () => box(<JudgeBracket task={TASK} judge={JUDGE} answers={ANSWERS} matches={WINNER} />),
};

/** Figma's Too close to call. */
export const TooCloseToCall: StoryObj = {
  render: () => box(<JudgeBracket task={TASK} judge={JUDGE} answers={FINAL_ANSWERS} matches={TOO_CLOSE} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <JudgeBracket task={`${TASK} (${scheme})`} judge={JUDGE} answers={ANSWERS} matches={WINNER} />
          <JudgeBracket task={`${TASK} (${scheme}, too close)`} judge={JUDGE} answers={FINAL_ANSWERS} matches={TOO_CLOSE} />
        </div>
      ))}
    </div>
  ),
};
