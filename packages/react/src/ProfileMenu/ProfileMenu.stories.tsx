import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { TomekMenu } from './ProfileMenu.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6760-12964';

const meta = {
  title: 'Patterns/Profile Menu',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Profile Menu** ([open in Figma](${FIGMA_URL})): the signed-in person's menu in the top bar, built on Dropdown Menu. The trigger shows their Avatar and name; the menu starts with the account (\`name\`, \`email\`, \`onAccount\`), then the app's own items (children: Dropdown Menu Items, a Badge marks a new one), Log out (\`onLogOut\`) and, until it is done or dismissed, how far the profile setup got (\`setup\`: step, total and what is next; at the last step it says the profile is complete).

**When to use:** the account, settings and sign-out of the signed-in person, from the top bar or the sidebar's foot.
**When not to use:** switching workspaces or teams (use Team Switcher), or actions on someone else (use Dropdown Menu).`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Room for the open menu under the trigger.
const box = (node: ReactNode, height = 360) => <div style={{ width: 216, height }}>{node}</div>;

/** Open the menu with the trigger (or ↓); arrows and letters move through it, Escape closes it. */
export const Playground: StoryObj = {
  render: () => box(<TomekMenu />),
};

/** Figma's Open: profile setup 3 of 5. */
export const Setup: StoryObj = {
  render: () => box(<TomekMenu start="setup" />),
};

/** Figma's Open: setup complete. */
export const Complete: StoryObj = {
  render: () => box(<TomekMenu start="complete" />),
};

/** Figma's Open: the setup was dismissed. */
export const Dismissed: StoryObj = {
  render: () => box(<TomekMenu start="dismissed" />, 280),
};

/** Figma's Closed: the trigger in the top bar. */
export const Closed: StoryObj = {
  render: () => box(<TomekMenu start="closed" />, 40),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 240px)', gap: 40, alignItems: 'start', height: 360 }}>
          <TomekMenu start="setup" />
          <TomekMenu start="closed" />
        </div>
      ))}
    </div>
  ),
};
