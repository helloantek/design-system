import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { WorkspaceSetup } from './StepperForm.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6702-10018';

const meta = {
  title: 'Patterns/Stepper Form',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Stepper Form** ([open in Figma](${FIGMA_URL})): a long setup split into steps you go through one at a time. A Stepper (Style=Bar) on top fills in as you go (done steps get a check), each step (\`StepperFormStep\`: \`label\`, \`title\`, \`description\`, its fields) asks only for what it needs and checks it in place (\`onContinue\` returns \`false\` to stay), **Back** keeps what was typed, the last step reviews everything (\`StepperFormReview\`, with **Edit** back to each step) before anything is created, and then the card becomes the result (\`result\`, \`StepperFormResult\`). The steps are \`step\` / \`defaultStep\` / \`onStepChange\`.

**When to use:** onboarding, checkout or a setup that would be too much as one form, or where later steps depend on earlier answers and end in a review before anything is created.
**When not to use:** two or three fields (one form is faster), or settings people move around in freely (use tabs or sections).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 480 }}>{node}</div>;

/** The whole flow: fix the address, invite, pick a plan, review and create. */
export const Playground: StoryObj = {
  render: () => box(<WorkspaceSetup name="Northwind" />),
};

/** Figma's Step 1: one question, checked in place. */
export const Step1: StoryObj = {
  name: 'Step 1',
  render: () => box(<WorkspaceSetup />),
};

/** Figma's Invalid: the problem and a way out, under the field. */
export const Invalid: StoryObj = {
  render: () => box(<WorkspaceSetup name="Northwind" />),
};

/** Figma's Step 2: the first step done, Back keeps it. */
export const Step2: StoryObj = {
  name: 'Step 2',
  render: () => box(<WorkspaceSetup start={1} />),
};

/** Figma's Step 3: a choice of a few, one picked. */
export const Step3: StoryObj = {
  name: 'Step 3',
  render: () => box(<WorkspaceSetup start={2} />),
};

/** Figma's Step 4: review, Edit goes back to that step. */
export const Review: StoryObj = {
  render: () => box(<WorkspaceSetup start={3} />),
};

/** Figma's Done: the card becomes the result. */
export const Done: StoryObj = {
  render: () => box(<WorkspaceSetup start="done" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 480px)', gap: 40, alignItems: 'start' }}>
          <WorkspaceSetup name="Northwind" />
          <WorkspaceSetup start={2} />
        </div>
      ))}
    </div>
  ),
};
