import {
  RiAttachmentLine,
  RiChat3Line,
  RiCheckLine,
  RiClaudeFill,
  RiDriveFill,
  RiFileTextLine,
  RiGeminiFill,
  RiGitBranchLine,
  RiGithubFill,
  RiListUnordered,
  RiNotionFill,
  RiOpenaiFill,
  RiSlackFill,
} from '@remixicon/react';
import type { ScheduleSession, ScheduleStat, ScheduleTask } from './ScheduledRuns';

// The week drawn in Figma (Scheduled Runs, 6407:6989): three days of 5-hour sessions. Each state is one moment of
// it. The Angular stories use the same, with icons by name.

export const DAYS = ['Tue 27', 'Wed 28', 'Thu 29'];
export const TIMES = ['07:00', '12:00', '17:00'];
const KEYS = ['tue', 'wed', 'thu'];
const HOURS = ['7', '12', '17'];
export const SESSIONS: ScheduleSession[] = HOURS.flatMap((_, time) => KEYS.map((key, day) => ({ id: `${key}-${HOURS[time]}`, day, time, past: key === 'tue' && time === 0 })));
export const NOW = 'tue-12';

export const AGENTS = (
  <>
    <RiClaudeFill />
    <RiOpenaiFill />
    <RiGeminiFill />
  </>
);

const tests = (n: number): ScheduleStat => ({ icon: <RiCheckLine />, count: n, label: `${n} tests` });
const branches = (n: number): ScheduleStat => ({ icon: <RiGitBranchLine />, count: n, label: `${n} ${n === 1 ? 'branch' : 'branches'}` });
const files = (n: number): ScheduleStat => ({ icon: <RiFileTextLine />, count: n, label: `${n} files` });
const messages = (n: number): ScheduleStat => ({ icon: <RiChat3Line />, count: n, label: `${n} messages` });
const attachments = (n: number): ScheduleStat => ({ icon: <RiAttachmentLine />, count: n, label: `${n} attachments` });

export const PLACED: ScheduleTask[] = [
  { id: 'react', title: 'Upgrade to React 19', icon: <RiGithubFill />, what: 'Claude Code · Bump every package', stats: [files(48), branches(1)], share: 30, session: 'tue-7' },
  { id: 'triage', title: 'Triage 120 issues', icon: <RiListUnordered />, what: 'Codex · Label, size and route', stats: [tests(120)], share: 25, session: 'wed-7' },
  { id: 'api', title: 'Public API reference', icon: <RiNotionFill />, what: 'Codex · Every endpoint', stats: [files(38), attachments(52)], share: 45, session: 'wed-7' },
  { id: 'release', title: 'Ship the v3.0 release', icon: <RiGithubFill />, what: 'Claude Code · Changelog and tags', stats: [branches(14), files(22)], share: 60, session: 'thu-7' },
  { id: 'metrics', title: 'Q4 metrics report', icon: <RiDriveFill />, what: 'Claude Code · Signups and churn', stats: [files(6), messages(3)], share: 40, session: 'tue-12' },
  { id: 'auth-1', title: 'Migrate auth', part: '1/2', icon: <RiGithubFill />, what: 'Claude Code · Move logins to PKCE', stats: [files(63)], share: 60, session: 'tue-12' },
  { id: 'auth-2', title: 'Migrate auth', part: '2/2', icon: <RiGithubFill />, what: 'Claude Code · Move logins to PKCE', stats: [files(63)], share: 80, session: 'tue-17' },
  { id: 'help', title: 'Rebuild help search', icon: <RiNotionFill />, what: 'Gemini CLI · Index 340 articles', stats: [files(340)], share: 20, session: 'wed-17' },
];

const FLAKY: ScheduleTask = { id: 'flaky', title: 'Fix the flaky checkout suite', icon: <RiGithubFill />, what: 'Claude Code · 12 tests fail 1 in 20', stats: [tests(12), branches(1)], share: 35 };
const THEMES: ScheduleTask = { id: 'themes', title: 'Support themes for October', icon: <RiSlackFill />, what: 'Gemini CLI · Cluster 480 tickets', stats: [messages(480)], share: 25 };
const BILLING: ScheduleTask = { id: 'billing', title: 'Split billing into a service', icon: <RiGithubFill />, what: 'Claude Code · Out of the monolith', stats: [files(112), branches(3)], share: 90 };
const CHANGELOG: ScheduleTask = { id: 'changelog', title: 'November changelog', icon: <RiNotionFill />, what: 'Gemini CLI · Merged since Nov 1', stats: [branches(46)], share: 20 };

/** Manual: four tasks wait to be scheduled. */
export const MANUAL: ScheduleTask[] = [...PLACED, FLAKY, THEMES, BILLING, CHANGELOG];

/** Auto placed the four, and Thursday 17:00 is still free. */
export const AUTO: ScheduleTask[] = [...PLACED, { ...CHANGELOG, session: 'thu-7' }, { ...BILLING, session: 'wed-12' }, { ...THEMES, session: 'thu-12' }, { ...FLAKY, session: 'wed-17' }];

/** Wednesday 12:00 holds 115% of a session. */
export const OVER: ScheduleTask[] = [...PLACED, { ...CHANGELOG, session: 'thu-7' }, { ...BILLING, session: 'wed-12' }, { ...THEMES, session: 'wed-12' }, { ...FLAKY, session: 'wed-17' }];

export const AUTO_NOTICE = { tone: 'success' as const, text: 'Auto placed 4 tasks. Thursday 17:00 is still free.', action: 'Undo' };
export const OVER_NOTICE = { tone: 'danger' as const, text: 'Wed 12:00 needs 115% of a session. Move a task or let Auto split one.', action: 'Fix with Auto' };
