import type { Meta, StoryObj } from '@storybook/react-vite';
import { ClientListDemo } from '../../../../docs/client-list/ClientListDemo';

const meta = {
  title: 'Patterns/Data Table',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;

export const ClientList: StoryObj = {
  name: 'Client list',
  render: () => <ClientListDemo />,
};
