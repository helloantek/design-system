import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, Injector, TemplateRef, afterNextRender, computed, contentChildren, inject, input, linkedSignal, model, output, signal } from '@angular/core';
import { delegateBusyUntil, delegateKeyTarget } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riDraggableHidden, riLockLineHidden, riTeamLineHidden } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';
import { DsSwitch } from '../switch/switch';

// Styles live in @helloantek/ds-css (classes ds-delegate-board*); this component renders ds-react's DelegateBoard markup.

/** A task: waiting to be handed out, or in an agent's queue. */
export interface DelegateTask {
  id: string;
  label: string;
  /** Its 12 px icon (the tool it needs): the name of an `<ng-template dsDelegateBoardIcon>`. */
  icon?: string;
  /** How long it takes, in minutes: what it adds to an agent's "busy until". */
  minutes?: number;
  /** In a queue: the agent runs it now. */
  running?: boolean;
  /** Unassigned: why no agent can take it; it cannot be dragged. */
  blocked?: string;
}

/** An agent tasks are handed to. */
export interface DelegateAgent {
  id: string;
  name: string;
  /** Its model: "Opus 5.5". */
  model?: string;
  /** What it costs: "$0.08/min". */
  rate?: string;
  /** Its 16 px logo: the name of an `<ng-template dsDelegateBoardIcon>`. */
  icon?: string;
  /** When its queue runs out, a clock time: "13:08". None: it is free. */
  busyUntil?: string;
  /** Its queue, the running task first. */
  queue?: DelegateTask[];
}

export interface DelegateBoardLabels {
  title: string;
  manual: string;
  automatic: string;
  auto: string;
  unassigned: string;
  agents: string;
  inQueues: (cost: string) => string;
  busyUntil: string;
  busyUntilAt: (time: string) => string;
  free: string;
  allHandedOut: string;
  running: string;
  queueOf: (agent: string) => string;
  howTo: string;
  pickedUp: (task: string) => string;
  over: (task: string, agent: string, until?: string) => string;
  handedTo: (task: string, agent: string) => string;
  putBack: (task: string) => string;
}

const LABELS: DelegateBoardLabels = {
  title: 'Delegate',
  manual: 'Drag a task onto an agent',
  automatic: 'New tasks go to whoever is free first',
  auto: 'Auto',
  unassigned: 'Unassigned',
  agents: 'Agents',
  inQueues: (cost) => `${cost} in queues`,
  busyUntil: 'Busy until',
  busyUntilAt: (time) => `Busy until ${time}`,
  free: 'Free',
  allHandedOut: 'Everything is handed out',
  running: 'Running',
  queueOf: (agent) => `${agent}’s queue`,
  howTo: 'Drag it onto an agent, or press Enter to pick it up, choose an agent with the arrow keys and press Enter.',
  pickedUp: (task) => `${task} picked up. Choose an agent with the arrow keys, Enter hands it over, Escape puts it back.`,
  over: (task, agent, until) => `${task} to ${agent}${until ? `, busy until ${until}` : ''}`,
  handedTo: (task, agent) => `${task} handed to ${agent}.`,
  putBack: (task) => `${task} put back.`,
};

/** A task being moved, and the agent it is over. */
export interface DelegatePicked {
  task: string;
  agent: string | null;
}

/** What a hand-over emits: `{ task, agent }`. */
export interface DelegateAssign {
  task: string;
  agent: string;
}

/** An icon or logo, in `currentColor`: `<ng-template dsDelegateBoardIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsDelegateBoardIcon]' })
export class DsDelegateBoardIcon {
  /** The name tasks and agents give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsDelegateBoardIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Delegate Board" (`<section dsDelegateBoard>`): hand work to your agents by dragging it onto them.
 * Unassigned tasks wait on the left; each agent shows its rate, its queue (the running task first) and when it will be
 * free. While a task is over an agent, that agent previews its new "busy until". With the keyboard, Enter picks a task
 * up, the arrow keys choose an agent and Enter hands it over. Icons and logos are named templates.
 *
 *     <section dsDelegateBoard [tasks]="tasks" [agents]="agents" queuedCost="$4.80" (assign)="assign($event.task, $event.agent)">
 *       <ng-template dsDelegateBoardIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsDelegateBoard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsSpinner, DsSwitch],
  host: {
    class: 'ds-delegate-board',
    '[class.ds-delegate-board--moving]': 'picked() !== null',
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.tasks]': 'null',
    '[attr.agents]': 'null',
    '[attr.queuedCost]': 'null',
    '[attr.auto]': 'null',
    '[attr.defaultPicked]': 'null',
    '[attr.labels]': 'null',
    '(keydown)': 'onKeyDown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
  template: `
    <ng-template #iconOf let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <header class="ds-delegate-board__header">
      ${riTeamLineHidden}
      <h3 class="ds-delegate-board__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-delegate-board__hint">{{ auto() ? t().automatic : t().manual }}</span>
      <span class="ds-delegate-board__auto">
        <span [id]="id + '-auto'">{{ t().auto }}</span>
        <ds-switch size="sm" [aria-labelledby]="id + '-auto'" [(checked)]="auto" />
      </span>
    </header>
    <div class="ds-delegate-board__body">
      <div class="ds-delegate-board__unassigned">
        <div class="ds-delegate-board__column-title">
          <h4 class="ds-delegate-board__heading" [id]="id + '-unassigned'">{{ t().unassigned }}</h4>
          <span dsBadge class="ds-delegate-board__count">{{ waiting().length }}</span>
        </div>
        @if (waiting().length === 0 && picked() === null) {
          <div class="ds-delegate-board__empty">
            ${riCheckLineHidden}
            <p>{{ t().allHandedOut }}</p>
          </div>
        } @else {
          <ul class="ds-delegate-board__tasks" [attr.aria-labelledby]="id + '-unassigned'">
            @for (item of tasks(); track item.id) {
              @if (item.blocked !== undefined) {
                <li class="ds-delegate-board__task" [attr.data-task]="item.id">
                  <span class="ds-delegate-board__task-button ds-delegate-board__task-button--blocked">
                    @if (item.icon !== undefined) {
                      <span class="ds-delegate-board__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: item.icon }" /></span>
                    }
                    <span class="ds-delegate-board__label">{{ item.label }}</span>
                    ${riLockLineHidden}
                  </span>
                  <p class="ds-delegate-board__why">{{ item.blocked }}</p>
                </li>
              } @else if (!(item.id === picked()?.task && picked()?.keyboard)) {
                <li
                  [class]="'ds-delegate-board__task' + (item.id === picked()?.task ? ' ds-delegate-board__task--lifted' : '')"
                  [attr.data-task]="item.id"
                  draggable="true"
                  (dragstart)="onDragStart($event, item.id)"
                  (dragend)="picked.set(null)"
                >
                  <button type="button" class="ds-delegate-board__task-button" [attr.aria-describedby]="id + '-how'" (click)="pickUp(item.id)">
                    ${riDraggableHidden}
                    @if (item.icon !== undefined) {
                      <span class="ds-delegate-board__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: item.icon }" /></span>
                    }
                    <span class="ds-delegate-board__label">{{ item.label }}</span>
                  </button>
                </li>
              }
            }
          </ul>
        }
      </div>
      <div class="ds-delegate-board__agents">
        <div class="ds-delegate-board__column-title">
          <h4 class="ds-delegate-board__heading" [id]="id + '-agents'">{{ t().agents }}</h4>
          @if (queuedCost() !== undefined) {
            <span class="ds-delegate-board__cost">{{ t().inQueues(queuedCost()!) }}</span>
          }
        </div>
        <ul class="ds-delegate-board__agent-list" [attr.aria-labelledby]="id + '-agents'">
          @for (agent of rows(); track agent.id) {
            <li
              [class]="'ds-delegate-board__agent' + (agent.over ? ' ds-delegate-board__agent--over' : '')"
              [attr.data-agent]="agent.id"
              [attr.tabindex]="picked()?.keyboard ? -1 : null"
              (dragover)="onDragOver($event, agent.id)"
              (dragleave)="onDragLeave($event, agent.id)"
              (drop)="onDrop($event, agent.id)"
              (click)="picked()?.keyboard && assign(agent.id)"
            >
              <div class="ds-delegate-board__head">
                <span class="ds-delegate-board__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: agent.icon }" /></span>
                <span class="ds-delegate-board__who">
                  <span class="ds-delegate-board__name">{{ agent.name }}</span>
                  @if (agent.model !== undefined || agent.rate !== undefined) {
                    <span class="ds-delegate-board__meta">
                      @if (agent.model !== undefined) {
                        <span>{{ agent.model }}</span>
                      }
                      @if (agent.rate !== undefined) {
                        <span>{{ agent.rate }}</span>
                      }
                    </span>
                  }
                </span>
                @if (agent.until !== undefined) {
                  <span class="ds-delegate-board__busy">
                    <span>{{ t().busyUntil }}</span>
                    <s>{{ agent.busyUntil }}</s>
                    <span dsBadge variant="tint" color="blue">{{ agent.until }}</span>
                  </span>
                } @else {
                  <span dsBadge class="ds-delegate-board__until">{{ agent.busyUntil !== undefined ? t().busyUntilAt(agent.busyUntil) : t().free }}</span>
                }
              </div>
              @if (agent.queueItems.length > 0 || agent.over) {
                <ul class="ds-delegate-board__queue" [attr.aria-label]="t().queueOf(agent.name)">
                  @for (item of agent.queueItems; track item.id) {
                    <li [class]="'ds-delegate-board__chip' + (item.running ? ' ds-delegate-board__chip--running' : '')" [attr.data-task]="item.id">
                      @if (item.running) {
                        <span dsSpinner size="sm" decorative></span>
                      } @else if (item.icon !== undefined) {
                        <span class="ds-delegate-board__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: item.icon }" /></span>
                      }
                      @if (item.running) {
                        <span class="ds-delegate-board__sr">{{ t().running }}: </span>
                      }
                      <span class="ds-delegate-board__label">{{ item.label }}</span>
                    </li>
                  }
                  @if (agent.over && task(); as moving) {
                    <li class="ds-delegate-board__slot" aria-hidden="true">
                      <span class="ds-delegate-board__chip ds-delegate-board__chip--ghost">
                        @if (moving.icon !== undefined) {
                          <span class="ds-delegate-board__icon"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: moving.icon }" /></span>
                        }
                        <span class="ds-delegate-board__label">{{ moving.label }}</span>
                      </span>
                      @if (picked()?.keyboard) {
                        <span class="ds-delegate-board__lifted">
                          ${riDraggableHidden}
                          @if (moving.icon !== undefined) {
                            <span class="ds-delegate-board__icon"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: moving.icon }" /></span>
                          }
                          <span class="ds-delegate-board__label">{{ moving.label }}</span>
                        </span>
                      }
                    </li>
                  }
                </ul>
              }
            </li>
          }
        </ul>
      </div>
    </div>
    <p class="ds-delegate-board__sr" [id]="id + '-how'">{{ t().howTo }}</p>
    <p class="ds-delegate-board__sr" aria-live="polite">{{ live() }}</p>
  `,
})
export class DsDelegateBoard {
  /** The tasks no agent has yet. */
  readonly tasks = input<DelegateTask[]>([]);
  readonly agents = input<DelegateAgent[]>([]);
  /** What everything queued costs: "$4.80". */
  readonly queuedCost = input<string>();
  /** New tasks go to whoever is free first. Two-way: `[(auto)]`. */
  readonly auto = model(false);
  /** Start with a task picked up over an agent, as if moved with the keyboard (Figma's Dragging onto Writer). */
  readonly defaultPicked = input<DelegatePicked | null>(null);
  readonly labels = input<Partial<DelegateBoardLabels>>({});

  /** A task was dropped on an agent (or handed over with the keyboard). */
  readonly assigned = output<DelegateAssign>({ alias: 'assign' });

  protected readonly id = uniqueId('ds-delegate-board');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly iconTemplates = contentChildren(DsDelegateBoardIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly picked = linkedSignal<(DelegatePicked & { keyboard: boolean }) | null>(() => {
    const start = this.defaultPicked();
    return start ? { ...start, keyboard: true } : null;
  });
  protected readonly live = signal('');

  protected readonly t = computed<DelegateBoardLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly task = computed(() => {
    const picked = this.picked();
    return picked ? this.tasks().find((x) => x.id === picked.task) : undefined;
  });
  protected readonly waiting = computed(() => this.tasks().filter((x) => x.id !== this.picked()?.task));
  protected readonly rows = computed(() => {
    const picked = this.picked(), task = this.task();
    return this.agents().map((agent) => {
      const over = picked !== null && picked.agent === agent.id && task !== undefined;
      return { ...agent, over, until: over ? this.untilFor(agent) : undefined, queueItems: agent.queue ?? [] };
    });
  });

  private untilFor(agent: DelegateAgent) {
    const task = this.task();
    return task && agent.busyUntil !== undefined ? delegateBusyUntil(agent.busyUntil, task.minutes ?? 0) : undefined;
  }

  protected pickUp(taskId: string) {
    const first = this.agents()[0];
    const label = this.tasks().find((x) => x.id === taskId)?.label ?? taskId;
    this.picked.set({ task: taskId, agent: first?.id ?? null, keyboard: true });
    this.live.set(this.t().pickedUp(label));
    if (first) this.focusLater(`[data-agent="${first.id}"]`);
  }

  private putBack() {
    const picked = this.picked(), task = this.task();
    this.picked.set(null);
    if (!picked || !task) return;
    this.live.set(this.t().putBack(task.label));
    this.focusLater(`[data-task="${picked.task}"] button`);
  }

  protected assign(agentId: string) {
    const picked = this.picked(), task = this.task();
    if (!picked || !task) return;
    const name = this.agents().find((a) => a.id === agentId)?.name ?? agentId;
    this.picked.set(null);
    this.live.set(this.t().handedTo(task.label, name));
    this.assigned.emit({ task: task.id, agent: agentId });
    if (picked.keyboard) {
      const next = this.tasks().find((x) => x.id !== task.id && !x.blocked);
      this.focusLater(next ? `[data-task="${next.id}"] button` : `[data-agent="${agentId}"]`);
    }
  }

  protected onKeyDown(event: KeyboardEvent) {
    const picked = this.picked(), task = this.task();
    if (!picked?.keyboard || !task) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.putBack();
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && picked.agent !== null) {
      event.preventDefault();
      this.assign(picked.agent);
      return;
    }
    const agents = this.agents();
    const next = delegateKeyTarget(Math.max(0, agents.findIndex((a) => a.id === picked.agent)), event.key, agents.length);
    if (next === null) return;
    event.preventDefault();
    const agent = agents[next];
    this.picked.set({ ...picked, agent: agent.id });
    this.live.set(this.t().over(task.label, agent.name, this.untilFor(agent)));
    this.focusLater(`[data-agent="${agent.id}"]`);
  }

  protected onFocusOut(event: FocusEvent) {
    if (this.picked()?.keyboard && event.relatedTarget !== null && !this.host.contains(event.relatedTarget as Node)) this.picked.set(null);
  }

  protected onDragStart(event: DragEvent, taskId: string) {
    event.dataTransfer?.setData('text/plain', taskId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    this.picked.set({ task: taskId, agent: null, keyboard: false });
  }

  protected onDragOver(event: DragEvent, agentId: string) {
    const picked = this.picked();
    if (!picked || picked.keyboard) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    if (picked.agent !== agentId) this.picked.set({ ...picked, agent: agentId });
  }

  protected onDragLeave(event: DragEvent, agentId: string) {
    const picked = this.picked();
    if (!picked || picked.agent !== agentId || (event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) return;
    this.picked.set({ ...picked, agent: null });
  }

  protected onDrop(event: DragEvent, agentId: string) {
    event.preventDefault();
    this.assign(agentId);
  }

  private focusLater(selector: string) {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }
}
