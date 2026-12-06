import type { AgentInboxTask } from './AgentInbox';

// The background tasks drawn in Figma (Agent Inbox, 6318:4181), shared by the stories and the visual check.

export const RENEWALS: AgentInboxTask = {
  id: 'renewals',
  title: 'Send renewal emails',
  summary: 'Drafted 48 emails to customers renewing in June. Sending needs your OK.',
  status: 'needs-you',
  time: '4m',
  sources: 3,
  tools: 9,
  steps: [
    { label: 'Found 48 renewals in June', status: 'done', time: '9m' },
    { label: 'Drafted 48 emails', status: 'done', time: '6m' },
    { label: 'Waiting for your OK', status: 'needs-you', time: '4m' },
  ],
};

export const CRM: AgentInboxTask = {
  id: 'crm',
  title: 'Clean up CRM contacts',
  summary: 'Matched 1,312 likely duplicates, then the merge hit the API rate limit.',
  status: 'failed',
  sources: 2,
  tools: 6,
  steps: [
    { label: 'Loaded 18,240 contacts', status: 'done', time: '9m' },
    { label: 'Matched 1,312 duplicates', status: 'done', time: '8m' },
    { label: 'Merge stopped: rate limit', status: 'failed', time: '7m' },
  ],
};

export const REVIEW: AgentInboxTask = { id: 'review', title: 'Review PR #482', summary: 'Billing webhooks: reading the diff and the test run, writing comments.', status: 'running', time: '3m 50s', sources: 12, tools: 21 };
export const RELEASE: AgentInboxTask = { id: 'release', title: 'Release notes v2.4', summary: 'Grouping 23 merged pull requests into features and fixes.', status: 'running', time: '1m 28s', sources: 23, tools: 5 };
export const MIGRATE: AgentInboxTask = { id: 'migrate', title: 'Migrate users table', summary: 'Split users into accounts and profiles on Postgres 17. The dry run passed.', status: 'done', time: '6m 48s', sources: 9, tools: 17 };
export const DIGEST: AgentInboxTask = { id: 'digest', title: 'Weekly metrics digest', summary: 'Pulled numbers from three dashboards and posted the digest to #growth.', status: 'done', time: '4m 12s', sources: 3, tools: 8 };

export const TASKS = [RENEWALS, CRM, REVIEW, RELEASE, MIGRATE, DIGEST];
