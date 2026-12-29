import { RiBillLine, RiBugLine, RiCustomerService2Line, RiDriveFill, RiFileList3Line, RiGithubFill, RiGoogleFill, RiMailLine, RiNotionFill, RiSearchLine, RiSlackFill, RiWallet3Line } from '@remixicon/react';
import { useState } from 'react';
import { AgentGallery, type GalleryAgent, type GalleryApp, type GalleryCategory } from './AgentGallery';

// Figma's Agent Gallery sample (8296:16887): six ready-made agents; Inbox Triage opens with a sample run.

const app = {
  gmail: (access?: string): GalleryApp => ({ id: 'gmail', name: 'Gmail', icon: <RiMailLine />, access }),
  slack: (access?: string): GalleryApp => ({ id: 'slack', name: 'Slack', icon: <RiSlackFill />, access }),
  notion: (access?: string): GalleryApp => ({ id: 'notion', name: 'Notion', icon: <RiNotionFill />, access }),
  drive: (access?: string): GalleryApp => ({ id: 'drive', name: 'Google Drive', icon: <RiDriveFill />, access }),
  google: (access?: string): GalleryApp => ({ id: 'google', name: 'Google Search', icon: <RiGoogleFill />, access }),
  github: (access?: string): GalleryApp => ({ id: 'github', name: 'GitHub', icon: <RiGithubFill />, access }),
};

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  { id: 'support', label: 'Support' },
  { id: 'sales', label: 'Sales' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'finance', label: 'Finance' },
];

export const GALLERY_AGENTS: GalleryAgent[] = [
  {
    id: 'inbox-triage',
    name: 'Inbox Triage',
    category: 'support',
    description: 'Tags new tickets, drafts a first reply and hands the hard ones to a person',
    icon: <RiCustomerService2Line />,
    runs: 18_200,
    apps: [app.gmail('read, draft'), app.slack('post'), app.notion('read')],
    steps: ['Reads each new ticket', 'Tags it and sets the priority', 'Drafts a reply, or hands it to a person'],
    sample: {
      input: '“My order #4471 hasn’t arrived.”',
      steps: ['Read the ticket', 'Tagged Shipping, high', 'Drafting a reply'],
      output: 'Sorry for the wait. Your parcel left our warehouse on Monday and arrives tomorrow; here is the tracking link.',
    },
  },
  {
    id: 'refund-helper',
    name: 'Refund Helper',
    category: 'support',
    description: 'Checks the order against the refund policy and drafts the answer',
    icon: <RiWallet3Line />,
    runs: 6_400,
    apps: [app.gmail('read, draft'), app.drive('read')],
    steps: ['Finds the order', 'Checks it against the refund policy', 'Drafts the answer for a person to send'],
    sample: { input: '“Can I return the jacket I bought in May?”', steps: ['Found order #3920', 'Checked the 60-day policy', 'Drafted the answer'], output: 'Yes: the jacket is within 60 days. The draft offers a refund to the card it was paid with.' },
  },
  {
    id: 'lead-researcher',
    name: 'Lead Researcher',
    category: 'sales',
    description: 'Looks up a company, its size and recent news before the first call',
    icon: <RiSearchLine />,
    runs: 9_100,
    apps: [app.google('search'), app.notion('write')],
    steps: ['Searches the company', 'Notes its size and recent news', 'Writes a page before the call'],
    sample: { input: '“Northwind Traders, call on Friday”', steps: ['Searched Northwind Traders', 'Found 3 news items', 'Wrote the page'], output: 'Northwind has 240 people and opened a warehouse in Lyon last month.' },
  },
  {
    id: 'bug-reproducer',
    name: 'Bug Reproducer',
    category: 'engineering',
    description: 'Reads a bug report, reproduces it and opens an issue with the steps',
    icon: <RiBugLine />,
    runs: 3_700,
    apps: [app.github('read, open issues'), app.slack('post')],
    steps: ['Reads the bug report', 'Reproduces it on the latest build', 'Opens an issue with the steps'],
    sample: { input: '“Export to CSV is empty on Safari”', steps: ['Read the report', 'Reproduced it on Safari 19', 'Opened issue #812'], output: 'Reproduced: the export is empty when the table is filtered. Issue #812 has the steps.' },
  },
  {
    id: 'release-notes',
    name: 'Release Notes',
    category: 'engineering',
    description: 'Turns the merged pull requests of a week into notes for customers',
    icon: <RiFileList3Line />,
    runs: 2_100,
    apps: [app.github('read'), app.notion('write')],
    steps: ['Reads the merged pull requests', 'Groups them by feature', 'Writes the notes in Notion'],
  },
  {
    id: 'invoice-chaser',
    name: 'Invoice Chaser',
    category: 'finance',
    description: 'Reminds customers of unpaid invoices, politely and on time',
    icon: <RiBillLine />,
    runs: 4_800,
    apps: [app.gmail('send'), app.drive('read')],
    steps: ['Finds invoices past their date', 'Writes a reminder', 'Sends it, and a second one a week later'],
  },
];

const noop = () => {};

export type AgentGalleryState = 'all' | 'category' | 'preview' | 'added';

/** Figma's states of the gallery. */
export function AgentGalleryStates({ state = 'all' }: { state?: AgentGalleryState }) {
  return (
    <AgentGallery
      agents={GALLERY_AGENTS}
      categories={GALLERY_CATEGORIES}
      defaultCategory={state === 'category' ? 'support' : 'all'}
      added={state === 'all' || state === 'added' ? ['inbox-triage'] : []}
      defaultOpen={state === 'preview' || state === 'added' ? 'inbox-triage' : null}
      sampleProgress={state === 'added' ? 3 : 2}
      onAdd={noop}
    />
  );
}

/** The gallery live: filter by category, open an agent to watch its sample run, add it. */
export function LiveAgentGallery() {
  const [added, setAdded] = useState<string[]>([]);
  return <AgentGallery agents={GALLERY_AGENTS} categories={GALLERY_CATEGORIES} added={added} onAdd={(id) => setAdded((ids) => [...ids, id])} />;
}
