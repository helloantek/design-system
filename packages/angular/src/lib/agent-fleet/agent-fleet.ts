import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, Injector, TemplateRef, afterNextRender, afterRenderEffect, computed, contentChildren, inject, input, model, output, signal } from '@angular/core';
import { fleetPaths, fleetRollup, measureFleetLinks, sameFleetLinks, type FleetLinks } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsSpinner } from '../spinner/spinner';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCloseLineHidden, riTeamLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-fleet*); this component renders ds-react's AgentFleet markup.

/** Where an agent stands: it runs, it is done, it failed or it waits for you. */
export type AgentFleetStatus = 'running' | 'done' | 'failed' | 'needs-you';

/** A tool an agent uses, shown as a 12 px logo. */
export interface AgentFleetTool {
  /** Its name, read out instead of the logo: "Slack". */
  label: string;
  /** Its logo: the name of an `<ng-template dsAgentFleetIcon>`. */
  icon: string;
}

/** A sub-agent a lead agent started. */
export interface AgentFleetSubAgent {
  id: string;
  name: string;
  /** Its model: "Sonnet 5.5". */
  model?: string;
  /** Its logo: the name of an `<ng-template dsAgentFleetIcon>`. */
  icon?: string;
  status: AgentFleetStatus;
  tools?: AgentFleetTool[];
  /** What it works on, on one line. */
  task?: string;
  /** A short note under the task: "3 tasks", "Certificate expired". */
  note?: string;
  /** What it cost so far: "$0.09". */
  cost?: string;
  /** How long it ran: "4m 00s". */
  time?: string;
}

/** A lead agent; its footer sums up its sub-agents. */
export interface AgentFleetAgent extends AgentFleetSubAgent {
  subAgents?: AgentFleetSubAgent[];
}

/** The connectors from an opened agent to its sub-agents (see `measureFleetLinks` in `@helloantek/ds-core`). */
export type AgentFleetLinks = FleetLinks;

export interface AgentFleetLabels {
  title: string;
  agents: (count: number) => string;
  subAgents: (count: number) => string;
  running: (count: number) => string;
  needYou: (count: number) => string;
  failed: (count: number) => string;
  runningOf: (running: number, total: number) => string;
  allDone: (total: number) => string;
  status: Record<AgentFleetStatus, string>;
  /** The name of an opened agent's list of sub-agents. */
  subAgentsOf: (agent: string) => string;
  resolve: string;
  review: string;
  emptyTitle: string;
  emptyText: string;
}

const LABELS: AgentFleetLabels = {
  title: 'Fleet',
  agents: (n) => `${n} ${n === 1 ? 'agent' : 'agents'}`,
  subAgents: (n) => `${n} ${n === 1 ? 'sub-agent' : 'sub-agents'}`,
  running: (n) => `${n} running`,
  needYou: (n) => `${n} ${n === 1 ? 'needs' : 'need'} you`,
  failed: (n) => `${n} failed`,
  runningOf: (r, t) => `${r} of ${t} running`,
  allDone: (t) => `All ${t} done`,
  status: { running: 'Running', done: 'Done', failed: 'Failed', 'needs-you': 'Needs you' },
  subAgentsOf: (agent) => `${agent}’s sub-agents`,
  resolve: 'Resolve',
  review: 'Review',
  emptyTitle: 'No agents running',
  emptyText: 'Agents you start show up here with their sub-agents.',
};

/** What a lead agent's footer says about its sub-agents (see `fleetRollup` in `@helloantek/ds-core`). */
export function agentFleetRollup(agent: AgentFleetAgent, labels: Pick<AgentFleetLabels, 'needYou' | 'failed' | 'runningOf' | 'allDone'> = LABELS) {
  return fleetRollup(agent.subAgents ?? [], labels);
}

/** A logo, in `currentColor`: `<ng-template dsAgentFleetIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentFleetIcon]' })
export class DsAgentFleetIcon {
  /** The name agents and tools give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentFleetIcon' });
  readonly template = inject(TemplateRef);
}

// The status in the head (14 px) and the footer (12 px): a dashed amber ring, a red cross, a green check or the Spinner.
const HEAD_MARK = `@if (agent.status === 'running') {<span dsSpinner decorative class="ds-agent-fleet__spinner"></span>} @else {<span aria-hidden="true" [class]="'ds-agent-fleet__mark ds-agent-fleet__mark--' + agent.status">@if (agent.status === 'done') {${riCheckLineHidden}} @else if (agent.status === 'failed') {${riCloseLineHidden}}</span>}`;
const FOOT_MARK = `@if (foot.status === 'running') {<span dsSpinner decorative class="ds-agent-fleet__spinner"></span>} @else {<span aria-hidden="true" [class]="'ds-agent-fleet__mark ds-agent-fleet__mark--' + foot.status + ' ds-agent-fleet__mark--sm'">@if (foot.status === 'done') {${riCheckLineHidden}} @else if (foot.status === 'failed') {${riCloseLineHidden}}</span>}`;

/**
 * Figma pattern "Agent Fleet" (`<section dsAgentFleet>`): several lead agents side by side, each summing up its
 * sub-agents: their status, task, tools, cost and time. Open an agent to see its sub-agents beside it, linked to it;
 * a failed one offers Resolve, one that needs you Review. Logos are named templates.
 *
 *     <section dsAgentFleet [agents]="agents" cost="$4.80" (resolve)="resolve($event)">
 *       <ng-template dsAgentFleetIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentFleet]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton, DsSpinner],
  host: {
    '[class]': "'ds-agent-fleet' + (lead() ? ' ds-agent-fleet--opened' : '')",
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.agents]': 'null',
    '[attr.cost]': 'null',
    '[attr.opened]': 'null',
    '[attr.labels]': 'null',
    '(keydown)': 'onKeyDown($event)',
  },
  template: `
    <ng-template #iconOf let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <ng-template #card let-agent let-parent="parent">
      @let foot = footOf(agent, parent);
      <div class="ds-agent-fleet__head">
        <span class="ds-agent-fleet__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: agent.icon }" /></span>
        <span class="ds-agent-fleet__who">
          @if (!parent && agent.subAgents?.length) {
            <button type="button" [id]="id + '-a-' + agent.id" class="ds-agent-fleet__name" [attr.aria-expanded]="lead()?.id === agent.id" [attr.aria-controls]="lead()?.id === agent.id ? id + '-subs' : null" (click)="toggle(agent.id)">{{ agent.name }}</button>
          } @else {
            <span class="ds-agent-fleet__name">{{ agent.name }}</span>
          }
          @if (agent.model !== undefined) {
            <span class="ds-agent-fleet__model">{{ agent.model }}</span>
          }
        </span>
        <span [class]="'ds-agent-fleet__status ds-agent-fleet__status--' + agent.status">${HEAD_MARK}{{ statusOf(agent) }}</span>
      </div>
      @if (agent.task !== undefined || agent.tools?.length) {
        <p class="ds-agent-fleet__task">@if (agent.tools?.length) {<span class="ds-agent-fleet__tools" role="img" [attr.aria-label]="toolNames(agent)">@for (tool of agent.tools; track tool.label) {<span class="ds-agent-fleet__tool"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: tool.icon }" /></span>}</span>}@if (agent.task !== undefined) {<span class="ds-agent-fleet__label">{{ agent.task }}</span>}</p>
      }
      @if (foot !== undefined || agent.cost !== undefined || agent.time !== undefined) {
        <p [class]="'ds-agent-fleet__footer' + (foot ? ' ds-agent-fleet__footer--' + foot.status : '')">@if (foot) {${FOOT_MARK}<span class="ds-agent-fleet__note">{{ foot.note }}</span>}@if (agent.cost !== undefined) {<span class="ds-agent-fleet__cost">{{ agent.cost }}</span>}@if (agent.time !== undefined) {<span class="ds-agent-fleet__time">· {{ agent.time }}</span>}</p>
      }
      @if (parent && agent.status === 'failed') {
        <div class="ds-agent-fleet__actions"><button dsButton variant="outline" size="sm" (click)="answer(resolve, agent.id, parent.id)">{{ t().resolve }}</button></div>
      } @else if (parent && agent.status === 'needs-you') {
        <div class="ds-agent-fleet__actions"><button dsButton size="sm" (click)="answer(review, agent.id, parent.id)">{{ t().review }}</button></div>
      }
    </ng-template>
    <header class="ds-agent-fleet__header">
      ${riTeamLineHidden}
      <h3 class="ds-agent-fleet__title" [id]="id + '-title'">{{ t().title }}</h3>
      <p class="ds-agent-fleet__summary">
        <span>{{ total() }}</span>
        @if (counts().running > 0) {
          <span class="ds-agent-fleet__running">{{ t().running(counts().running) }}</span>
        }
        @if (counts().needs > 0) {
          <span class="ds-agent-fleet__needs">{{ t().needYou(counts().needs) }}</span>
        }
        @if (cost() !== undefined) {
          <span class="ds-agent-fleet__total">{{ cost() }}</span>
        }
      </p>
    </header>
    @if (agents().length === 0) {
      <div class="ds-agent-fleet__empty">
        ${riTeamLineHidden}
        <p class="ds-agent-fleet__empty-title">{{ t().emptyTitle }}</p>
        <p>{{ t().emptyText }}</p>
      </div>
    } @else {
      <div class="ds-agent-fleet__body">
        <ul class="ds-agent-fleet__agents">
          @for (agent of agents(); track agent.id) {
            <li [class]="'ds-agent-fleet__agent ds-agent-fleet__agent--' + agent.status + (lead()?.id === agent.id ? ' ds-agent-fleet__agent--open' : lead() ? ' ds-agent-fleet__agent--dimmed' : '')" [attr.data-agent]="agent.id">
              <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: agent, parent: null }" />
            </li>
          }
        </ul>
        @if (lead(); as open) {
          <div class="ds-agent-fleet__links" aria-hidden="true">
            @if (links(); as l) {
              <svg [attr.width]="l.width" height="100%" fill="none">
                @for (d of paths(); track d) {
                  <path [attr.d]="d" />
                }
                <circle cx="0" [attr.cy]="l.from" r="3.5" />
              </svg>
            }
          </div>
          <ul class="ds-agent-fleet__subs" [id]="id + '-subs'" [attr.aria-label]="t().subAgentsOf(open.name)">
            @for (sub of open.subAgents; track sub.id) {
              <li [class]="'ds-agent-fleet__agent ds-agent-fleet__agent--' + sub.status" [attr.data-sub-agent]="sub.id">
                <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: sub, parent: open }" />
              </li>
            }
          </ul>
        }
      </div>
    }
  `,
})
export class DsAgentFleet {
  /** The lead agents, each with its sub-agents. */
  readonly agents = input<AgentFleetAgent[]>([]);
  /** What the fleet cost so far: "$4.80". */
  readonly cost = input<string | undefined>(undefined);
  /** The agent opened to its sub-agents (its id). */
  readonly opened = model<string | null>(null);
  readonly labels = input<Partial<Omit<AgentFleetLabels, 'status'>> & { status?: Partial<AgentFleetLabels['status']> }>({});

  /** A failed sub-agent's Resolve. */
  readonly resolve = output<{ subAgent: string; agent: string }>();
  /** Review what a sub-agent that needs you asks for. */
  readonly review = output<{ subAgent: string; agent: string }>();

  protected readonly id = uniqueId('ds-agent-fleet');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly destroy = inject(DestroyRef);
  private readonly iconTemplates = contentChildren(DsAgentFleetIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<AgentFleetLabels>(() => {
    const l = this.labels();
    return { ...LABELS, ...l, status: { ...LABELS.status, ...l.status } };
  });
  protected readonly lead = computed(() => this.agents().find((agent) => agent.id === this.opened() && (agent.subAgents?.length ?? 0) > 0));
  private readonly subs = computed(() => this.agents().flatMap((agent) => agent.subAgents ?? []));
  protected readonly total = computed(() => {
    const t = this.t(), subs = this.subs().length;
    return t.agents(this.agents().length) + (subs > 0 ? ` · ${t.subAgents(subs)}` : '');
  });
  protected readonly counts = computed(() => {
    const all = [...this.agents(), ...this.subs()];
    return { running: all.filter((a) => a.status === 'running').length, needs: all.filter((a) => a.status === 'needs-you').length };
  });

  protected readonly links = signal<FleetLinks | null>(null);
  protected readonly paths = computed(() => {
    const links = this.links();
    return links ? fleetPaths(links) : [];
  });

  constructor() {
    // The connectors follow the opened agent and the sub-agents' heights.
    afterRenderEffect(() => {
      this.lead();
      this.agents();
      this.measure();
    });
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(this.host);
      this.destroy.onDestroy(() => observer.disconnect());
    });
  }

  private measure() {
    const lead = this.lead();
    const next = lead ? measureFleetLinks(this.host.querySelector('.ds-agent-fleet__links'), this.host.querySelector(`[data-agent="${lead.id}"]`), this.host.querySelectorAll('[data-sub-agent]')) : null;
    if (!sameFleetLinks(this.links(), next)) this.links.set(next);
  }

  protected footOf(agent: AgentFleetSubAgent, parent: AgentFleetAgent | null): { status: AgentFleetStatus; note: string } | undefined {
    const rollup = parent ? undefined : agentFleetRollup(agent, this.t());
    return rollup ?? (agent.note !== undefined ? { status: agent.status, note: agent.note } : undefined);
  }

  protected statusOf(agent: AgentFleetSubAgent) {
    return this.t().status[agent.status];
  }

  protected toolNames(agent: AgentFleetSubAgent) {
    return (agent.tools ?? []).map((tool) => tool.label).join(', ');
  }

  protected toggle(id: string) {
    this.opened.set(this.opened() === id ? null : id);
  }

  // Escape closes the opened agent and puts focus back on it; so does an answer (Resolve, Review) whose button goes.
  protected onKeyDown(event: KeyboardEvent) {
    const lead = this.lead();
    if (event.key !== 'Escape' || !lead) return;
    event.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur();
    this.opened.set(null);
    this.refocus(lead.id);
  }

  protected answer(out: { emit: (value: { subAgent: string; agent: string }) => void }, subAgent: string, agent: string) {
    out.emit({ subAgent, agent });
    this.refocus(agent);
  }

  private refocus(agent: string) {
    afterNextRender(
      () => {
        if (!this.host.contains(document.activeElement)) this.host.querySelector<HTMLElement>(`[id="${this.id}-a-${agent}"]`)?.focus();
      },
      { injector: this.injector },
    );
  }
}
