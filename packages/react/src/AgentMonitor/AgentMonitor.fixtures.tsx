import { RiDriveFill, RiGithubFill, RiSlackFill, RiTerminalBoxLine, RiTrelloFill } from '@remixicon/react';
import type { AgentMonitorAsk, AgentMonitorNow, AgentMonitorStep } from './AgentMonitor';

// The release agent drawn in Figma (Agent Monitor, 6150:3218), shared by the stories and the visual check.

export const AGENT = { name: 'Release agent', description: 'Sonnet · design-system' };

export const COLLECTED: AgentMonitorStep = {
  label: 'Collected 14 merged pull requests',
  tool: 'GitHub',
  icon: <RiGithubFill />,
  time: '1.9s',
  seconds: 1.9,
  description: 'Listed the pull requests merged into main since v4.1.0.',
  detail: 'repo: helloantek/design-system · 14 PRs',
};
export const MATCHED: AgentMonitorStep = {
  label: 'Matched them to 6 cards',
  tool: 'Trello',
  icon: <RiTrelloFill />,
  time: '3.2s',
  seconds: 3.2,
  description: 'Linked each pull request to its card on the Design system board.',
  detail: 'board: Design system · 6 cards',
};
export const RAN: AgentMonitorStep = {
  label: 'Ran the changelog script',
  tool: 'Terminal',
  icon: <RiTerminalBoxLine />,
  time: '12s',
  seconds: 12,
  description: 'Built the changelog from the changesets.',
  detail: 'npm run changeset version',
};
export const DRAFTED: AgentMonitorStep = {
  label: 'Drafted the release notes',
  tool: 'Google Drive',
  icon: <RiDriveFill />,
  time: '58s',
  seconds: 58,
  description: 'Wrote the notes in the Releases folder.',
  detail: 'Releases/v4.2.0.gdoc',
};
export const PUBLISHED: AgentMonitorStep = { label: 'Published the release', tool: 'GitHub', icon: <RiGithubFill />, time: '4.1s', seconds: 4.1, detail: 'v4.2.0 · latest' };
export const POSTED: AgentMonitorStep = { label: 'Posted to #releases', tool: 'Slack', icon: <RiSlackFill />, time: '0.8s', seconds: 0.8, detail: '#releases' };

/** Running: step 4 of 6. */
export const RUNNING_NOW: AgentMonitorNow = { label: 'Drafting the release notes', icon: <RiDriveFill />, clock: '0:42', seconds: 42 };
export const RUNNING_STEPS = [COLLECTED, MATCHED, RAN];

/** Needs you: the exact command. (Figma lists Drafted first; in code the list keeps the order the steps ran.) */
export const ASK: AgentMonitorAsk = { title: 'Ready to publish v4.2.0', icon: <RiGithubFill />, command: 'gh release create v4.2.0 --latest' };
export const ASK_NOW: AgentMonitorNow = { label: 'Publishing the release', icon: <RiGithubFill />, seconds: 30 };
export const ASK_STEPS = [COLLECTED, MATCHED, RAN, DRAFTED];

/** Paused: how long it has waited. */
export const PAUSED_NOW: AgentMonitorNow = { label: 'Paused before “Publish the release”', clock: '2:10', seconds: 42 };

/** Finished: the outcome in one line and the total time. */
export const FINISHED_NOW: AgentMonitorNow = { label: 'v4.2.0 is live · 14 changes', clock: '4:52' };
export const FINISHED_STEPS = [COLLECTED, MATCHED, RAN, DRAFTED, PUBLISHED, POSTED];

/** Failed: why, in words. */
export const FAILED_NOW: AgentMonitorNow = { label: 'Could not reach GitHub: the token has expired.', seconds: 20 };
