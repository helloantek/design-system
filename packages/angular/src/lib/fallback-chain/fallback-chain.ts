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
  output,
  signal,
} from '@angular/core';
import { curvePath, fallbackMarks, fallbackOutcome, formatFallbackCost, formatFallbackTime, type FallbackStatus } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import {
  riArrowRightLineHidden,
  riChat3LineHidden,
  riCheckLineHidden,
  riCloseCircleLineHidden,
  riCloseLineHidden,
  riErrorWarningLineHidden,
  riGitForkLineHidden,
  riRefreshLineLead,
} from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-fallback-chain*); this component renders ds-react's FallbackChain markup.

export type { FallbackStatus };

/** A model in the fallback order. */
export interface FallbackModel {
  id: string;
  name: string;
  /** Who serves it ("AWS Bedrock"). */
  provider?: string;
  /** Its logo: the name of an `<ng-template dsFallbackChainIcon>`. */
  icon?: string;
  status: FallbackStatus;
  /** Seconds it took, or has taken so far. */
  time?: number;
  /** Dollars it cost. */
  cost?: number;
  /** Why it failed: "Rate limited · 429". */
  error?: string;
}

export interface FallbackChainLabels {
  request: string;
  response: string;
  models: string;
  trying: (index: number, count: number) => string;
  answered: string;
  failed: string;
  waitingResponse: string;
  tryingModel: string;
  nextIfNeeded: string;
  notNeeded: string;
  tokens: (count: number) => string;
  noResponse: string;
  allFailed: (failed: number, count: number) => string;
  failedNote: string;
  retry: string;
  none: string;
  /** Read out with the order badge: "Model 1". */
  order: (index: number) => string;
}

const LABELS: FallbackChainLabels = {
  request: 'Request',
  response: 'Response',
  models: 'Fallback order',
  trying: (index, count) => `Trying model ${index} of ${count}`,
  answered: 'Answered',
  failed: 'Failed',
  waitingResponse: 'waiting',
  tryingModel: 'Trying…',
  nextIfNeeded: 'Next if needed',
  notNeeded: 'Not needed',
  tokens: (count) => `${count} tokens`,
  noResponse: 'No response',
  allFailed: (failed, count) => `${failed} of ${count} failed`,
  failedNote: 'No model answered. The request is kept and can run again.',
  retry: 'Retry',
  none: '–',
  order: (index) => `Model ${index}`,
};

const MARKS = 24;

interface Links {
  start: [number, number];
  left: { d: string; status: string }[];
  right: { d: string; status: string }[];
}

/** A logo, in `currentColor`: `<ng-template dsFallbackChainIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsFallbackChainIcon]' })
export class DsFallbackChainIcon {
  /** The name models give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsFallbackChainIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Fallback Chain" (`<section dsFallbackChain>`): one request finding a model that answers. The request
 * branches out to each model in its fallback order; the branch being tried is lit, a failed branch breaks off red
 * with its reason, and the model that answers runs on to the response. Each model shows its time and cost; the header
 * sums up the outcome, and Retry runs the request again when no model answered. Logos are named templates.
 *
 *     <section dsFallbackChain title="Summarize support ticket" route="openrouter/auto" [models]="models" (retry)="retry()">
 *       <ng-template dsFallbackChainIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsFallbackChain]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton, DsLeadingIcon, DsSpinner],
  host: {
    '[class]': "'ds-fallback-chain ds-fallback-chain--' + outcome().state",
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.title]': 'null',
    '[attr.route]': 'null',
    '[attr.models]': 'null',
    '[attr.responseTokens]': 'null',
    '[attr.timeout]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-fallback-chain__header">
      ${riGitForkLineHidden}
      <h3 class="ds-fallback-chain__title" [id]="id + '-title'">{{ title() }}</h3>
      <span class="ds-fallback-chain__outcome" role="status">
        @if (outcome().state === 'trying') {
          <span dsSpinner decorative></span>
        }
        @if (outcome().state === 'answered') {
          <span class="ds-fallback-chain__mark ds-fallback-chain__mark--answered" aria-hidden="true">${riCheckLineHidden}</span>
        }
        @if (outcome().state === 'failed') {
          <span class="ds-fallback-chain__mark ds-fallback-chain__mark--failed" aria-hidden="true">${riCloseLineHidden}</span>
        }
        <span>{{ outcomeLabel() }}</span>
      </span>
      <span class="ds-fallback-chain__time">{{ time(outcome().time) }}</span>
      <span class="ds-fallback-chain__cost">{{ cost(outcome().cost) }}</span>
    </header>
    <div class="ds-fallback-chain__body">
      <div class="ds-fallback-chain__flow">
        <svg class="ds-fallback-chain__links" aria-hidden="true">
          @if (links(); as l) {
            @for (link of l.right; track $index) {
              <path [attr.d]="link.d" [attr.class]="'ds-fallback-chain__link ds-fallback-chain__link--' + (link.status === 'answered' ? 'answered' : 'idle')" />
            }
            @for (link of l.left; track $index) {
              <path [attr.d]="link.d" [attr.class]="'ds-fallback-chain__link ds-fallback-chain__link--' + leftClass(link.status)" />
            }
            <circle [attr.cx]="l.start[0]" [attr.cy]="l.start[1]" r="3" class="ds-fallback-chain__dot" />
          }
        </svg>
        <div class="ds-fallback-chain__request">
          <span class="ds-fallback-chain__tile" aria-hidden="true">${riArrowRightLineHidden}</span>
          <span class="ds-fallback-chain__text">
            <span class="ds-fallback-chain__name">{{ t().request }}</span>
            @if (route()) {
              <code class="ds-fallback-chain__route">{{ route() }}</code>
            }
          </span>
        </div>
        <ol class="ds-fallback-chain__models" [attr.aria-label]="t().models">
          @for (model of models(); track model.id; let i = $index) {
            <li [class]="'ds-fallback-chain__model ds-fallback-chain__model--' + shown(model)" [attr.data-model]="model.id" [attr.data-status]="model.status">
              <span class="ds-fallback-chain__logo">
                <span class="ds-fallback-chain__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(model.icon ?? '') ?? null" /></span>
                <span class="ds-fallback-chain__order" role="img" [attr.aria-label]="t().order(i + 1)">{{ i + 1 }}</span>
              </span>
              <span class="ds-fallback-chain__text">
                <span class="ds-fallback-chain__name">{{ model.name }}</span>
                @if (model.provider) {
                  <span class="ds-fallback-chain__provider">{{ model.provider }}</span>
                }
                <span class="ds-fallback-chain__status">
                  @switch (shown(model)) {
                    @case ('failed') {
                      <span class="ds-fallback-chain__reason">{{ model.error ?? t().failed }}</span>
                    }
                    @case ('trying') {
                      <span dsSpinner size="sm" decorative></span>
                      <span>{{ t().tryingModel }}</span>
                    }
                    @case ('answered') {
                      <span>{{ t().answered }}</span>
                    }
                    @case ('skipped') {
                      <span>{{ t().notNeeded }}</span>
                    }
                    @default {
                      <span>{{ t().nextIfNeeded }}</span>
                    }
                  }
                </span>
              </span>
              <span class="ds-fallback-chain__numbers">
                <span class="ds-fallback-chain__seconds">{{ model.time !== undefined ? time(model.time) : t().none }}</span>
                <span>{{ model.cost !== undefined ? cost(model.cost) : t().none }}</span>
              </span>
              <span class="ds-fallback-chain__bar" aria-hidden="true"><span class="ds-fallback-chain__fill" [style.width]="fill(model)"></span></span>
            </li>
          }
        </ol>
        <div class="ds-fallback-chain__response">
          <span class="ds-fallback-chain__tile" aria-hidden="true">
            @if (outcome().state === 'failed') {
              ${riCloseCircleLineHidden}
            } @else {
              ${riChat3LineHidden}
            }
          </span>
          <span class="ds-fallback-chain__text">
            <span class="ds-fallback-chain__name">{{ outcome().state === 'failed' ? t().noResponse : t().response }}</span>
            <span class="ds-fallback-chain__note">{{ note() }}</span>
          </span>
        </div>
      </div>
      @if (outcome().state === 'failed') {
        <div class="ds-fallback-chain__footer">
          ${riErrorWarningLineHidden}
          <p>{{ t().failedNote }}</p>
          <button dsButton variant="outline" size="sm" (click)="retry.emit()">${riRefreshLineLead}{{ t().retry }}</button>
        </div>
      }
    </div>
  `,
})
export class DsFallbackChain {
  /** What the request does: "Summarize support ticket". */
  readonly title = input.required<string>();
  /** Where the request was sent: "openrouter/auto". */
  readonly route = input<string>();
  /** The models in fallback order. */
  readonly models = input.required<FallbackModel[]>();
  /** Tokens of the answer, once a model answered. */
  readonly responseTokens = input<number>();
  /** Seconds a model gets before the chain moves on: its time bar fills against it. */
  readonly timeout = input(5);
  readonly labels = input<Partial<FallbackChainLabels>>({});

  /** Run the request again, after no model answered. */
  readonly retry = output<void>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroy = inject(DestroyRef);
  protected readonly id = uniqueId('ds-fallback-chain');
  private readonly iconTemplates = contentChildren(DsFallbackChainIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed<FallbackChainLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly outcome = computed(() => fallbackOutcome(this.models()));
  protected readonly outcomeLabel = computed(() => {
    const { state, index } = this.outcome();
    const t = this.t();
    return state === 'answered' ? t.answered : state === 'failed' ? t.failed : state === 'trying' ? t.trying(index, this.models().length) : '';
  });
  protected readonly note = computed(() => {
    const t = this.t();
    const outcome = this.outcome();
    const tokens = this.responseTokens();
    if (outcome.state === 'failed') return t.allFailed(outcome.failed, this.models().length);
    return outcome.state === 'answered' && tokens !== undefined ? t.tokens(tokens) : t.waitingResponse;
  });
  protected readonly links = signal<Links | null>(null);

  constructor() {
    afterRenderEffect(() => {
      this.models();
      this.measure();
    });
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.measure());
      // The nodes change size when fonts load, the flow may not: watch both.
      const flow = this.host.querySelector('.ds-fallback-chain__flow');
      if (flow) observer.observe(flow);
      this.host.querySelectorAll('.ds-fallback-chain__request, .ds-fallback-chain__response, .ds-fallback-chain__model').forEach((node) => observer.observe(node));
      this.destroy.onDestroy(() => observer.disconnect());
    });
  }

  private measure() {
    const el = this.host.querySelector('.ds-fallback-chain__flow');
    const request = el?.querySelector('.ds-fallback-chain__request');
    const response = el?.querySelector('.ds-fallback-chain__response');
    if (!el || !request || !response) return;
    const origin = el.getBoundingClientRect();
    const box = (node: Element) => {
      const r = node.getBoundingClientRect();
      return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
    };
    const round = (v: number) => Math.round(v * 10) / 10;
    const q = box(request);
    const p = box(response);
    const start: [number, number] = [round(q.x + q.w + 2), round(q.y + q.h / 2)];
    const nodes = [...el.querySelectorAll('.ds-fallback-chain__model')];
    const next: Links = {
      start,
      left: nodes.map((node) => {
        const m = box(node);
        return { d: curvePath(start[0], start[1], round(m.x), round(m.y + m.h / 2)), status: node.getAttribute('data-status') ?? 'waiting' };
      }),
      right: nodes.map((node) => {
        const m = box(node);
        return { d: curvePath(round(m.x + m.w), round(m.y + m.h / 2), round(p.x), round(p.y + p.h / 2)), status: node.getAttribute('data-status') ?? 'waiting' };
      }),
    };
    if (JSON.stringify(this.links()) !== JSON.stringify(next)) this.links.set(next);
  }

  protected shown(model: FallbackModel) {
    return model.status === 'waiting' && this.outcome().state === 'answered' ? 'skipped' : model.status;
  }

  protected leftClass(status: string) {
    return ['answered', 'trying', 'failed'].includes(status) ? status : 'idle';
  }

  protected fill(model: FallbackModel) {
    return `calc((100% + 2px) * ${fallbackMarks(model.time, this.timeout(), MARKS) / MARKS})`;
  }

  protected time(seconds: number) {
    return formatFallbackTime(seconds);
  }

  protected cost(amount: number) {
    return formatFallbackCost(amount);
  }
}
