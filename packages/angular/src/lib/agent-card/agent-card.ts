import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { agentTakesWork, type AgentStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riLockLineHidden, riPauseLineHidden, riRobot2Line } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-card*); this component renders ds-react's AgentCard markup.

export type { AgentStatus };

/** An app the agent can use: "Calendar"; its logo is `<ng-template dsAgentCardIcon="calendar">`. */
export interface AgentCardTool {
  id: string;
  name: string;
}

/** One of the three numbers from the last 30 days: "Approved", "96%". */
export interface AgentCardFigure {
  label: string;
  value: string;
}

export interface AgentCardLabels {
  /** The badge beside the name. */
  agent: string;
  canUse: string;
  ready: string;
  working: (tasks: number) => string;
  paused: (by?: string) => string;
  offline: string;
  viewActivity: string;
  assign: string;
  /** The small card shows three apps and this for the rest. */
  more: (count: number) => string;
}

const LABELS: AgentCardLabels = {
  agent: 'Agent',
  canUse: 'Can use',
  ready: 'Ready for work',
  working: (tasks) => `Working on ${tasks} ${tasks === 1 ? 'task' : 'tasks'}`,
  paused: (by) => (by ? `Paused by ${by}` : 'Paused'),
  offline: 'Offline',
  viewActivity: 'View activity',
  assign: 'Assign task',
  more: (count) => `+${count}`,
};

/** How many apps the small card shows. */
const SMALL_TOOLS = 3;

/** An app's logo by its `id`, or the agent's own picture (`agent`), 16 px in `currentColor`. */
@Directive({ selector: 'ng-template[dsAgentCardIcon]' })
export class DsAgentCardIcon {
  readonly name = input.required<string>({ alias: 'dsAgentCardIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Card" on a native `<section>`: who an agent is before you give it work. Its tile and name, what
 * it does, its state, the apps it can use, three numbers from the last 30 days and what it asks a person first; Assign
 * task (`assignButton`) waits while it is paused or offline. `size="sm"` is the hover card of an @mention.
 *
 *     <section dsAgentCard name="Front Desk" role="Books visits" status="working" [tasks]="3" [tools]="tools" assignButton (assign)="give()"></section>
 */
@Component({
  selector: 'section[dsAgentCard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsSpinner, NgTemplateOutlet],
  host: {
    '[class]': 'classes()',
    '[attr.aria-labelledby]': 'id + "-name"',
    '[attr.name]': 'null',
    '[attr.role]': 'null',
    '[attr.status]': 'null',
    '[attr.tasks]': 'null',
    '[attr.pausedBy]': 'null',
    '[attr.statusText]': 'null',
    '[attr.note]': 'null',
    '[attr.tools]': 'null',
    '[attr.figures]': 'null',
    '[attr.asksFirst]': 'null',
    '[attr.size]': 'null',
    '[attr.viewActivityButton]': 'null',
    '[attr.assignButton]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-agent-card__header">
      <span class="ds-agent-card__tile" aria-hidden="true">
        @if (icons().get('agent'); as agentIcon) {
          <ng-container [ngTemplateOutlet]="agentIcon" />
        } @else {
          ${riRobot2Line}
        }
      </span>
      <div class="ds-agent-card__name">
        <div class="ds-agent-card__title">
          <h3 [id]="id + '-name'" class="ds-agent-card__heading">{{ name() }}</h3>
          <span dsBadge variant="tint">{{ t().agent }}</span>
        </div>
        @if (small()) {
          <p class="ds-agent-card__state"><span class="ds-agent-card__dot"></span>{{ state() }}</p>
        } @else {
          <p class="ds-agent-card__role">{{ role() }}</p>
        }
      </div>
    </div>
    <div class="ds-agent-card__body">
      @if (small()) {
        <p class="ds-agent-card__role">{{ role() }}</p>
        <ng-container [ngTemplateOutlet]="toolList" />
      } @else {
        <div class="ds-agent-card__status" role="status">
          <span class="ds-agent-card__indicator" aria-hidden="true">
            @if (status() === 'working') {
              <span dsSpinner size="sm" decorative></span>
            } @else if (status() === 'paused') {
              ${riPauseLineHidden}
            } @else {
              <span class="ds-agent-card__dot"></span>
            }
          </span>
          <span class="ds-agent-card__state">{{ state() }}</span>
          @if (note() !== undefined) {
            <span class="ds-agent-card__note">{{ note() }}</span>
          }
        </div>
        @if (tools().length) {
          <div class="ds-agent-card__can-use">
            <span [id]="id + '-tools'" class="ds-agent-card__label">{{ t().canUse }}</span>
            <ng-container [ngTemplateOutlet]="toolList" />
          </div>
        }
        @if (figures().length) {
          <dl class="ds-agent-card__figures">
            @for (f of figures(); track f.label) {
              <div class="ds-agent-card__figure">
                <dt>{{ f.label }}</dt>
                <dd>{{ f.value }}</dd>
              </div>
            }
          </dl>
        }
        @if (asksFirst() !== undefined) {
          <p class="ds-agent-card__asks">${riLockLineHidden}{{ asksFirst() }}</p>
        }
      }
    </div>
    @if (!small() && (viewActivityButton() || assignButton())) {
      <div class="ds-agent-card__footer">
        @if (viewActivityButton()) {
          <button dsButton variant="outline" size="sm" (click)="viewActivity.emit()">{{ t().viewActivity }}</button>
        }
        @if (assignButton()) {
          <button dsButton size="sm" [disabled]="!takesWork()" (click)="assign.emit()">{{ t().assign }}</button>
        }
      </div>
    }

    <ng-template #toolList>
      @if (tools().length) {
        <ul class="ds-agent-card__tools" [attr.aria-label]="small() ? t().canUse : null" [attr.aria-labelledby]="small() ? null : id + '-tools'">
          @for (tool of shown(); track tool.id) {
            <li>
              <span class="ds-badge ds-badge--sm ds-badge--neutral ds-badge--soft ds-badge--border ds-agent-card__tool">
                @if (icons().get(tool.id); as icon) {
                  <span class="ds-badge__lead" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon" /></span>
                }
                <span class="ds-badge__label">{{ tool.name }}</span>
              </span>
            </li>
          }
          @if (rest(); as names) {
            <li>
              <span class="ds-badge ds-badge--sm ds-badge--neutral ds-badge--soft ds-badge--border ds-agent-card__tool" [title]="names">
                <span class="ds-badge__label"><span aria-hidden="true">{{ t().more(tools().length - shown().length) }}</span><span class="ds-agent-card__hidden">{{ names }}</span></span>
              </span>
            </li>
          }
        </ul>
      }
    </ng-template>
  `,
})
export class DsAgentCard {
  readonly name = input.required<string>();
  /** What it does: "Books visits and answers patient questions". */
  readonly role = input.required<string>();
  readonly status = input<AgentStatus>('ready');
  /** While working: how many tasks it has. */
  readonly tasks = input(1);
  /** While paused: who paused it. */
  readonly pausedBy = input<string>();
  /** Says the state in other words: "Offline since 6:00 PM". */
  readonly statusText = input<string>();
  /** Beside the state: "Last run 12 min ago", "Back at 8:00 AM". */
  readonly note = input<string>();
  /** The apps it can use (logos by `<ng-template dsAgentCardIcon>`); they dim while it is offline. */
  readonly tools = input<AgentCardTool[]>([]);
  /** Three numbers from the last 30 days. */
  readonly figures = input<AgentCardFigure[]>([]);
  /** The one thing it checks with a person first. */
  readonly asksFirst = input<string>();
  /** `sm`: the hover card of an @mention, without the numbers and the buttons. */
  readonly size = input<'default' | 'sm'>('default');
  /** Shows View activity (`(viewActivity)`). */
  readonly viewActivityButton = input(false, { transform: (v: unknown) => v !== false && v !== undefined && v !== null });
  /** Shows Assign task (`(assign)`), which waits while the agent is paused or offline. */
  readonly assignButton = input(false, { transform: (v: unknown) => v !== false && v !== undefined && v !== null });
  readonly labels = input<Partial<AgentCardLabels>>({});

  readonly viewActivity = output<void>();
  readonly assign = output<void>();

  protected readonly id = uniqueId('ds-agent-card');
  private readonly iconTemplates = contentChildren(DsAgentCardIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly t = computed<AgentCardLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly small = computed(() => this.size() === 'sm');
  protected readonly takesWork = computed(() => agentTakesWork(this.status()));
  protected readonly classes = computed(() => ['ds-agent-card', `ds-agent-card--${this.status()}`, this.small() && 'ds-agent-card--sm'].filter(Boolean).join(' '));
  protected readonly state = computed(() => {
    const t = this.t();
    const status = this.status();
    return this.statusText() ?? (status === 'ready' ? t.ready : status === 'working' ? t.working(this.tasks()) : status === 'paused' ? t.paused(this.pausedBy()) : t.offline);
  });
  protected readonly shown = computed(() => (this.small() ? this.tools().slice(0, SMALL_TOOLS) : this.tools()));
  protected readonly rest = computed(() =>
    this.tools()
      .slice(this.shown().length)
      .map((tool) => tool.name)
      .join(', '),
  );
}
