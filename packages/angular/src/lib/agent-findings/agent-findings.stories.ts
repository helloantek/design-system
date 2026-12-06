import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riGeminiFill, riOpenaiFill } from '../internal/remix';
import { DsAgentFindings, DsAgentFindingsIcon, type Finding, type FindingAgent } from './agent-findings';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6368-5354';

const meta = {
  title: 'Patterns/Agent Findings',
  decorators: [moduleMetadata({ imports: [DsAgentFindings, DsAgentFindingsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Findings** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentFindings>\` with the same markup and \`ds-agent-findings\` classes as the React AgentFindings. Give it the \`[agents]\` (each with what it checks, \`checked\` of \`checks\` and its \`critical\` and \`warnings\`) and the \`[findings]\`, newest first; logos are named \`<ng-template dsAgentFindingsIcon="…">\`s. Once every agent is done the feed lists all findings, most severe first. \`[(openFinding)]\` is the finding opened to its detail; Open in editor emits \`(open)\` and Dismiss \`(dismiss)\`, with its id.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The verification drawn in Figma (Agent Findings, 6368:5354); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsAgentFindingsIcon="claude">${riClaudeFill}</ng-template><ng-template dsAgentFindingsIcon="gemini">${riGeminiFill}</ng-template><ng-template dsAgentFindingsIcon="openai">${riOpenaiFill}</ng-template>`;

type Moment = Pick<FindingAgent, 'task' | 'checked' | 'critical' | 'warnings'>;

const agents = (auditor: Moment, fuzzer: Moment, prover: Moment, gas: Moment): FindingAgent[] => [
  { id: 'auditor', name: 'Auditor', icon: 'claude', checks: 24, ...auditor },
  { id: 'fuzzer', name: 'Fuzzer', icon: 'openai', checks: 18, ...fuzzer },
  { id: 'prover', name: 'Prover', icon: 'gemini', checks: 12, ...prover },
  { id: 'gas', name: 'Gas review', icon: 'claude', checks: 10, ...gas },
];

const ACCESS = 'Checking access control on mint';
const SHRINK = 'Shrinking a failing case';
const BALANCE = 'Checking balance conservation';
const LOOPS = 'Checking loop costs';

const CHECKING = agents(
  { task: ACCESS, checked: 11, critical: 1, warnings: 1 },
  { task: SHRINK, checked: 9, warnings: 1 },
  { task: BALANCE, checked: 5, critical: 1 },
  { task: LOOPS, checked: 7 },
);
const OPENED = agents(
  { task: ACCESS, checked: 12, critical: 1, warnings: 1 },
  { task: SHRINK, checked: 10, warnings: 1 },
  { task: BALANCE, checked: 6, critical: 1 },
  { task: LOOPS, checked: 8 },
);
const DONE = agents(
  { task: 'Done in 6m 10s', checked: 24, critical: 2, warnings: 1 },
  { task: 'Done in 8m 42s', checked: 18, warnings: 1 },
  { task: 'Done in 7m 05s', checked: 12, critical: 1 },
  { task: 'Done in 2m 30s', checked: 10 },
);
const CLEAN = DONE.map((agent) => ({ ...agent, critical: 0, warnings: 0 }));

const SUPPLY: Finding = {
  id: 'supply',
  severity: 'critical',
  title: 'totalSupply can differ from the sum of balances',
  agent: 'prover',
  place: 'Token.sol:204',
  time: 'now',
  text: 'Burn lowers a balance but not totalSupply when the amount equals the full balance. Found by checking 12,000 random sequences of mint, transfer and burn.',
};
const MINT: Finding = {
  id: 'mint',
  severity: 'warning',
  title: 'Owner can mint without a cap',
  agent: 'auditor',
  place: 'Token.sol:31',
  time: 'now',
  text: 'mint has onlyOwner but no maximum supply, so the owner can dilute every holder at any time.',
};
const LOOP: Finding = {
  id: 'loop',
  severity: 'note',
  title: 'Loop reads storage on every pass',
  agent: 'gas',
  place: 'Pool.sol:61',
  time: '5s',
  text: 'Reading rewards.length once before the loop saves about 2,100 gas per pass.',
};
const TRANSFER: Finding = {
  id: 'transfer',
  severity: 'warning',
  title: 'Return value of transfer is not checked',
  agent: 'fuzzer',
  place: 'Token.sol:88',
  time: '8s',
  text: 'A token that returns false instead of reverting leaves the pool believing the transfer happened.',
};
const ORACLE: Finding = {
  id: 'oracle',
  severity: 'critical',
  title: 'Anyone can call setOracle',
  agent: 'auditor',
  place: 'Oracle.sol:17',
  time: '12s',
  text: 'setOracle has no access modifier, so any account can point prices at its own contract.',
};

const FEED = [SUPPLY, MINT, LOOP, TRANSFER];
const OPENED_FEED = [SUPPLY, MINT, LOOP];
const DONE_FEED = [SUPPLY, MINT, LOOP, TRANSFER, ORACLE];

const box = (content: string) => `<div style="width: 600px;">${content}</div>`;

/** Open a finding, then Dismiss it. */
export const Playground: StoryObj = {
  render: () => {
    const props = {
      agents: CHECKING,
      findings: FEED,
      drop(this: { findings: Finding[] }, id: string) {
        this.findings = this.findings.filter((f) => f.id !== id);
      },
    };
    return {
      props,
      template: box(`<section dsAgentFindings [agents]="agents" [findings]="findings" (dismiss)="drop($event)">${ICONS}</section>`),
    };
  },
};

/** Figma's Checking: halfway, four findings so far. */
export const Checking: StoryObj = {
  render: () => ({
    props: { agents: CHECKING, findings: FEED },
    template: box(`<section dsAgentFindings [agents]="agents" [findings]="findings">${ICONS}</section>`),
  }),
};

/** Figma's Finding opened: what Prover found, Open in editor and Dismiss. */
export const FindingOpened: StoryObj = {
  render: () => ({
    props: { agents: OPENED, findings: OPENED_FEED },
    template: box(`<section dsAgentFindings [agents]="agents" [findings]="findings" openFinding="supply">${ICONS}</section>`),
  }),
};

/** Figma's Done with findings: every finding, most severe first. */
export const DoneWithFindings: StoryObj = {
  render: () => ({
    props: { agents: DONE, findings: DONE_FEED },
    template: box(`<section dsAgentFindings [agents]="agents" [findings]="findings">${ICONS}</section>`),
  }),
};

/** Figma's Clean: all checks passed. */
export const Clean: StoryObj = {
  render: () => ({
    props: { agents: CLEAN },
    template: box(`<section dsAgentFindings [agents]="agents">${ICONS}</section>`),
  }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], opened: OPENED, openedFeed: OPENED_FEED, clean: CLEAN },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 40px; align-items: start;">
          <section dsAgentFindings [agents]="opened" [findings]="openedFeed" openFinding="supply" [labels]="{ title: 'Verification (' + scheme + ')', agents: 'Agents (' + scheme + ')' }">${ICONS}</section>
          <section dsAgentFindings [agents]="clean" [labels]="{ title: 'Verification (' + scheme + ', clean)', agents: 'Agents (' + scheme + ', clean)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
