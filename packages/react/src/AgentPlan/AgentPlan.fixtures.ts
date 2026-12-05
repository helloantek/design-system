import type { AgentPlanStep } from './AgentPlan';

// The help center move drawn in Figma (Agent Plan), shared by the stories and the visual check.

export const TITLE = 'Move the help center to the new domain';

export const EXPORT: AgentPlanStep = {
  id: 'export',
  label: 'Export every article',
  description: '312 articles with their images',
  tool: 'drive.export',
};
export const REWRITE: AgentPlanStep = {
  id: 'rewrite',
  label: 'Rewrite the internal links',
  description: 'help.old.io → support.acme.com',
  tool: 'links.rewrite',
};
export const IMPORT: AgentPlanStep = {
  id: 'import',
  label: 'Import into the new help center',
  description: 'Keeps categories and authors',
  tool: 'cms.import',
};
export const CHECK: AgentPlanStep = {
  id: 'check',
  label: 'Check for broken links',
  description: 'Every page, both languages',
  tool: 'links.check',
};
export const TELL: AgentPlanStep = {
  id: 'tell',
  label: 'Tell the support team',
  description: 'A short note in #support',
  tool: 'slack.post',
};

export const PLAN = [EXPORT, REWRITE, IMPORT, CHECK, TELL];

export const RUNNING_PLAN: AgentPlanStep[] = [
  { ...EXPORT, status: 'done', time: '48s' },
  { ...REWRITE, status: 'done', time: '12s' },
  { ...IMPORT, status: 'running', activity: 'Importing', time: '1:02' },
  CHECK,
  TELL,
];

export const FAILED_PLAN: AgentPlanStep[] = [
  { ...EXPORT, status: 'done', time: '48s' },
  { ...REWRITE, status: 'done', time: '12s' },
  { ...IMPORT, status: 'done', time: '2:40' },
  {
    ...CHECK,
    status: 'failed',
    time: '0:18',
    error: '14 links still point to help.old.io.',
  },
  TELL,
];

export const DONE_PLAN: AgentPlanStep[] = [
  { ...EXPORT, status: 'done', time: '48s' },
  { ...REWRITE, status: 'done', time: '12s' },
  { ...IMPORT, status: 'done', time: '2:40' },
  { ...CHECK, status: 'done', time: '1:31' },
  { ...TELL, status: 'done', time: '2s' },
];
