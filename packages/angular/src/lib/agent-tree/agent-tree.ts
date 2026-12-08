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
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { measureTreeLinks, sameTreeLinks, treeAncestors, treeBelow, treeCost, treeFailed, treeRootFailure, treeTotals, type TreeLinks } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineHidden, riArrowRightSLineHidden, riCheckLineHidden, riCloseLineHidden, riNodeTreeHidden, riRefreshLineLead } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-tree*); this component renders ds-react's AgentTree markup.

export type AgentTreeStatus = 'running' | 'done' | 'failed' | 'needs-you' | 'idle';

/** An agent and the sub-agents it started. */
export interface AgentTreeAgent {
  id: string;
  name: string;
  /** The model it runs on ("Opus 5.5"). */
  model?: string;
  /** Its 14 px logo: the name of an `<ng-template dsAgentTreeIcon>`. */
  icon?: string;
  /** What it was asked to do, or why it failed. */
  task: string;
  status: AgentTreeStatus;
  /** What it spent itself, without its sub-agents; the card shows the branch's total. */
  cost?: number;
  /** How long it has run, already formatted ("1m 38s"). */
  time?: string;
  children?: AgentTreeAgent[];
}

export interface AgentTreeLabels {
  title: string;
  agents: (n: number) => string;
  running: (n: number) => string;
  needsYou: (n: number) => string;
  failed: (n: number) => string;
  allDone: string;
  money: (amount: number) => string;
  status: Record<AgentTreeStatus, string>;
  /** The fold toggle's name: how many sub-agents it shows or hides. */
  subAgents: (n: number) => string;
  /** A folded branch: "2 agents · $0.08". */
  folded: (agents: number, cost: string) => string;
  retry: string;
}

const LABELS: AgentTreeLabels = {
  title: 'Agents',
  agents: (n) => (n === 1 ? '1 agent' : `${n} agents`),
  running: (n) => `${n} running`,
  needsYou: (n) => `${n} needs you`,
  failed: (n) => `${n} failed`,
  allDone: 'All done',
  money: (amount) => `$${amount.toFixed(2)}`,
  status: { running: 'Running', done: 'Done', failed: 'Failed', 'needs-you': 'Needs you', idle: 'Not started' },
  subAgents: (n) => (n === 1 ? '1 sub-agent' : `${n} sub-agents`),
  folded: (agents, cost) => `${agents === 1 ? '1 agent' : `${agents} agents`} · ${cost}`,
  retry: 'Retry',
};

/** A logo, in `currentColor`: `<ng-template dsAgentTreeIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentTreeIcon]' })
export class DsAgentTreeIcon {
  /** The name agents give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentTreeIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Tree" (`<section dsAgentTree>`): who started whom. An orchestrator and its sub-agents as a live
 * tree, each card with its status, model, task, the cost of its branch and its time; a branch folds to one line with
 * what it hides. A failed sub-agent opens its branch and offers Retry. Logos are named templates.
 *
 *     <section dsAgentTree [root]="run" [(folded)]="folded" (retry)="retry($event)">
 *       <ng-template dsAgentTreeIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentTree]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton, DsLeadingIcon, DsSpinner],
  host: {
    class: 'ds-agent-tree',
    '[attr.aria-label]': 't().title',
    '[attr.root]': 'null',
    '[attr.folded]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #card let-agent let-isRoot="isRoot">
      <div
        [class]="'ds-agent-tree__agent' + (isRoot ? ' ds-agent-tree__agent--root' : '') + (agent.status === 'failed' ? ' ds-agent-tree__agent--failed' : '')"
        [attr.data-agent]="agent.id"
      >
        <div class="ds-agent-tree__head">
          <span class="ds-agent-tree__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(agent.icon ?? '') ?? null" /></span>
          <span class="ds-agent-tree__who">
            <span class="ds-agent-tree__name">{{ agent.name }}</span>
            @if (agent.model) {
              <span class="ds-agent-tree__model">{{ agent.model }}</span>
            }
          </span>
          @if (agent.status === 'running') {
            <span dsSpinner [label]="t().status.running" class="ds-agent-tree__spinner"></span>
          } @else {
            <span [class]="'ds-agent-tree__mark ds-agent-tree__mark--' + agent.status" role="img" [attr.aria-label]="statusLabel(agent)"
              >@if (agent.status === 'done') {${riCheckLineHidden}} @else if (agent.status === 'failed') {${riCloseLineHidden}}</span
            >
          }
        </div>
        <p class="ds-agent-tree__task">{{ agent.task }}</p>
        <div class="ds-agent-tree__footer">
          <span class="ds-agent-tree__cost">{{ t().money(cost(agent)) }}</span>
          @if (agent.time) {
            <span class="ds-agent-tree__time">· {{ agent.time }}</span>
          }
          @if (agent.children?.length) {
            <button
              type="button"
              class="ds-agent-tree__toggle"
              [attr.aria-expanded]="isOpen(agent)"
              [attr.aria-controls]="isOpen(agent) ? listId(agent.id) : null"
              [attr.aria-label]="t().subAgents(agent.children.length)"
              (click)="toggle(agent.id)"
            >
              {{ agent.children.length }}
              @if (isOpen(agent)) {
                ${riArrowDownSLineHidden}
              } @else {
                ${riArrowRightSLineHidden}
              }
            </button>
          }
        </div>
        @if (rootFailure(agent)) {
          <div class="ds-agent-tree__actions">
            <button dsButton variant="outline" size="sm" (click)="retry.emit(agent.id)">${riRefreshLineLead}{{ t().retry }}</button>
          </div>
        }
      </div>
    </ng-template>

    <ng-template #more let-agent>
      <button type="button" class="ds-agent-tree__more" aria-expanded="false" (click)="toggle(agent.id)">
        ${riArrowRightSLineHidden}{{ foldedLabel(agent) }}
      </button>
    </ng-template>

    <ng-template #branch let-agent>
      <li class="ds-agent-tree__branch">
        <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: agent, isRoot: false }" />
        @if (isOpen(agent)) {
          <div class="ds-agent-tree__subs">
            <div class="ds-agent-tree__rail" [attr.data-links]="agent.id" aria-hidden="true">
              @if (links()?.[agent.id]; as l) {
                <svg><path [attr.d]="l.d" /></svg>
              }
            </div>
            <ul class="ds-agent-tree__sublist" [id]="listId(agent.id)" [attr.aria-label]="agent.name">
              @for (child of agent.children; track child.id) {
                <ng-container [ngTemplateOutlet]="branch" [ngTemplateOutletContext]="{ $implicit: child }" />
              }
            </ul>
          </div>
        } @else if (agent.children?.length) {
          <ng-container [ngTemplateOutlet]="more" [ngTemplateOutletContext]="{ $implicit: agent }" />
        }
      </li>
    </ng-template>

    <div class="ds-agent-tree__header">
      ${riNodeTreeHidden}
      <span class="ds-agent-tree__title">{{ t().title }}</span>
      <span class="ds-agent-tree__counts">
        <span>{{ t().agents(totals().agents) }}</span>
        @if (totals().done) {
          <span class="ds-agent-tree__done">{{ t().allDone }}</span>
        } @else {
          @if (totals().running > 0) {
            <span class="ds-agent-tree__running">{{ t().running(totals().running) }}</span>
          }
          @if (totals().needsYou > 0) {
            <span class="ds-agent-tree__needs-you">{{ t().needsYou(totals().needsYou) }}</span>
          }
          @if (totals().failed > 0) {
            <span class="ds-agent-tree__failed">{{ t().failed(totals().failed) }}</span>
          }
        }
        <span class="ds-agent-tree__total">{{ t().money(totals().cost) }}</span>
      </span>
    </div>
    <div class="ds-agent-tree__body">
      <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: root(), isRoot: true }" />
      @if (isOpen(root())) {
        <div class="ds-agent-tree__links" [attr.data-links]="root().id" aria-hidden="true">
          @if (links()?.[root().id]; as l) {
            <svg>
              <path [attr.d]="l.d" />
              @if (l.dot; as dot) {
                <circle [attr.cx]="dot[0]" [attr.cy]="dot[1]" r="3.5" />
              }
            </svg>
          }
        </div>
        <ul class="ds-agent-tree__children" [id]="listId(root().id)" [attr.aria-label]="root().name">
          @for (child of root().children; track child.id) {
            <ng-container [ngTemplateOutlet]="branch" [ngTemplateOutletContext]="{ $implicit: child }" />
          }
        </ul>
      } @else if (root().children?.length) {
        <ng-container [ngTemplateOutlet]="more" [ngTemplateOutletContext]="{ $implicit: root() }" />
      }
    </div>
  `,
})
export class DsAgentTree {
  /** The orchestrator, with the sub-agents it started (and theirs). */
  readonly root = input.required<AgentTreeAgent>();
  /**
   * The folded branches (agent ids). Two-way: `[(folded)]`. A failed agent's branches open when the tree first shows
   * and again whenever an agent fails.
   */
  readonly folded = model<string[]>([]);
  readonly labels = input<Partial<AgentTreeLabels>>({});

  /** Retry, with the failed agent's id (shown on a failure none of its sub-agents caused). */
  readonly retry = output<string>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroy = inject(DestroyRef);
  protected readonly id = uniqueId('ds-agent-tree');
  private readonly iconTemplates = contentChildren(DsAgentTreeIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<AgentTreeLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, status: { ...LABELS.status, ...labels.status } };
  });
  protected readonly totals = computed(() => treeTotals(this.root()));
  private readonly failedKey = computed(() => treeFailed(this.root()).join('\n'));

  protected readonly links = signal<Record<string, TreeLinks> | null>(null);

  constructor() {
    // A failure opens every branch above it: when the tree first shows, and whenever an agent fails later.
    effect(() => {
      const key = this.failedKey();
      untracked(() => {
        const open = new Set(treeAncestors(this.root(), key ? key.split('\n') : []));
        const now = this.folded();
        const next = now.filter((agent) => !open.has(agent));
        if (next.length !== now.length) this.folded.set(next);
      });
    });
    // The connectors follow the cards' sizes and the folded branches.
    afterRenderEffect(() => {
      this.root();
      this.folded();
      this.measure();
    });
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(this.host);
      this.host.querySelectorAll('.ds-agent-tree__agent').forEach((card) => observer.observe(card));
      this.destroy.onDestroy(() => observer.disconnect());
    });
  }

  private measure() {
    const next = measureTreeLinks(this.host.querySelector('.ds-agent-tree__body'), this.root());
    if (!sameTreeLinks(this.links(), next)) this.links.set(next);
  }

  protected isOpen(agent: AgentTreeAgent) {
    return (agent.children?.length ?? 0) > 0 && !this.folded().includes(agent.id);
  }

  protected toggle(agent: string) {
    const now = this.folded();
    this.folded.set(now.includes(agent) ? now.filter((f) => f !== agent) : [...now, agent]);
  }

  protected statusLabel(agent: AgentTreeAgent) {
    return this.t().status[agent.status];
  }

  protected cost(agent: AgentTreeAgent) {
    return treeCost(agent);
  }

  protected rootFailure(agent: AgentTreeAgent) {
    return treeRootFailure(agent);
  }

  protected foldedLabel(agent: AgentTreeAgent) {
    const below = treeBelow(agent);
    return this.t().folded(below.agents, this.t().money(below.cost));
  }

  protected listId(agent: string) {
    return `${this.id}-subs-${agent}`;
  }
}
