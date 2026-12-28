import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';
import { DsEvalScorecard, type EvalFact, type EvalMetric } from './eval-scorecard';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8136-17029';

interface EvalSample {
  done?: number;
  remaining?: string;
  score?: number;
  delta?: number;
  metrics?: EvalMetric[];
  facts?: EvalFact[];
  estimate?: string;
}
const metric = (id: string, name: string, passMark: number, score: number, delta?: number): EvalMetric => ({ id, name, passMark, score, delta });

const PASSED: EvalSample = {
  score: 87,
  delta: 2,
  metrics: [metric('accuracy', 'Accuracy', 85, 91, 3), metric('faithfulness', 'Faithfulness', 85, 88, 1), metric('tone', 'Tone', 80, 83, 2), metric('refusals', 'Refusals right', 90, 96, 0)],
  facts: [{ text: 'p95 latency 2.1 s', change: { text: '−0.3 s', better: true } }, { text: '$1.84' }],
};
const REGRESSED: EvalSample = {
  score: 84,
  delta: -1,
  metrics: [
    metric('accuracy', 'Accuracy', 85, 90, 2),
    metric('faithfulness', 'Faithfulness', 85, 87, 0),
    {
      ...metric('tone', 'Tone', 80, 74, -9),
      failing: 26,
      cases: [
        { id: '#041', title: 'Refund after 30 days', detail: 'Expected an apology and the policy, got “That is not possible.”' },
        { id: '#118', title: 'Cancel my plan', detail: 'Expected an apology for the double charge, got a refund link only' },
        { id: '#173', title: 'Where is my order?', detail: 'Expected to own the delay, got “Please ask the courier.”' },
      ],
    },
  ],
};
const RUNNING: EvalSample = {
  done: 64,
  remaining: 'about 4 min left',
  metrics: [metric('accuracy', 'Accuracy', 85, 90), metric('faithfulness', 'Faithfulness', 85, 87), metric('tone', 'Tone', 80, 81)],
};
const EMPTY: EvalSample = { estimate: '200 cases in the set · about 6 min · about $1.80' };

type SupportEvalState = 'running' | 'passed' | 'regressed' | 'empty';
/** Figma's states of the eval. */
const STATES: Record<SupportEvalState, EvalSample> = { running: RUNNING, passed: PASSED, regressed: REGRESSED, empty: EMPTY };
const card = (s: string, extra = '') => `
  <section dsEvalScorecard name="support-answers" version="v13" [cases]="200" [passMark]="85" baseline="v12" [done]="${s}.done" [remaining]="${s}.remaining" [score]="${s}.score" [delta]="${s}.delta" [metrics]="${s}.metrics ?? []" [facts]="${s}.facts ?? []" [estimate]="${s}.estimate" compareButton openCasesButton${extra}></section>`;

/** The eval live: Run eval works through the 200 cases in 4 s, then passes or regresses. */
@Component({
  selector: 'ds-live-eval',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsEvalScorecard, DsToggle, DsToggleGroup],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 16px;">
      ${card('now()', ' caseButtons (run)="done.set(0)" (stop)="reset()"')}
      <div style="display: flex; gap: 8px;">
        <div dsToggleGroup type="single" size="sm" variant="outline" aria-label="The result" [allowEmpty]="false" [value]="good() ? 'passes' : 'regresses'" (valueChange)="good.set($event === 'passes')">
          <button dsToggle value="regresses">Tone regresses</button>
          <button dsToggle value="passes">Every metric passes</button>
        </div>
        <button dsButton variant="ghost" size="sm" (click)="reset()">Start over</button>
      </div>
    </div>
  `,
})
class LiveEval {
  protected readonly done = signal<number | undefined>(undefined);
  private readonly finished = signal(false);
  protected readonly good = signal(false);
  protected readonly now = computed<EvalSample>(() => {
    const done = this.done();
    const result = this.good() ? PASSED : REGRESSED;
    if (done === undefined) return this.finished() ? result : EMPTY;
    // The scores settle as the cases come in.
    const metrics = result.metrics!.map((m, i) => ({ ...m, score: Math.min(100, m.score + Math.round(((200 - done) / 200) * [6, -5, 9, 3][i])) }));
    const left = Math.ceil(((200 - done) / 200) * 6);
    return { done, remaining: left > 0 ? `about ${left} min left` : 'almost done', metrics };
  });

  constructor() {
    effect((onCleanup) => {
      const done = this.done();
      if (done === undefined) return;
      const timer = setTimeout(() => {
        if (done < 200) return this.done.set(done + 10);
        this.done.set(undefined);
        this.finished.set(true);
      }, 200);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected reset() {
    this.done.set(undefined);
    this.finished.set(false);
  }
}

const meta = {
  title: 'Patterns/Eval Scorecard',
  decorators: [moduleMetadata({ imports: [DsEvalScorecard, LiveEval] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Eval Scorecard** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsEvalScorecard>\` with the same markup and \`ds-eval-scorecard\` classes as the React EvalScorecard. With \`[done]\` it runs (\`(stop)\`), with \`[score]\` it has finished, with neither no eval has run yet (\`(run)\`). \`[metrics]\` have a score, a pass mark, a change and their failing cases. \`compareButton\` and \`openCasesButton\` show the footer's buttons (\`(compare)\`, \`(openCases)\`), \`caseButtons\` makes each failing case a button (\`(openCase)\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;


const story = (state: SupportEvalState): StoryObj => ({
  render: () => ({ props: { a: STATES[state] }, template: `<div style="width: 560px;">${card('a')}</div>` }),
});

/** Run the eval: the scores settle as the cases come in, then it passes or regresses. Fold and open the failing metric. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 560px;"><ds-live-eval /></div>` }),
};

/** Figma's Running: scores so far. */
export const Running = story('running');

/** Figma's Passed: every metric is above its mark. */
export const Passed = story('passed');

/** Figma's Failed: a metric below its mark lists its cases. */
export const Regressed = story('regressed');

/** Figma's Empty: no eval has run for this version. */
export const Empty = story('empty');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: STATES.passed, b: STATES.regressed },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
