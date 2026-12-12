import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  contentChildren,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { DECISION_OTHER, measureDecisionLinks, sameDecisionLinks, type DecisionLinks } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowRightSLineIcon, riErrorWarningLineHidden, riGitForkLineHidden } from '../internal/remix';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-decision-tree*); this component renders ds-react's DecisionTree markup.

/** Where an option leads. */
export interface DecisionTreeOutcome {
  id: string;
  title: string;
  /** What it means: "$71.4k a year until 2028". */
  detail?: string;
  /** The agent would pick it. */
  pick?: boolean;
  /** Why it is risky: the outcome turns amber, and choosing it asks someone to sign it off. */
  risk?: string;
  /** Who signs a risky outcome off: the button's label ("Ask finance"). */
  escalate?: string;
  /** What happens once it is chosen. */
  result?: string;
}

/** An answer to the question. */
export interface DecisionTreeOption {
  id: string;
  title: string;
  /** Its icon: the name of an `<ng-template dsDecisionTreeIcon>`. */
  icon?: string;
  /** The agent would pick it. */
  pick?: boolean;
  /** The follow-up question its outcomes answer. */
  then?: string;
  outcomes?: DecisionTreeOutcome[];
  /** What happens once it is chosen, when it has no outcomes. */
  result?: string;
}

/** The agent asking, and what it asks. */
export interface DecisionTreeQuestion {
  risk?: string;
  agent: string;
  model?: string;
  /** The agent's logo: the name of an `<ng-template dsDecisionTreeIcon>`. */
  icon?: string;
  ask: string;
  context?: string;
}

/** What the person chose: an option, and one of its outcomes; or their own answer (`option: 'other'`). */
export interface DecisionTreeChoice {
  option: string;
  outcome?: string;
}

export interface DecisionTreeLabels {
  title: string;
  waiting: (count: number) => string;
  position: (index: number, count: number) => string;
  next: string;
  other: string;
  pick: string;
  hint: string;
  writeOwn: string;
  goWithPick: string;
  undo: string;
  nextDecision: string;
  pickAnother: string;
  ownNote: string;
  cancel: string;
  send: string;
  ownLabel: string;
}

const LABELS: DecisionTreeLabels = {
  title: 'Decisions',
  waiting: (count) => `${count} waiting for you`,
  position: (index, count) => `${index} of ${count}`,
  next: 'Next decision',
  other: 'Other…',
  pick: "Agent's pick",
  hint: 'Pick a branch, or the outcome you want.',
  writeOwn: 'Write my own',
  goWithPick: "Go with the agent's pick",
  undo: 'Undo',
  nextDecision: 'Next decision',
  pickAnother: 'Pick another',
  ownNote: 'Your answer goes to the agent as a new branch.',
  cancel: 'Cancel',
  send: 'Send to agent',
  ownLabel: 'Your answer',
};

/** The agent's pick: the option it picked, and its picked outcome. */
export function decisionPick(options: DecisionTreeOption[]): DecisionTreeChoice | null {
  const option = options.find((o) => o.pick);
  return option ? { option: option.id, outcome: option.outcomes?.find((o) => o.pick)?.id } : null;
}

/** An icon, in `currentColor`: `<ng-template dsDecisionTreeIcon="mail"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsDecisionTreeIcon]' })
export class DsDecisionTreeIcon {
  /** The name options and the question give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsDecisionTreeIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Decision Tree" (`<section dsDecisionTree>`): an agent asking a person to decide. The question sits on
 * the left with the agent, its risk and the context; the options branch out from it, each with a follow-up question
 * and the outcomes it leads to. The agent's pick is lit violet until the person chooses; then the chosen way is lit
 * blue and everything else fades. A risky outcome is amber and needs someone to sign it off; "Other…" lets the person
 * write their own answer, which goes back to the agent as a new branch. Icons are named templates.
 *
 *     <section dsDecisionTree [question]="question" [options]="options" [(choice)]="choice" (send)="send($event)">
 *       <ng-template dsDecisionTreeIcon="mail"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsDecisionTree]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsIcon],
  host: {
    '[class]': "state() ? 'ds-decision-tree ds-decision-tree--' + state() : 'ds-decision-tree'",
    '[attr.aria-labelledby]': 'id + "-title " + id + "-ask"',
    '[attr.question]': 'null',
    '[attr.options]': 'null',
    '[attr.waiting]': 'null',
    '[attr.index]': 'null',
    '[attr.count]': 'null',
    '[attr.choice]': 'null',
    '[attr.draft]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-decision-tree__header">
      ${riGitForkLineHidden}
      <h3 class="ds-decision-tree__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-decision-tree__waiting">{{ waiting() !== undefined ? t().waiting(waiting()!) : '' }}</span>
      @if (index() !== undefined && count() !== undefined) {
        <span class="ds-decision-tree__count">{{ t().position(index()!, count()!) }}</span>
        @if (index()! < count()!) {
          <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().next" (click)="next.emit()">${riArrowRightSLineIcon}</button>
        }
      }
    </header>
    <div class="ds-decision-tree__body">
      <div class="ds-decision-tree__tree">
        <svg class="ds-decision-tree__links" aria-hidden="true">
          @if (links(); as l) {
            <path class="ds-decision-tree__link" [attr.d]="l.base" />
            @if (l.lit) {
              <path [attr.class]="'ds-decision-tree__lit ds-decision-tree__lit--' + (choice() ? 'chosen' : 'pick')" [attr.d]="l.lit" />
            }
          }
        </svg>
        <div class="ds-decision-tree__question">
          @if (question().risk) {
            <span dsBadge variant="tint" color="amber" class="ds-decision-tree__risk">{{ question().risk }}</span>
          }
          <div class="ds-decision-tree__agent">
            <span class="ds-decision-tree__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(question().icon ?? '') ?? null" /></span>
            <span class="ds-decision-tree__agent-name">
              <strong>{{ question().agent }}</strong>
              @if (question().model) {
                <span>{{ question().model }}</span>
              }
            </span>
          </div>
          <p class="ds-decision-tree__ask" [id]="id + '-ask'">{{ question().ask }}</p>
          @if (question().context) {
            <p class="ds-decision-tree__context">{{ question().context }}</p>
          }
        </div>
        <ol class="ds-decision-tree__branches">
          @for (o of branches(); track o?.id ?? other; let i = $index) {
            <li class="ds-decision-tree__branch" [attr.data-option]="o?.id ?? other">
              <button type="button" [class]="optionClass(o)" [attr.aria-pressed]="choice()?.option === (o?.id ?? other)" (click)="toggleOption(o)">
                <span class="ds-decision-tree__number">{{ i + 1 }}</span>
                <span class="ds-decision-tree__option-text">
                  <span class="ds-decision-tree__option-top"
                    ><ng-container [ngTemplateOutlet]="icons().get(o?.icon ?? '') ?? null" /><span>{{ o ? o.title : t().other }}</span></span
                  >
                  @if (o?.pick) {
                    <span class="ds-decision-tree__pick">{{ t().pick }}</span>
                  }
                </span>
              </button>
              @if (o?.outcomes?.length) {
                <div class="ds-decision-tree__outcomes">
                  @if (o!.then) {
                    <span [class]="faded(choice()?.option === o!.id) ? 'ds-decision-tree__then ds-decision-tree__then--faded' : 'ds-decision-tree__then'">{{ o!.then }}</span>
                  }
                  <ul [class]="o!.then ? 'ds-decision-tree__list ds-decision-tree__list--then' : 'ds-decision-tree__list'">
                    @for (x of o!.outcomes; track x.id) {
                      <li>
                        <button type="button" [class]="outcomeClass(o!, x)" [attr.aria-pressed]="isChosen(o!, x)" [attr.data-outcome]="x.id" (click)="toggleOutcome(o!, x)">
                          <span class="ds-decision-tree__outcome-title">{{ x.title }}</span>
                          @if (x.detail) {
                            <span class="ds-decision-tree__detail">
                              @if (x.risk) {
                                ${riErrorWarningLineHidden}
                              }
                              <span>{{ x.detail }}</span>
                            </span>
                          }
                          @if (x.pick) {
                            <span class="ds-decision-tree__pick">{{ t().pick }}</span>
                          }
                        </button>
                      </li>
                    }
                  </ul>
                </div>
              }
              @if (!o && state() === 'writing') {
                <textarea class="ds-decision-tree__own" [attr.aria-label]="t().ownLabel" [value]="draft()" (input)="draft.set($any($event.target).value)">{{ draft() }}</textarea>
              }
            </li>
          }
        </ol>
      </div>
    </div>
    <footer [class]="state() === 'chosen' || state() === 'risky' ? 'ds-decision-tree__footer ds-decision-tree__footer--' + state() : 'ds-decision-tree__footer'">
      @switch (state()) {
        @case ('writing') {
          <p>{{ t().ownNote }}</p>
          <button dsButton variant="ghost" size="sm" (click)="choose(null)">{{ t().cancel }}</button>
          <button dsButton size="sm" (click)="send.emit(draft())">{{ t().send }}</button>
        }
        @case ('risky') {
          <p>{{ outcome()?.risk }}</p>
          <button dsButton variant="ghost" size="sm" (click)="choose(null)">{{ t().pickAnother }}</button>
          @if (outcome()?.escalate) {
            <button dsButton size="sm" (click)="escalate.emit(outcome()!.id)">{{ outcome()!.escalate }}</button>
          }
        }
        @case ('chosen') {
          <p>{{ outcome()?.result ?? option()?.result }}</p>
          <button dsButton variant="ghost" size="sm" (click)="choose(null)">{{ t().undo }}</button>
          <button dsButton variant="outline" size="sm" (click)="next.emit()">{{ t().nextDecision }}</button>
        }
        @default {
          <p>{{ t().hint }}</p>
          <button dsButton variant="outline" size="sm" (click)="choose({ option: other })">{{ t().writeOwn }}</button>
          <button dsButton size="sm" [disabled]="!pick()" (click)="choose(pick())">{{ t().goWithPick }}</button>
        }
      }
    </footer>
  `,
})
export class DsDecisionTree {
  readonly question = input.required<DecisionTreeQuestion>();
  readonly options = input.required<DecisionTreeOption[]>();
  /** Decisions waiting for the person, and which one this is. */
  readonly waiting = input<number>();
  readonly index = input<number>();
  readonly count = input<number>();
  /** What the person chose. */
  readonly choice = model<DecisionTreeChoice | null>(null);
  /** The person's own answer, while they write it. */
  readonly draft = model('');
  readonly labels = input<Partial<DecisionTreeLabels>>({});

  /** Send the person's own answer to the agent. */
  readonly send = output<string>();
  /** Ask someone to sign a risky outcome off. */
  readonly escalate = output<string>();
  /** Go on to the next decision. */
  readonly next = output<void>();

  protected readonly other = DECISION_OTHER;
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroy = inject(DestroyRef);
  protected readonly id = uniqueId('ds-decision-tree');
  private readonly iconTemplates = contentChildren(DsDecisionTreeIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed<DecisionTreeLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly branches = computed<(DecisionTreeOption | null)[]>(() => [...this.options(), null]);
  protected readonly pick = computed(() => decisionPick(this.options()));
  protected readonly option = computed(() => this.options().find((o) => o.id === this.choice()?.option));
  protected readonly outcome = computed(() => this.option()?.outcomes?.find((o) => o.id === this.choice()?.outcome));
  protected readonly state = computed(() => {
    const choice = this.choice();
    return choice?.option === DECISION_OTHER ? 'writing' : this.outcome()?.risk ? 'risky' : choice ? 'chosen' : null;
  });
  protected readonly links = signal<DecisionLinks | null>(null);

  constructor() {
    afterRenderEffect(() => {
      this.choice();
      this.options();
      this.measure();
    });
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.measure());
      // The nodes change size when fonts load, the tree may not: watch both.
      const tree = this.host.querySelector('.ds-decision-tree__tree');
      if (tree) observer.observe(tree);
      this.host.querySelectorAll('.ds-decision-tree__question, .ds-decision-tree__option, .ds-decision-tree__outcome, .ds-decision-tree__then').forEach((node) => observer.observe(node));
      this.destroy.onDestroy(() => observer.disconnect());
    });
  }

  private measure() {
    const next = measureDecisionLinks(this.host.querySelector('.ds-decision-tree__tree'), this.choice() ?? this.pick());
    if (!sameDecisionLinks(this.links(), next)) this.links.set(next);
  }

  protected faded(on: boolean) {
    return this.state() !== null && !on;
  }

  protected isChosen(o: DecisionTreeOption, x: DecisionTreeOutcome) {
    return this.choice()?.option === o.id && this.choice()?.outcome === x.id;
  }

  protected optionClass(o: DecisionTreeOption | null) {
    const chosen = this.choice()?.option === (o ? o.id : DECISION_OTHER);
    return [
      'ds-decision-tree__option',
      !o && 'ds-decision-tree__option--other',
      o?.pick && !this.choice() && 'ds-decision-tree__option--pick',
      chosen && 'ds-decision-tree__option--chosen',
      this.faded(chosen) && 'ds-decision-tree__option--faded',
    ]
      .filter(Boolean)
      .join(' ');
  }

  protected outcomeClass(o: DecisionTreeOption, x: DecisionTreeOutcome) {
    const on = this.isChosen(o, x);
    return [
      'ds-decision-tree__outcome',
      x.risk && 'ds-decision-tree__outcome--risk',
      x.pick && o.pick && !this.choice() && 'ds-decision-tree__outcome--pick',
      on && 'ds-decision-tree__outcome--chosen',
      this.faded(on) && 'ds-decision-tree__outcome--faded',
    ]
      .filter(Boolean)
      .join(' ');
  }

  protected choose(choice: DecisionTreeChoice | null) {
    this.choice.set(choice);
  }

  protected toggleOption(o: DecisionTreeOption | null) {
    const chosen = this.choice()?.option === (o ? o.id : DECISION_OTHER);
    this.choose(chosen ? null : o ? { option: o.id, outcome: o.outcomes?.length === 1 ? o.outcomes[0].id : o.outcomes?.find((x) => x.pick)?.id } : { option: DECISION_OTHER });
  }

  protected toggleOutcome(o: DecisionTreeOption, x: DecisionTreeOutcome) {
    this.choose(this.isChosen(o, x) ? null : { option: o.id, outcome: x.id });
  }
}
