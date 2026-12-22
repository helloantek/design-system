import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormExample } from '../../../../docs/forms/FormExample';

const meta = {
  title: 'Patterns/Forms',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;

export const ShortForm: StoryObj = {
  render: () => <FormExample kind="short" />,
};

export const LongForm: StoryObj = {
  render: () => <FormExample kind="long" />,
};

export const MultiStepForm: StoryObj = {
  name: 'Multi-step form',
  render: () => <FormExample kind="steps" />,
};
