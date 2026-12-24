import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsPreflightChecks, type PreflightCheck, type PreflightStatus } from './preflight-checks';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8091-14974';

const meta = {
  title: 'Patterns/Preflight Checks',
  decorators: [moduleMetadata({ imports: [DsPreflightChecks] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Preflight Checks** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsPreflightChecks>\` with the same markup and \`ds-preflight\` classes as the React PreflightChecks. Give it the \`subject\` and the \`[checks]\` (id, label, status, result, details); Run (\`(run)\`) waits until every check finished and none failed, a warning turns it into Run anyway, a failure offers Check again (\`(recheck)\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

type Start = 'checking' | 'passed' | 'warning' | 'failed';

const BASE: Omit<PreflightCheck, 'status'>[] = [
  { id: 'tests', label: 'Tests pass', result: '128 of 128' },
  { id: 'migrations', label: 'Migrations can be undone', result: '2 migrations' },
  { id: 'secrets', label: 'Secrets are set', result: '4 of 4' },
  { id: 'budget', label: 'Budget for this run', result: '$4.20 of $10' },
  { id: 'on-call', label: 'Someone is on call', result: 'Dana until 18:00' },
];

const FAILED_TESTS = ['invoice.test.ts › rounds VAT per line', 'invoice.test.ts › credit note keeps the total', 'refunds.test.ts › partial refund in EUR'];

/** The checks of each Figma state, as the React fixtures have them. */
function deployChecks(start: Start): PreflightCheck[] {
  const status: PreflightStatus[] =
    start === 'checking' ? ['passed', 'passed', 'running', 'waiting', 'waiting'] : start === 'warning' ? ['passed', 'passed', 'passed', 'warning', 'passed'] : start === 'failed' ? ['failed', 'passed', 'passed', 'passed', 'passed'] : ['passed', 'passed', 'passed', 'passed', 'passed'];
  return BASE.map((check, i) => {
    const c: PreflightCheck = { ...check, status: status[i] };
    if (start === 'warning' && check.id === 'budget') Object.assign(c, { result: '$9.10 of $10', details: ['Earlier runs this week used $7.80 to $9.40. This one may stop before it ends.'] });
    if (start === 'failed' && check.id === 'tests') Object.assign(c, { result: '3 failed', details: FAILED_TESTS, detailsAs: 'code' });
    return c;
  });
}

/** The React stories' DeployPreflight: Check again runs the checks again, Cancel starts over. */
class DeployPreflight {
  readonly checks = signal<PreflightCheck[]>([]);
  constructor(private readonly start: Start = 'checking') {
    this.checks.set(deployChecks(start));
  }
  recheck() {
    this.checks.set(deployChecks('checking'));
  }
  cancel() {
    this.checks.set(deployChecks(this.start));
  }
}

const card = (s: string) => `<section dsPreflightChecks subject="Deploy billing-api to production" [checks]="${s}.checks()" (recheck)="${s}.recheck()" (cancel)="${s}.cancel()"></section>`;
const story = (start: Start): StoryObj => ({
  render: () => ({ props: { s: new DeployPreflight(start) }, template: `<div style="width: 500px;">${card('s')}</div>` }),
});

/** Check again after a failure runs the checks again. */
export const Playground = story('failed');

/** Figma's Checking: the checks run one by one, Run waits. */
export const Checking = story('checking');

/** Figma's All clear: every check passed. */
export const AllClear = story('passed');

/** Figma's Warning: it may run anyway, with the reason in view. */
export const Warning = story('warning');

/** Figma's Failed: what failed, and Check again. */
export const Failed = story('failed');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new DeployPreflight('checking'), b: new DeployPreflight('failed'), c: new DeployPreflight('checking'), d: new DeployPreflight('failed') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">${card('c')}${card('d')}</div>
      </div>`,
  }),
};
