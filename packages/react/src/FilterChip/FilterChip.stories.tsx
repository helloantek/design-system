import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterChip, type FilterChipState } from './FilterChip';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=7889-13377';

const meta = {
  title: 'Components/Filter Chip',
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 component **Filter Chip** ([open in Figma](${FIGMA_URL})): one active filter in a **Filter Bar** (Patterns). Figma "Field" → \`field\` (the field and its operator, muted: "Stage is"), "Values" → \`values\` (medium), "State" → \`state\`: \`applied\` (a filter that is on, with a × — \`onRemove\`, named by \`removeLabel\`), \`open\` (its values show: a 1 px ring; also from \`aria-expanded\` on the button) and \`empty\` (a pinned field with no value: dashed, with a chevron). The chip is a button that opens the field's values — give it to a Popover as its trigger.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type PlaygroundArgs = { field: string; values: string; state: FilterChipState };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { field: 'Stage is', values: 'Qualified, Proposal sent', state: 'applied' },
  argTypes: { state: { control: 'inline-radio', options: ['applied', 'open', 'empty'] } },
  render: (args) => <FilterChip field={args.field} values={args.values} state={args.state} onRemove={() => {}} removeLabel="Remove Stage" />,
};

/** Figma's three states: Applied, Open, Empty. */
export const States: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <FilterChip field="Stage is" values="Qualified, Proposal sent" onRemove={() => {}} removeLabel="Remove Stage" />
      <FilterChip field="Stage is" values="Qualified, Proposal sent" state="open" onRemove={() => {}} removeLabel="Remove Stage" />
      <FilterChip field="Owner" state="empty" />
    </div>
  ),
};

/** A long value list ends in an ellipsis inside a narrow bar. */
export const LongValues: StoryObj = {
  render: () => (
    <div style={{ width: 220 }}>
      <FilterChip field="Region is" values="DACH, Nordics, UK & Ireland, North America, APAC" onRemove={() => {}} removeLabel="Remove Region" />
    </div>
  ),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'flex', gap: 16, alignItems: 'center' }}>
          <FilterChip field="Stage is" values="Qualified, Proposal sent" onRemove={() => {}} removeLabel="Remove Stage" />
          <FilterChip field="Stage is" values="Qualified, Proposal sent" state="open" onRemove={() => {}} removeLabel="Remove Stage" />
          <FilterChip field="Owner" state="empty" />
        </div>
      ))}
    </div>
  ),
};
