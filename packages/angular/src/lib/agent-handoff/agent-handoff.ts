import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, Injector, TemplateRef, afterNextRender, booleanAttribute, computed, contentChildren, effect, inject, input, model, output, signal } from '@angular/core';
import { handoffColumns, handoffTargets } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { uniqueId } from '../internal/ids';
import { riAddLineLead, riAlertFillHidden, riArrowRightLineHidden, riFileTextLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-handoff*); this component renders ds-react's AgentHandoff markup.

/** What an agent works on now, or does next. */
export interface HandoffAgentTask {
  /** "Pricing page copy". */
  label: string;
  /** Its 12 px icon (up next): the name of an `<ng-template dsAgentHandoffIcon>`. */
  icon?: string;
  /** The step it is on while working: "Drafting". */
  detail?: string;
  /** How many more are up next after it. */
  more?: number;
}

/** One agent in the relay. */
export interface HandoffAgent {
  id: string;
  /** Its role: "Researcher". */
  name: string;
  /** "Claude Sonnet". */
  model: string;
  /** Its logo: the name of an `<ng-template dsAgentHandoffIcon>`. */
  icon?: string;
  /** What it has cost: "$1.12". */
  cost?: string;
  status: 'idle' | 'working';
  /** What it does: "Finds the sources, pulls the facts and decides the angle." */
  description?: string;
  /** What it works on (working) or does next (idle); without one, "Ready for a task". */
  task?: HandoffAgentTask;
}

/** Something that went along with a handoff. */
export interface HandoffItem {
  id: string;
  /** "refund-policy.md". */
  label: string;
  /** Its icon: the name of an `<ng-template dsAgentHandoffIcon>`; a file by default. */
  icon?: string;
  /** Why it was lost on the way: "Over the writer's context budget". It can be added back. */
  lost?: string;
}

/** Work handed on from one agent to the next. */
export interface Handoff {
  id: string;
  /** The agent it is handed to; it comes from the agent before it in the relay. */
  to: string;
  /** The task: "Refund reply macro". */
  task: string;
  /** Its icon: the name of an `<ng-template dsAgentHandoffIcon>`. */
  icon?: string;
  /** What went along, in a line: "50 good replies, refund-policy.md". */
  summary?: string;
  /** How it went: handing on (a spinner), a warning, or good (a green dot). */
  status: 'handing' | 'warning' | 'good';
  /** In words: "1 item lost". */
  note: string;
  /** What went along, shown when the card is opened. */
  items?: HandoffItem[];
  /** Already passed on further: faded, and it cannot be moved. */
  past?: boolean;
}

export interface AgentHandoffLabels {
  /** The region's name. */
  title: string;
  status: Record<HandoffAgent['status'], string>;
  drop: string;
  give: (task: string) => string;
  upNext: string;
  ready: string;
  more: (count: number) => string;
  /** A handoff column's name: "Researcher to Writer". */
  route: (from: string, to: string) => string;
  addBack: string;
  /** Announced when a handoff is given on by keyboard. */
  given: (task: string, agent: string) => string;
}

const LABELS: AgentHandoffLabels = {
  title: 'Agent handoff',
  status: { idle: 'Idle', working: 'Working' },
  drop: 'Drop to give',
  give: (task) => `Give “${task}”`,
  upNext: 'Up next',
  ready: 'Ready for a task',
  more: (count) => `+${count}`,
  route: (from, to) => `${from} to ${to}`,
  addBack: 'Add back',
  given: (task, agent) => `${task} given to ${agent}`,
};

/** An icon, in `currentColor`: `<ng-template dsAgentHandoffIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentHandoffIcon]' })
export class DsAgentHandoffIcon {
  /** The name the agents, tasks, handoffs and items refer to. */
  readonly name = input.required<string>({ alias: 'dsAgentHandoffIcon' });
  readonly template = inject(TemplateRef);
}

interface Drag {
  id: string;
  x: number;
  y: number;
  over?: string;
}

interface Press {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  moved: boolean;
}

// The wires from the two agents' bottom middles to the top of the column between them (Figma's vectors and dots).
const WIRES =
  '<svg class="ds-agent-handoff__wires" viewBox="0 0 268 56" aria-hidden="true"><path d="M0 0V20C0 25.33 2.67 28 8 28H112C117.33 28 120 30.67 120 36V56"></path><path d="M268 0V20C268 25.33 265.33 28 260 28H156C150.67 28 148 30.67 148 36V56"></path><circle cx="0" cy="0" r="2.75"></circle><circle cx="120" cy="56" r="2.75"></circle><circle cx="268" cy="0" r="2.75"></circle><circle cx="148" cy="56" r="2.75"></circle></svg>';

/**
 * Figma pattern "Agent Handoff" on a native `<section>`: agents that hand work on to each other, in relay order. Each
 * agent is a card with its model, what it costs, whether it works and what it does next; between two agents a column
 * lists what was handed on, latest on top. Opening a handoff shows the items that went along; a lost one says why and
 * can be added back. A handoff can be dragged (or moved with Alt+→) only further down the relay, onto the agent that
 * takes it. Logos and icons are named templates.
 *
 *     <section dsAgentHandoff [agents]="agents" [handoffs]="handoffs" (give)="handoffs = giveHandoff(handoffs, $event.handoff, $event.agent)">
 *       <ng-template dsAgentHandoffIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentHandoff]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsLeadingIcon, DsSpinner],
  host: {
    '[class]': "'ds-agent-handoff' + (narrow() ? ' ds-agent-handoff--narrow' : '')",
    '[attr.aria-label]': 't().title',
    '[attr.agents]': 'null',
    '[attr.handoffs]': 'null',
    '[attr.opened]': 'null',
    '[attr.movable]': 'null',
    '[attr.narrow]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #iconOf let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <ng-template #statusOf let-h><span [class]="'ds-agent-handoff__status ds-agent-handoff__status--' + h.status">@if (h.status === 'handing') {<span dsSpinner size="sm" decorative></span>} @else if (h.status === 'warning') {${riAlertFillHidden}}{{ h.note }}</span></ng-template>
    <div class="ds-agent-handoff__relay" [style.--agents]="agents().length">
      @for (agent of agents(); track agent.id; let index = $index) {
        @if (index > 0 && columns()[index - 1]; as column) {
          <section class="ds-agent-handoff__handoffs" [style.--column]="index" [attr.aria-label]="t().route(agents()[index - 1].name, agent.name)">
            ${WIRES}
            <header class="ds-agent-handoff__route"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: agents()[index - 1].icon }" /><span>{{ agents()[index - 1].name }}</span>${riArrowRightLineHidden}<ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: agent.icon }" /><span class="ds-agent-handoff__to">{{ agent.name }}</span><span class="ds-agent-handoff__count">{{ column.length }}</span></header>
            <ol class="ds-agent-handoff__cards">
              @for (h of column; track h.id) {
                <li
                  [attr.data-handoff]="h.id"
                  [class]="cardClass(h)"
                  (pointerdown)="startPress($event, h)"
                  (pointermove)="movePress($event, h)"
                  (pointerup)="endPress(false)"
                  (pointercancel)="endPress(true)"
                >
                  <button
                    type="button"
                    class="ds-agent-handoff__title"
                    [id]="id + '-h-' + h.id"
                    [attr.aria-expanded]="h.past ? null : isOpen(h)"
                    [attr.aria-keyshortcuts]="targetsOf(h).length > 0 ? 'Alt+ArrowRight' : null"
                    [disabled]="!!h.past"
                    (click)="toggle(h)"
                    (keydown)="keyDown($event, h)"
                  ><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: h.icon }" /><span class="ds-agent-handoff__label">{{ h.task }}</span></button>
                  @if (isOpen(h)) {
                    <ul class="ds-agent-handoff__items">
                      @for (item of h.items ?? []; track item.id) {
                        <li [class]="'ds-agent-handoff__item' + (item.lost !== undefined ? ' ds-agent-handoff__item--lost' : '')">
                          @if (item.icon !== undefined) {<ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: item.icon }" />} @else {${riFileTextLineHidden}}
                          <span class="ds-agent-handoff__label" [id]="id + '-i-' + h.id + '-' + item.id">{{ item.label }}</span>
                          @if (item.lost !== undefined) {
                            <span class="ds-agent-handoff__why">{{ item.lost }}</span>
                            @if (movable()) {
                              <button dsButton variant="outline" size="xs" [attr.aria-describedby]="id + '-i-' + h.id + '-' + item.id" (click)="addBack(h, item)">${riAddLineLead}{{ t().addBack }}</button>
                            }
                          }
                        </li>
                      }
                    </ul>
                  } @else {
                    @if (h.summary !== undefined) {
                      <span class="ds-agent-handoff__summary">{{ h.summary }}</span>
                    }
                    <ng-container [ngTemplateOutlet]="statusOf" [ngTemplateOutletContext]="{ $implicit: h }" />
                  }
                </li>
              }
            </ol>
          </section>
        }
        <article [attr.data-agent]="agent.id" [class]="'ds-agent-handoff__agent' + (dropOn(agent) ? ' ds-agent-handoff__agent--drop' : '')" [attr.aria-labelledby]="id + '-' + agent.id">
          <header class="ds-agent-handoff__head">
            @if (agent.icon !== undefined) {
              <span class="ds-agent-handoff__logo" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: agent.icon }" /></span>
            }
            <span class="ds-agent-handoff__who"><h3 class="ds-agent-handoff__name" [id]="id + '-' + agent.id">{{ agent.name }}</h3><span class="ds-agent-handoff__model">{{ agent.model }}</span></span>
            <span class="ds-agent-handoff__meta">@if (agent.cost !== undefined) {<span>{{ agent.cost }}</span>}@if (dropOn(agent)) {<span dsBadge variant="tint" color="blue">{{ t().drop }}</span>} @else if (agent.status === 'working') {<span dsBadge variant="tint" color="blue">{{ t().status.working }}</span>} @else {<span dsBadge variant="tint" color="neutral">{{ t().status.idle }}</span>}</span>
          </header>
          @if (agent.description !== undefined) {
            <p class="ds-agent-handoff__role">{{ agent.description }}</p>
          }
          @if (dropOn(agent)) {
            <p class="ds-agent-handoff__task ds-agent-handoff__task--give"><span class="ds-agent-handoff__label">{{ t().give(dragged()!.task) }}</span></p>
          } @else if (agent.task === undefined) {
            <p class="ds-agent-handoff__task">{{ t().ready }}</p>
          } @else if (agent.status === 'working') {
            <p class="ds-agent-handoff__task"><span dsSpinner size="sm" decorative></span><span class="ds-agent-handoff__label">{{ agent.task.label }}</span>@if (agent.task.detail !== undefined) {<span>{{ agent.task.detail }}</span>}</p>
          } @else {
            <p class="ds-agent-handoff__task"><span>{{ t().upNext }}</span><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: agent.task.icon }" /><span class="ds-agent-handoff__label">{{ agent.task.label }}</span>@if (agent.task.more) {<span>{{ t().more(agent.task.more) }}</span>}</p>
          }
        </article>
      }
    </div>
    @if (drag(); as d) {
      @if (dragged(); as h) {
        <div class="ds-agent-handoff__card ds-agent-handoff__card--ghost" aria-hidden="true" [style.left.px]="d.x" [style.top.px]="d.y">
          <span class="ds-agent-handoff__title"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: h.icon }" /><span class="ds-agent-handoff__label">{{ h.task }}</span></span>
          @if (h.summary !== undefined) {
            <span class="ds-agent-handoff__summary">{{ h.summary }}</span>
          }
          <ng-container [ngTemplateOutlet]="statusOf" [ngTemplateOutletContext]="{ $implicit: h }" />
        </div>
      }
    }
    <span class="ds-agent-handoff__hidden" role="status">{{ announcement() }}</span>
  `,
})
export class DsAgentHandoff {
  /** The agents, in relay order. */
  readonly agents = input<HandoffAgent[]>([]);
  /** What was handed on, latest first; each goes in the column before the agent it is handed to. */
  readonly handoffs = input<Handoff[]>([]);
  /** The handoff opened, one at a time; two-way with `[(opened)]`. */
  readonly opened = model<string | null>(null);
  /**
   * Handoffs can be moved (dragged, or Alt+→) further down the relay, emitting `(give)`, and lost items added back,
   * emitting `(addBack)`. Without it the relay only shows them.
   */
  readonly movable = input(true, { transform: booleanAttribute });
  /** An agent, its handoffs and the next agent, one under the other. */
  readonly narrow = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<AgentHandoffLabels>>({});

  /** A handoff dropped on an agent further down the relay: ds-core's `giveHandoff` gives the new list. */
  readonly give = output<{ handoff: string; agent: string }>();
  /** Add back a lost item. */
  readonly addBackItem = output<{ handoff: string; item: string }>({ alias: 'addBack' });

  protected readonly id = uniqueId('ds-agent-handoff');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly iconTemplates = contentChildren(DsAgentHandoffIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, status: { ...LABELS.status, ...labels.status } };
  });
  private readonly agentIds = computed(() => this.agents().map((a) => a.id));
  protected readonly columns = computed(() => handoffColumns(this.agentIds(), this.handoffs()));
  protected readonly drag = signal<Drag | null>(null);
  protected readonly dragged = computed(() => {
    const d = this.drag();
    return d ? this.handoffs().find((h) => h.id === d.id) : undefined;
  });
  protected readonly announcement = signal('');
  private press: Press | null = null;
  private justDragged = false;
  private refocus: string | null = null;
  private readonly injector = inject(Injector);

  constructor() {
    // A handoff given on by keyboard moves to another column: focus follows it.
    effect(() => {
      this.handoffs();
      const id = this.refocus;
      if (id === null) return;
      this.refocus = null;
      afterNextRender(() => this.host.querySelector<HTMLElement>(`[id="${this.id}-h-${id}"]`)?.focus(), { injector: this.injector });
    });
  }

  protected targetsOf(handoff: Handoff): string[] {
    return this.movable() ? handoffTargets(this.agentIds(), handoff) : [];
  }

  protected isOpen(handoff: Handoff): boolean {
    return this.opened() === handoff.id && !handoff.past;
  }

  protected dropOn(agent: HandoffAgent): boolean {
    return this.dragged() !== undefined && this.drag()?.over === agent.id;
  }

  protected cardClass(handoff: Handoff): string {
    const classes = [
      'ds-agent-handoff__card',
      this.isOpen(handoff) && 'ds-agent-handoff__card--open',
      handoff.past && 'ds-agent-handoff__card--past',
      this.drag()?.id === handoff.id && 'ds-agent-handoff__card--lifted',
    ];
    return classes.filter(Boolean).join(' ');
  }

  protected toggle(handoff: Handoff) {
    if (this.justDragged) {
      this.justDragged = false;
      return;
    }
    this.opened.set(this.isOpen(handoff) ? null : handoff.id);
  }

  protected addBack(handoff: Handoff, item: HandoffItem) {
    // The button goes away once the item is back: focus stays on the card.
    this.host.querySelector<HTMLElement>(`[id="${this.id}-h-${handoff.id}"]`)?.focus();
    this.addBackItem.emit({ handoff: handoff.id, item: item.id });
  }

  protected keyDown(event: KeyboardEvent, handoff: Handoff) {
    if (!event.altKey || (event.key !== 'ArrowRight' && event.key !== 'ArrowDown')) return;
    const next = this.targetsOf(handoff)[0];
    if (next === undefined) return;
    event.preventDefault();
    this.refocus = handoff.id;
    this.give.emit({ handoff: handoff.id, agent: next });
    this.announcement.set(this.t().given(handoff.task, this.agents().find((a) => a.id === next)?.name ?? next));
  }

  protected startPress(event: PointerEvent, handoff: Handoff) {
    const card = event.currentTarget as HTMLElement;
    if (event.button !== 0 || this.targetsOf(handoff).length === 0 || (event.target as Element).closest('.ds-button')) return;
    const box = card.getBoundingClientRect();
    this.press = { id: handoff.id, x: event.clientX, y: event.clientY, dx: event.clientX - box.left, dy: event.clientY - box.top, moved: false };
  }

  protected movePress(event: PointerEvent, handoff: Handoff) {
    const p = this.press;
    if (!p) return;
    if (!p.moved) {
      if (Math.hypot(event.clientX - p.x, event.clientY - p.y) < 4) return;
      // Captured only once it moves: a press that stays put is a click on the task.
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      p.moved = true;
    }
    const box = this.host.getBoundingClientRect();
    const agent = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((el) => el.closest<HTMLElement>('[data-agent]'))
      .find((el) => el && this.host.contains(el))?.dataset['agent'];
    this.drag.set({ id: p.id, x: event.clientX - box.left - p.dx, y: event.clientY - box.top - p.dy, over: agent !== undefined && this.targetsOf(handoff).includes(agent) ? agent : undefined });
  }

  protected endPress(cancelled: boolean) {
    const p = this.press;
    this.press = null;
    if (!p?.moved) return;
    this.justDragged = true;
    const over = this.drag()?.over;
    this.drag.set(null);
    if (!cancelled && over !== undefined) this.give.emit({ handoff: p.id, agent: over });
  }
}
