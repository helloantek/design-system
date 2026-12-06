import { RiClaudeFill, RiGeminiFill, RiOpenaiFill } from '@remixicon/react';
import type { Finding, FindingAgent } from './AgentFindings';

// The verification drawn in Figma (Agent Findings, 6368:5354): four agents checking a token contract. Each state is
// one moment of it. The Angular stories use the same, with icons by name.

type Moment = Pick<FindingAgent, 'task' | 'checked' | 'critical' | 'warnings'>;

const agents = (auditor: Moment, fuzzer: Moment, prover: Moment, gas: Moment): FindingAgent[] => [
  { id: 'auditor', name: 'Auditor', icon: <RiClaudeFill />, checks: 24, ...auditor },
  { id: 'fuzzer', name: 'Fuzzer', icon: <RiOpenaiFill />, checks: 18, ...fuzzer },
  { id: 'prover', name: 'Prover', icon: <RiGeminiFill />, checks: 12, ...prover },
  { id: 'gas', name: 'Gas review', icon: <RiClaudeFill />, checks: 10, ...gas },
];

const ACCESS = 'Checking access control on mint';
const SHRINK = 'Shrinking a failing case';
const BALANCE = 'Checking balance conservation';
const LOOPS = 'Checking loop costs';

/** Halfway: 32 of 64 checks. */
export const CHECKING = agents(
  { task: ACCESS, checked: 11, critical: 1, warnings: 1 },
  { task: SHRINK, checked: 9, warnings: 1 },
  { task: BALANCE, checked: 5, critical: 1 },
  { task: LOOPS, checked: 7 },
);

/** A moment later, when the newest finding is opened. */
export const OPENED = agents(
  { task: ACCESS, checked: 12, critical: 1, warnings: 1 },
  { task: SHRINK, checked: 10, warnings: 1 },
  { task: BALANCE, checked: 6, critical: 1 },
  { task: LOOPS, checked: 8 },
);

/** All done, with findings. */
export const DONE = agents(
  { task: 'Done in 6m 10s', checked: 24, critical: 2, warnings: 1 },
  { task: 'Done in 8m 42s', checked: 18, warnings: 1 },
  { task: 'Done in 7m 05s', checked: 12, critical: 1 },
  { task: 'Done in 2m 30s', checked: 10 },
);

/** All done, nothing found. */
export const CLEAN = DONE.map((agent) => ({ ...agent, critical: 0, warnings: 0 }));

export const SUPPLY: Finding = {
  id: 'supply',
  severity: 'critical',
  title: 'totalSupply can differ from the sum of balances',
  agent: 'prover',
  place: 'Token.sol:204',
  time: 'now',
  text: 'Burn lowers a balance but not totalSupply when the amount equals the full balance. Found by checking 12,000 random sequences of mint, transfer and burn.',
};
export const MINT: Finding = {
  id: 'mint',
  severity: 'warning',
  title: 'Owner can mint without a cap',
  agent: 'auditor',
  place: 'Token.sol:31',
  time: 'now',
  text: 'mint has onlyOwner but no maximum supply, so the owner can dilute every holder at any time.',
};
export const LOOP: Finding = {
  id: 'loop',
  severity: 'note',
  title: 'Loop reads storage on every pass',
  agent: 'gas',
  place: 'Pool.sol:61',
  time: '5s',
  text: 'Reading rewards.length once before the loop saves about 2,100 gas per pass.',
};
export const TRANSFER: Finding = {
  id: 'transfer',
  severity: 'warning',
  title: 'Return value of transfer is not checked',
  agent: 'fuzzer',
  place: 'Token.sol:88',
  time: '8s',
  text: 'A token that returns false instead of reverting leaves the pool believing the transfer happened.',
};
export const ORACLE: Finding = {
  id: 'oracle',
  severity: 'critical',
  title: 'Anyone can call setOracle',
  agent: 'auditor',
  place: 'Oracle.sol:17',
  time: '12s',
  text: 'setOracle has no access modifier, so any account can point prices at its own contract.',
};

/** Newest first. */
export const FEED = [SUPPLY, MINT, LOOP, TRANSFER];
export const OPENED_FEED = [SUPPLY, MINT, LOOP];
export const DONE_FEED = [SUPPLY, MINT, LOOP, TRANSFER, ORACLE];
