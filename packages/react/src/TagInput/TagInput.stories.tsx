import { RiMailLine } from '@remixicon/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { TagInput } from './TagInput';
import { emailError, INVITE, LABEL_VALUES, LABELS_FIELD, PEOPLE, TEN } from './TagInput.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6729-11887';

const meta = {
  title: 'Patterns/Tag Input',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Tag Input** ([open in Figma](${FIGMA_URL})): several short values in one field as chips (\`values\` / \`defaultValues\` / \`onValuesChange\`). Type and press Enter or a comma, or paste a whole list: it splits at commas, spaces and new lines. Every value is checked as it lands (\`validate\` says why one is wrong): a wrong chip turns red, the line under the field says why, and a click on it puts it back to fix. A value typed again stays in the field in red and flashes the chip already there; Backspace in the empty field removes the last chip; \`max\` is counted under the field (\`description\`, and \`limitText\` once it is full). Chips are Badges (Secondary or Red Tint) with \`icon\` and a remove button.

**When to use:** several short values in one field – email addresses to invite, labels, keywords, domains – especially lists people paste from elsewhere.
**When not to use:** picking from a fixed list (use Combobox, which suggests as you type), or a single value (use Input).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (node: ReactNode) => (
  <div style={{ boxSizing: 'border-box', width: 420, padding: 16, display: 'flex', flexDirection: 'column', gap: 20, borderRadius: 'var(--ds-radius-xl)', background: 'var(--ds-card)', boxShadow: 'inset 0 0 0 1px var(--ds-border)' }}>{node}</div>
);
const invite = { ...INVITE, icon: <RiMailLine />, validate: emailError };

/** Add, paste, fix and remove values. */
export const Playground: StoryObj = {
  render: () =>
    card(
      <>
        <TagInput {...invite} defaultValues={PEOPLE} />
        <TagInput {...LABELS_FIELD} defaultValues={LABEL_VALUES} />
      </>,
    ),
};

/** Figma's Values as chips, typing the next one. */
export const ValuesAsChips: StoryObj = {
  render: () =>
    card(
      <>
        <TagInput {...invite} defaultValues={PEOPLE} defaultText="ana@ac" />
        <TagInput {...LABELS_FIELD} defaultValues={LABEL_VALUES} />
      </>,
    ),
};

/** Figma's A wrong value: the chip turns red and says why. */
export const AWrongValue: StoryObj = {
  render: () => card(<TagInput {...invite} defaultValues={['maya@acme.com', 'jonas@acme']} />),
};

/** Figma's A duplicate: the value stays in the field in red and says so. */
export const ADuplicate: StoryObj = {
  render: () => card(<TagInput {...invite} defaultValues={PEOPLE} defaultText="jonas@acme.com" defaultDuplicate="jonas@acme.com" />),
};

/** Figma's At the limit: the field stops taking more. */
export const AtTheLimit: StoryObj = {
  render: () => card(<TagInput {...invite} defaultValues={TEN} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 420px)', gap: 40, alignItems: 'start' }}>
          {card(<TagInput {...invite} label={`Invite people (${scheme})`} defaultValues={['maya@acme.com', 'jonas@acme']} />)}
          {card(<TagInput {...invite} label={`Invite people (${scheme}, duplicate)`} defaultValues={PEOPLE} defaultText="jonas@acme.com" defaultDuplicate="jonas@acme.com" />)}
        </div>
      ))}
    </div>
  ),
};
