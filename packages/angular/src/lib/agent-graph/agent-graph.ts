import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, computed, contentChildren, inject, input, model } from '@angular/core';
import { graphDetailPlace, graphKeyTarget, graphLabelRoom, graphRoutes, graphTileHalf, graphTotals, pulseDash, roundedPath, routeLength, type PlacedNode, type Point } from '@helloantek/ds-core';
import { uniqueId } from '../internal/ids';
import { riCheckLine, riCloseLine, riGitForkLineHidden } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-graph*); this component renders ds-react's AgentGraph markup.

export type AgentGraphNodeKind = 'person' | 'agent' | 'tool';
export type AgentGraphStatus = 'running' | 'done' | 'needs-you' | 'failed' | 'idle';

/** A person, an agent or a tool, placed by its tile's centre in the graph. */
export interface AgentGraphNode {
  id: string;
  kind: AgentGraphNodeKind;
  name: string;
  /** An agent's model ("Opus 5.5"). */
  model?: string;
  /** Its logo: the name of an `<ng-template dsAgentGraphIcon>`. */
  icon?: string;
  /** The centre of its tile, in pixels from the graph's top left corner. */
  x: number;
  y: number;
  status?: AgentGraphStatus;
  /** The agent that leads the others: a larger tile. */
  lead?: boolean;
  /** What an agent did in the last minute, shown when it is clicked: its calls per tool and its cost. */
  detail?: { calls: { tool: string; count: number }[]; cost: number };
}

/** A link between two nodes; `from` is the caller. */
export interface AgentGraphLink {
  from: string;
  to: string;
  /** `'elbow'` (default) or `'corner'` (across, then down or up into `to`). */
  route?: 'elbow' | 'corner';
  /** A call running from `from` to `to`, or its answer coming back. */
  activity?: 'call' | 'answer';
  /** The link turns amber when the agent on it needs you, red when the call failed. */
  alert?: 'needs-you' | 'failed';
}

export interface AgentGraphLabels {
  title: string;
  agents: (n: number) => string;
  tools: (n: number) => string;
  callsPerMinute: (n: number) => string;
  needsYou: (n: number) => string;
  failed: (n: number) => string;
  money: (amount: number) => string;
  status: Record<AgentGraphStatus, string>;
  calls: (n: number) => string;
  lastMinute: string;
  legend: { call: string; answer: string; needsYou: string; failed: string };
  /** What a screen reader hears about a link. */
  link: (from: string, to: string, state: 'call' | 'answer' | 'needs-you' | 'failed' | null) => string;
  links: string;
}

const LABELS: AgentGraphLabels = {
  title: 'Agent graph',
  agents: (n) => (n === 1 ? '1 agent' : `${n} agents`),
  tools: (n) => (n === 1 ? '1 tool' : `${n} tools`),
  callsPerMinute: (n) => `${n} calls/min`,
  needsYou: (n) => `${n} needs you`,
  failed: (n) => `${n} failed`,
  money: (amount) => `$${amount.toFixed(2)}`,
  status: { running: 'Running', done: 'Done', 'needs-you': 'Needs you', failed: 'Failed', idle: 'Idle' },
  calls: (n) => (n === 1 ? '1 call' : `${n} calls`),
  lastMinute: 'Last minute',
  legend: { call: 'Call', answer: 'Answer', needsYou: 'Needs you', failed: 'Failed' },
  link: (from, to, state) =>
    `${from} to ${to}${state === 'call' ? ', calling' : state === 'answer' ? ', answering' : state === 'needs-you' ? ', needs you' : state === 'failed' ? ', failed' : ''}`,
  links: 'Links',
};

/** A logo, in `currentColor`: `<ng-template dsAgentGraphIcon="github"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentGraphIcon]' })
export class DsAgentGraphIcon {
  /** The name nodes give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentGraphIcon' });
  readonly template = inject(TemplateRef);
}

const NODE_INNER = `
  <span class="ds-agent-graph__tile" aria-hidden="true"
    ><ng-container [ngTemplateOutlet]="icons().get(node.icon ?? '') ?? null" />@if (mark(node); as m) {<span
        [class]="'ds-agent-graph__mark ds-agent-graph__mark--' + m"
        >@if (m === 'done') {${riCheckLine}} @else {${riCloseLine}}</span
      >}</span
  >
  <span class="ds-agent-graph__name">{{ node.name }}</span>
  @if (node.model) {
    <span class="ds-agent-graph__model">{{ node.model }}</span>
  }
  @if (node.status && node.status !== 'idle') {
    <span class="ds-agent-graph__sr">, {{ t().status[node.status] }}</span>
  }
`;

/**
 * Figma pattern "Agent Graph" (`<section dsAgentGraph>`): agents and the tools they call as a living network, routed
 * like a circuit with rounded corners. A call runs along its link as a short blue stroke and its answer comes back
 * green; an agent at work has a soft pulse around it, one that needs you is ringed amber and its link turns amber, a
 * failed call turns its link red. Clicking an agent shows its calls in the last minute and its cost; arrow keys move
 * between agents, Escape closes. Logos are named templates.
 *
 *     <section dsAgentGraph [nodes]="nodes" [links]="links" [callsPerMinute]="34" [cost]="0.29" [(selected)]="agent">
 *       <ng-template dsAgentGraphIcon="github"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentGraph]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsSpinner],
  host: {
    class: 'ds-agent-graph',
    '[attr.aria-label]': 't().title',
    '[attr.nodes]': 'null',
    '[attr.links]': 'null',
    '[attr.callsPerMinute]': 'null',
    '[attr.cost]': 'null',
    '[attr.width]': 'null',
    '[attr.height]': 'null',
    '[attr.selected]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-agent-graph__header">
      ${riGitForkLineHidden}
      <span class="ds-agent-graph__title">{{ t().title }}</span>
      <span class="ds-agent-graph__counts">
        <span>{{ t().agents(totals().agents) }}</span>
        @if (alerts()) {
          @if (totals().needsYou > 0) {
            <span class="ds-agent-graph__needs-you">{{ t().needsYou(totals().needsYou) }}</span>
          }
          @if (totals().failed > 0) {
            <span class="ds-agent-graph__failed">{{ t().failed(totals().failed) }}</span>
          }
        } @else {
          @if (callsPerMinute() !== 0) {
            <span>{{ t().tools(totals().tools) }}</span>
          }
          @if (callsPerMinute() !== undefined) {
            <span>{{ t().callsPerMinute(callsPerMinute()!) }}</span>
          }
        }
        @if (cost() !== undefined) {
          <span class="ds-agent-graph__total">{{ t().money(cost()!) }}</span>
        }
      </span>
    </div>
    <div class="ds-agent-graph__body">
      <div class="ds-agent-graph__scroll">
        <div class="ds-agent-graph__graph" [style.width.px]="width()" [style.height.px]="height()" (keydown)="onKeyDown($event)">
          <svg class="ds-agent-graph__links" aria-hidden="true">
            @for (line of lines(); track $index) {
              <path [attr.class]="line.className" [attr.d]="line.d" />
            }
            @for (pulse of pulses(); track $index) {
              <path
                [attr.class]="pulse.className"
                [attr.d]="pulse.d"
                [attr.stroke-dasharray]="pulse.dasharray"
                [attr.stroke-dashoffset]="pulse.rest"
                [style.--ds-pulse-from]="pulse.from"
                [style.--ds-pulse-to]="pulse.to"
              />
            }
          </svg>
          <ul class="ds-agent-graph__nodes">
            @for (node of nodes(); track node.id) {
              <li class="ds-agent-graph__item" [style.left.px]="node.x" [style.top.px]="node.y">
                @if (node.kind === 'agent') {
                  <button
                    type="button"
                    [class]="classes(node)"
                    [attr.data-node]="node.id"
                    [attr.aria-expanded]="node.detail ? node.id === selected() : null"
                    [attr.aria-controls]="node.detail && node.id === selected() ? detailId : null"
                    (click)="selected.set(node.id === selected() ? null : node.id)"
                  >
                    ${NODE_INNER}
                  </button>
                } @else {
                  <span [class]="classes(node)">${NODE_INNER}</span>
                }
              </li>
            }
          </ul>
          @if (open(); as o) {
            <div
              class="ds-agent-graph__detail"
              [id]="detailId"
              role="group"
              [attr.aria-label]="o.node.name"
              [style.left.px]="o.place.left"
              [style.top.px]="o.place.top"
              [style.bottom.px]="o.place.bottom"
            >
              <div class="ds-agent-graph__detail-head">
                <span class="ds-agent-graph__detail-name">{{ o.node.name }}</span>
                @if (o.node.model) {
                  <span class="ds-agent-graph__model">{{ o.node.model }}</span>
                }
                @if (o.node.status === 'running') {
                  <span dsSpinner [label]="t().status.running"></span>
                }
              </div>
              @for (call of o.calls; track call.tool) {
                <div class="ds-agent-graph__row">
                  <ng-container [ngTemplateOutlet]="icons().get(call.icon ?? '') ?? null" />
                  <span class="ds-agent-graph__row-name">{{ call.name }}</span>
                  <span>{{ t().calls(call.count) }}</span>
                </div>
              }
              <div class="ds-agent-graph__row">
                <span>{{ t().lastMinute }}</span>
                <span class="ds-agent-graph__cost">{{ t().money(o.cost) }}</span>
              </div>
            </div>
          }
          <ul class="ds-agent-graph__sr" [attr.aria-label]="t().links">
            @for (text of linkTexts(); track $index) {
              <li>{{ text }}</li>
            }
          </ul>
        </div>
      </div>
      <ul class="ds-agent-graph__legend" aria-hidden="true">
        <li><span class="ds-agent-graph__swatch ds-agent-graph__swatch--call"></span>{{ t().legend.call }}</li>
        <li><span class="ds-agent-graph__swatch ds-agent-graph__swatch--answer"></span>{{ t().legend.answer }}</li>
        <li><span class="ds-agent-graph__swatch ds-agent-graph__swatch--needs-you"></span>{{ t().legend.needsYou }}</li>
        <li><span class="ds-agent-graph__swatch ds-agent-graph__swatch--failed"></span>{{ t().legend.failed }}</li>
      </ul>
    </div>
  `,
})
export class DsAgentGraph {
  readonly nodes = input<AgentGraphNode[]>([]);
  readonly links = input<AgentGraphLink[]>([]);
  /** Calls in the last minute, for the header. */
  readonly callsPerMinute = input<number>();
  /** What the run cost so far, for the header. */
  readonly cost = input<number>();
  /** The graph's size: the nodes are placed in it. A narrower card scrolls it sideways. */
  readonly width = input(640);
  readonly height = input(470);
  /** The agent whose detail is open (an id), or null. Two-way: `[(selected)]`. */
  readonly selected = model<string | null>(null);
  readonly labels = input<Partial<AgentGraphLabels>>({});

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly detailId = `${uniqueId('ds-agent-graph')}-detail`;
  private readonly iconTemplates = contentChildren(DsAgentGraphIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<AgentGraphLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, status: { ...LABELS.status, ...labels.status }, legend: { ...LABELS.legend, ...labels.legend } };
  });
  protected readonly totals = computed(() => graphTotals(this.nodes()));
  protected readonly alerts = computed(() => this.totals().needsYou + this.totals().failed > 0);

  private readonly routes = computed(() => {
    const placed: Record<string, PlacedNode> = {};
    for (const node of this.nodes()) placed[node.id] = { x: node.x, y: node.y, half: graphTileHalf(node), below: graphLabelRoom(node) };
    return graphRoutes(placed, this.links());
  });
  protected readonly lines = computed(() =>
    this.links().flatMap((link, index) => {
      const route = this.routes()[index];
      return route ? [{ className: `ds-agent-graph__link${link.alert ? ` ds-agent-graph__link--${link.alert}` : ''}`, d: roundedPath(route) }] : [];
    }),
  );
  protected readonly pulses = computed(() =>
    this.links().flatMap((link, index) => {
      const route = this.routes()[index];
      if (!route || !link.activity) return [];
      const points: Point[] = link.activity === 'answer' ? [...route].reverse() : route;
      return [{ className: `ds-agent-graph__pulse ds-agent-graph__pulse--${link.activity}`, d: roundedPath(points), ...pulseDash(routeLength(points)) }];
    }),
  );
  protected readonly linkTexts = computed(() => {
    const nameOf = (id: string) => this.nodes().find((n) => n.id === id)?.name ?? id;
    return this.links().map((link) => this.t().link(nameOf(link.from), nameOf(link.to), link.alert ?? link.activity ?? null));
  });
  protected readonly open = computed(() => {
    const node = this.nodes().find((n) => n.id === this.selected() && n.kind === 'agent' && n.detail);
    if (!node?.detail) return null;
    const place = graphDetailPlace({ x: node.x, y: node.y, half: graphTileHalf(node) }, { width: this.width(), height: this.height() });
    const calls = node.detail.calls.map((call) => {
      const tool = this.nodes().find((n) => n.id === call.tool);
      return { tool: call.tool, count: call.count, name: tool?.name ?? call.tool, icon: tool?.icon };
    });
    return { node, place: { left: place.left, top: 'top' in place ? place.top : null, bottom: 'bottom' in place ? place.bottom : null }, calls, cost: node.detail.cost };
  });

  /** The mark on a tile: done, or a failed agent (a failed tool shows it on its tile's ring). */
  protected mark(node: AgentGraphNode): 'done' | 'failed' | null {
    return node.status === 'done' || (node.status === 'failed' && node.kind === 'agent') ? node.status : null;
  }

  protected classes(node: AgentGraphNode) {
    return [
      'ds-agent-graph__node',
      `ds-agent-graph__node--${node.kind}`,
      node.lead && 'ds-agent-graph__node--lead',
      node.status && node.status !== 'idle' && `ds-agent-graph__node--${node.status}`,
    ]
      .filter(Boolean)
      .join(' ');
  }

  private focusAgent(agent: string) {
    this.host.querySelector<HTMLElement>(`[data-node="${CSS.escape(agent)}"]`)?.focus();
  }

  protected onKeyDown(event: KeyboardEvent) {
    const agents = this.nodes().filter((node) => node.kind === 'agent');
    const selected = this.selected();
    if (event.key === 'Escape' && selected !== null) {
      event.preventDefault();
      this.selected.set(null);
      this.focusAgent(selected);
      return;
    }
    const current = agents.findIndex((agent) => agent.id === (event.target as HTMLElement).getAttribute?.('data-node'));
    if (current < 0) return;
    const next = graphKeyTarget(
      agents.map((agent) => [agent.x, agent.y] as Point),
      current,
      event.key,
    );
    if (next === null) return;
    event.preventDefault();
    this.focusAgent(agents[next].id);
  }
}
