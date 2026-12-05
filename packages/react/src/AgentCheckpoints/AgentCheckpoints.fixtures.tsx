import { RiDriveFill, RiFigmaFill, RiGithubFill, RiNotionFill, RiSlackFill, RiTerminalBoxLine } from '@remixicon/react';
import type { AgentCheckpoint } from './AgentCheckpoints';

// The run drawn in Figma (Agent Checkpoints, 6155:3908).
export const TASK = 'Update the pricing page';

const BRIEF: AgentCheckpoint = { id: 'brief', label: 'Read the brief in #pricing', icon: <RiSlackFill />, time: '0:09' };
const PRICES: AgentCheckpoint = { id: 'prices', label: 'Pulled the 2026 prices', icon: <RiDriveFill />, time: '0:21' };
const TABLE: AgentCheckpoint = { id: 'table', label: 'Built the plan table', icon: <RiGithubFill />, files: 3, time: '1:02' };
const COPY: AgentCheckpoint = { id: 'copy', label: 'Wrote the plan copy', icon: <RiNotionFill />, files: 1, time: '1:47' };
const FAILING: AgentCheckpoint = { id: 'tests', label: 'Tests failing – 4 of 12', icon: <RiTerminalBoxLine />, status: 'failed', time: '2:31' };

export const RUN: AgentCheckpoint[] = [BRIEF, PRICES, TABLE, COPY];
export const RUNNING: AgentCheckpoint[] = [BRIEF, PRICES, TABLE, { id: 'tests', label: 'Running the tests…', icon: <RiTerminalBoxLine />, status: 'running', time: '2:10' }];
export const FAILED: AgentCheckpoint[] = [BRIEF, PRICES, TABLE, FAILING];
export const REWOUND: AgentCheckpoint[] = [
  BRIEF,
  PRICES,
  TABLE,
  { ...FAILING, abandoned: true },
  { id: 'shared', label: 'Switched to the shared price list', icon: <RiGithubFill />, files: 2, time: '3:05' },
  { id: 'design', label: 'Matched the table to the design', icon: <RiFigmaFill />, files: 1, time: '3:40' },
];
export const STOPPED: AgentCheckpoint[] = [BRIEF, PRICES, { id: 'table', label: 'Building the plan table', icon: <RiGithubFill />, status: 'stopped', time: '0:48' }];
