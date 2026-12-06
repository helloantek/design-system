import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { SmartRecommendation } from './SmartRecommendation';
import { PLANS } from './SmartRecommendation.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6157-3968';

const meta = {
  title: 'Patterns/Smart Recommendation',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Smart Recommendation** ([open in Figma](${FIGMA_URL})): a suggestion card with a confidence signal, alternatives to switch to and Accept with Undo. Each of the \`options\` has a \`reason\` that names it (its \`label\` stands out) and a \`signal\` (strong, fair or weak), written out in words next to its bars. **Alternatives** opens a menu of radio items, each with its own signal, the \`recommended\` one with a badge; picking one (\`onValueChange\`) brings its reason, signal and Accept. **Accept** (\`onAccept\`) turns into a confirmation with **Undo** (\`onUndo\`). The heading folds the card (\`open\`).

**When to use:** recommending one option with how sure the system is, why, and alternatives to switch to with undo.
**When not to use:** there is no real choice to make, or the confidence cannot be stated honestly. For an agent's blocking question, use Decision Card.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const WIDTH: CSSProperties = { width: 'min(440px, calc(100vw - 32px))' };

/** Room for the Alternatives menu under the card. */
const Room = ({ children }: { children: ReactNode }) => <div style={{ minHeight: 260 }}>{children}</div>;

/** Pick an alternative, accept it, undo, fold the card. */
export const Playground: StoryObj = {
  render: () => (
    <Room>
      <SmartRecommendation style={WIDTH} options={PLANS} />
    </Room>
  ),
};

/** Figma's Alternatives frame: the menu open. */
export const Alternatives: StoryObj = {
  render: () => (
    <Room>
      <SmartRecommendation style={WIDTH} options={PLANS} defaultMenuOpen />
    </Room>
  ),
};

/** Figma's Alternative picked frame: the reason, signal and Accept follow it. */
export const AlternativePicked: StoryObj = {
  name: 'Alternative picked',
  render: () => <SmartRecommendation style={WIDTH} options={PLANS} defaultValue="team-yearly" />,
};

/** Figma's Accepted frame: a confirmation in place of the buttons, with Undo. */
export const Accepted: StoryObj = {
  render: () => <SmartRecommendation style={WIDTH} options={PLANS} defaultAccepted />,
};

/** Figma's Folded frame: the heading alone; it opens again on click. */
export const Folded: StoryObj = {
  render: () => <SmartRecommendation style={WIDTH} options={PLANS} defaultOpen={false} />,
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gap: 16, justifyItems: 'start' }}>
          <SmartRecommendation style={WIDTH} options={PLANS} title={`Smart recommendation (${scheme})`} />
          <SmartRecommendation style={WIDTH} options={PLANS} title={`Picked (${scheme})`} defaultValue="business" />
          <SmartRecommendation style={WIDTH} options={PLANS} title={`Accepted (${scheme})`} defaultAccepted />
          <Room>
            <SmartRecommendation style={WIDTH} options={PLANS} title={`Alternatives (${scheme})`} defaultMenuOpen />
          </Room>
        </div>
      ))}
    </div>
  ),
};
