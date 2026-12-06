import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, Injector, TemplateRef, afterNextRender, computed, contentChildren, inject, input, model, numberAttribute, output } from '@angular/core';
import { laneBlockPlace, laneHandoffs, lanesSummary, laneStatus, type LaneBlockStatus, type LaneStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riErrorWarningLineHidden, riLayoutColumnLineHidden, riRefreshLineLead } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-agent-lanes*); this component renders ds-react's AgentLanes markup.

/** Where a block stands: done, still running, waiting for you, or failed. */
export type AgentLaneBlockStatus = LaneBlockStatus;
/** Where a lane stands, from its blocks. */
export type AgentLaneStatus = LaneStatus;

/** A tool a block uses, shown as a 12 px icon. */
export interface AgentLaneTool {
  /** Its name, read out instead of the icon: "Notion". */
  label: string;
  /** Its icon: the name of an `<ng-template dsAgentLanesIcon>`. */
  icon: string;
}

/** A stretch of work on an agent's lane. */
export interface AgentLaneBlock {
  id: string;
  label: string;
  status: AgentLaneBlockStatus;
  /** When it started, in minutes ago. */
  start: number;
  /** When it ended, in minutes ago; none: it is still going (running, or waiting for you). */
  end?: number;
  /** The block it took over from (its id): a dashed hand-off links the two. */
  from?: string;
  tools?: AgentLaneTool[];
  /** What a block that needs you asks: opening it shows this with Approve and Reject. */
  question?: { title: string; text?: string };
}

/** An agent and its work over the last minutes. */
export interface AgentLane {
  id: string;
  name: string;
  /** Its model: "Opus 5.5". */
  model?: string;
  /** Its logo: the name of an `<ng-template dsAgentLanesIcon>`. */
  icon?: string;
  blocks: AgentLaneBlock[];
}

export interface AgentLanesLabels {
  title: string;
  running: (count: number) => string;
  needYou: (count: number) => string;
  failed: (count: number) => string;
  allIdle: string;
  /** The window, in the header: "Last 30m". */
  range: (minutes: number) => string;
  /** A tick on the time axis: "-25m". */
  tick: (minutesAgo: number) => string;
  now: string;
  /** What a lane says next to its agent's name (running says nothing). */
  status: Record<Exclude<AgentLaneStatus, 'running'>, string>;
  /** Read out on a running block's edge and a failed block's icon. */
  runningBlock: string;
  failedBlock: string;
  /** The name of a lane's list of blocks. */
  work: (agent: string) => string;
  approve: string;
  reject: string;
  retry: string;
}

const LABELS: AgentLanesLabels = {
  title: 'Agents',
  running: (n) => `${n} running`,
  needYou: (n) => `${n} ${n === 1 ? 'needs' : 'need'} you`,
  failed: (n) => `${n} failed`,
  allIdle: 'All idle',
  range: (m) => `Last ${m}m`,
  tick: (m) => `-${m}m`,
  now: 'now',
  status: { 'needs-you': 'Needs you', failed: 'Failed', idle: 'Idle' },
  runningBlock: 'Running',
  failedBlock: 'Failed',
  work: (agent) => `${agent}’s work`,
  approve: 'Approve',
  reject: 'Reject',
  retry: 'Retry',
};

/** What a block and its lane emit: `{ block, lane }`. */
export interface AgentLanesAnswer {
  block: string;
  lane: string;
}

/** An icon or logo, in `currentColor`: `<ng-template dsAgentLanesIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentLanesIcon]' })
export class DsAgentLanesIcon {
  /** The name lanes and tools give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentLanesIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Lanes" (`<section dsAgentLanes>`): several agents side by side on one time axis, a lane per
 * agent with its blocks of work over the last minutes, the hand-offs between them, what runs now, what waits for you
 * and what failed. Open a block that needs you to answer its question; Retry a failed one. Icons are named templates.
 *
 *     <section dsAgentLanes [lanes]="lanes" [(opened)]="opened" (approve)="approve($event.block)" (retry)="retry($event.block)">
 *       <ng-template dsAgentLanesIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentLanes]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsLeadingIcon],
  host: {
    class: 'ds-agent-lanes',
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.lanes]': 'null',
    '[attr.span]': 'null',
    '[attr.step]': 'null',
    '[attr.opened]': 'null',
    '[attr.labels]': 'null',
    '(keydown)': 'onKeyDown($event)',
  },
  template: `
    <ng-template #iconOf let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <header class="ds-agent-lanes__header">
      ${riLayoutColumnLineHidden}
      <h3 class="ds-agent-lanes__title" [id]="id + '-title'">{{ t().title }}</h3>
      <p class="ds-agent-lanes__summary">
        @if (summary().running > 0) {
          <span class="ds-agent-lanes__running">{{ t().running(summary().running) }}</span>
        }
        @if (summary().needs > 0) {
          <span class="ds-agent-lanes__needs">{{ t().needYou(summary().needs) }}</span>
        }
        @if (summary().failed > 0) {
          <span class="ds-agent-lanes__failed">{{ t().failed(summary().failed) }}</span>
        }
        @if (summary().running + summary().needs + summary().failed === 0) {
          <span>{{ t().allIdle }}</span>
        }
      </p>
      <span dsBadge>{{ t().range(span()) }}</span>
    </header>
    <div class="ds-agent-lanes__body">
      <div class="ds-agent-lanes__scale" aria-hidden="true">
        @for (tick of ticks(); track tick.ago) {
          <span class="ds-agent-lanes__tick" [style.left.%]="tick.left">{{ t().tick(tick.ago) }}</span>
        }
        <span dsBadge variant="tint" color="blue" class="ds-agent-lanes__now">{{ t().now }}</span>
      </div>
      <div class="ds-agent-lanes__grid" aria-hidden="true">
        @for (tick of ticks(); track tick.ago) {
          <span class="ds-agent-lanes__line" [style.left.%]="tick.left"></span>
        }
        <span class="ds-agent-lanes__line ds-agent-lanes__line--now"></span>
        @if (handoffs().length > 0) {
          <svg class="ds-agent-lanes__handoffs" [attr.viewBox]="'0 0 440 ' + lanes().length * 40" preserveAspectRatio="none">
            @for (d of handoffs(); track d) {
              <path [attr.d]="d" />
            }
          </svg>
        }
      </div>
      <ol class="ds-agent-lanes__lanes">
        @for (lane of rows(); track lane.id) {
          <li [id]="id + '-l-' + lane.id" [class]="'ds-agent-lanes__lane ds-agent-lanes__lane--' + lane.status" [attr.data-lane]="lane.id" tabindex="-1">
            <div class="ds-agent-lanes__agent">
              <span class="ds-agent-lanes__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: lane.icon }" /></span>
              <span class="ds-agent-lanes__who">
                <span class="ds-agent-lanes__top">
                  <span class="ds-agent-lanes__name">{{ lane.name }}</span>
                  @if (lane.status !== 'running') {
                    <span [class]="'ds-agent-lanes__status ds-agent-lanes__status--' + lane.status">{{ lane.statusText }}</span>
                  }
                </span>
                @if (lane.model !== undefined) {
                  <span class="ds-agent-lanes__model">{{ lane.model }}</span>
                }
              </span>
            </div>
            <ul class="ds-agent-lanes__track" [attr.aria-label]="t().work(lane.name)">
              @for (block of lane.blocks; track block.id) {
                <li [class]="'ds-agent-lanes__block ds-agent-lanes__block--' + block.status + (block.open ? ' ds-agent-lanes__block--opened' : '')" [attr.data-block]="block.id" [style.left.%]="block.left" [style.width.%]="block.width">
                  @if (block.status === 'failed') {
                    <span class="ds-agent-lanes__tools" role="img" [attr.aria-label]="t().failedBlock">${riErrorWarningLineHidden}</span>
                  } @else if (block.tools?.length) {
                    <span class="ds-agent-lanes__tools" role="img" [attr.aria-label]="block.toolNames">
                      @for (tool of block.tools; track tool.label) {
                        <span class="ds-agent-lanes__tool"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: tool.icon }" /></span>
                      }
                    </span>
                  }
                  @if (block.asks) {
                    <button type="button" [id]="id + '-b-' + block.id" class="ds-agent-lanes__label" [attr.aria-expanded]="block.open" [attr.aria-controls]="block.open ? id + '-q-' + block.id : null" (click)="opened.set(block.open ? null : block.id)">{{ block.label }}</button>
                  } @else {
                    <span class="ds-agent-lanes__label">{{ block.label }}</span>
                  }
                  @if (block.status === 'needs-you') {
                    <span dsBadge variant="tint" color="amber" class="ds-agent-lanes__ask">{{ t().status['needs-you'] }}</span>
                  }
                  @if (block.status === 'running' && block.reachesNow) {
                    <span class="ds-agent-lanes__edge" role="img" [attr.aria-label]="t().runningBlock"></span>
                  }
                  @if (block.status === 'failed') {
                    <button dsButton variant="outline" size="sm" class="ds-agent-lanes__retry" (click)="retry.emit({ block: block.id, lane: lane.id })">${riRefreshLineLead}{{ t().retry }}</button>
                  }
                  @if (block.open) {
                    <div class="ds-agent-lanes__question" [id]="id + '-q-' + block.id" role="group" [attr.aria-labelledby]="id + '-q-' + block.id + '-title'">
                      <p class="ds-agent-lanes__question-title" [id]="id + '-q-' + block.id + '-title'">{{ block.question?.title }}</p>
                      @if (block.question?.text !== undefined) {
                        <p class="ds-agent-lanes__question-text">{{ block.question?.text }}</p>
                      }
                      <div class="ds-agent-lanes__actions">
                        <button dsButton size="sm" (click)="answer(approve, block.id, lane.id)">{{ t().approve }}</button>
                        <button dsButton variant="outline" size="sm" (click)="answer(reject, block.id, lane.id)">{{ t().reject }}</button>
                      </div>
                    </div>
                  }
                </li>
              }
            </ul>
          </li>
        }
      </ol>
    </div>
  `,
})
export class DsAgentLanes {
  /** One lane per agent, top to bottom. */
  readonly lanes = input<AgentLane[]>([]);
  /** The minutes the time axis covers, up to now. */
  readonly span = input(30, { transform: (value: unknown) => numberAttribute(value, 30) });
  /** Minutes between two ticks. */
  readonly step = input(5, { transform: (value: unknown) => numberAttribute(value, 5) });
  /** The block that needs you whose question is open (its id). Two-way: `[(opened)]`. */
  readonly opened = model<string | null>(null);
  readonly labels = input<Partial<Omit<AgentLanesLabels, 'status'>> & { status?: Partial<AgentLanesLabels['status']> }>({});

  /** Answers to an opened block's question. */
  readonly approve = output<AgentLanesAnswer>();
  readonly reject = output<AgentLanesAnswer>();
  /** A failed block's Retry. */
  readonly retry = output<AgentLanesAnswer>();

  protected readonly id = uniqueId('ds-agent-lanes');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly iconTemplates = contentChildren(DsAgentLanesIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<AgentLanesLabels>(() => {
    const l = this.labels();
    return { ...LABELS, ...l, status: { ...LABELS.status, ...l.status } };
  });
  protected readonly summary = computed(() => lanesSummary(this.lanes()));
  protected readonly ticks = computed(() => {
    const span = this.span(), ticks: { ago: number; left: number }[] = [];
    for (let ago = span - this.step(); ago > 0; ago -= this.step()) ticks.push({ ago, left: ((span - ago) / span) * 100 });
    return ticks;
  });
  protected readonly handoffs = computed(() => laneHandoffs(this.lanes(), { span: this.span() }));
  protected readonly rows = computed(() => {
    const t = this.t(), span = this.span(), opened = this.opened();
    return this.lanes().map((lane) => {
      const status = laneStatus(lane.blocks);
      return {
        ...lane,
        status,
        statusText: status === 'running' ? '' : t.status[status],
        blocks: lane.blocks.map((block) => {
          const place = laneBlockPlace(block, span);
          const asks = block.status === 'needs-you' && block.question !== undefined;
          return { ...block, left: place.left, width: place.width, reachesNow: place.open, asks, open: asks && opened === block.id, toolNames: (block.tools ?? []).map((tool) => tool.label).join(', ') };
        }),
      };
    });
  });

  protected onKeyDown(event: KeyboardEvent) {
    const opened = this.opened();
    if (event.key !== 'Escape' || opened === null) return;
    const lane = this.lanes().find((l) => l.blocks.some((b) => b.id === opened));
    if (!lane) return;
    event.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur();
    this.opened.set(null);
    this.refocus(lane.id, opened);
  }

  protected answer(out: { emit: (value: AgentLanesAnswer) => void }, block: string, lane: string) {
    this.opened.set(null);
    out.emit({ block, lane });
    this.refocus(lane, block);
  }

  // Back to the block, or to its lane when the answer took the block's button away.
  private refocus(lane: string, block: string) {
    afterNextRender(
      () => {
        if (this.host.contains(document.activeElement) && document.activeElement !== document.body) return;
        (this.host.querySelector<HTMLElement>(`[id="${this.id}-b-${block}"]`) ?? this.host.querySelector<HTMLElement>(`[id="${this.id}-l-${lane}"]`))?.focus();
      },
      { injector: this.injector },
    );
  }
}
