import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, model, signal } from '@angular/core';
import { PROJECT_STATUSES, projectCounts, projectOpen, projectRing, type ProjectStatus } from '@helloantek/ds-core';
import { DsAvatar } from '../avatar/avatar';
import { DsBadge, type BadgeColor } from '../badge/badge';
import { DsDropdownIcon, DsDropdownMenu, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLine, riCheckLine, riCheckLineHidden } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-project-card*); this component renders ds-react's ProjectCard markup.

export type { ProjectStatus };

/** Someone on the project: "Maya", shown as "M". */
export interface ProjectPerson {
  id: string;
  name: string;
  /** Defaults to the name's first letter. */
  initials?: string;
}

/** A subtask: its title, status and owner (a person's `id`). */
export interface ProjectSubtask {
  id: string;
  title: string;
  status: ProjectStatus;
  owner: string;
}

/** Which subtasks the list shows: all of them or those of one status. */
export type ProjectFilter = 'all' | ProjectStatus;

export interface ProjectCardLabels {
  status: Record<ProjectStatus, string>;
  ring: (open: number, total: number) => string;
  all: (total: number) => string;
  filters: string;
  changeStatus: string;
  person: (name: string) => string;
  people: string;
  subtasks: string;
}

const LABELS: ProjectCardLabels = {
  status: { todo: 'To do', progress: 'In progress', review: 'In review', done: 'Done' },
  ring: (open, total) => `${open} of ${total} subtasks open`,
  all: (total) => `All ${total}`,
  filters: 'Show subtasks',
  changeStatus: 'Change status',
  person: (name) => `Show ${name}'s subtasks`,
  people: 'People',
  subtasks: 'Subtasks',
};

const BADGE: Record<ProjectStatus, BadgeColor> = { todo: 'neutral', progress: 'blue', review: 'amber', done: 'green' };

/**
 * Figma pattern "Project Card" (`<section dsProjectCard>`): a project in two lines that quietly unfolds. A ring with
 * one segment per subtask, coloured by its status, and the number still open in the middle; the name, a status that
 * opens a short picker and the due date; the people on it. Hovering (or pressing the name) unfolds the subtasks with
 * their owner and filters them by status; pointing at a person lights their subtasks; a finished project closes its
 * ring in green with a check.
 *
 *     <section dsProjectCard name="Onboarding flow" [(status)]="status" due="Due Oct 24" [people]="people" [subtasks]="subtasks"></section>
 */
@Component({
  selector: 'section[dsProjectCard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAvatar, DsBadge, DsDropdownIcon, DsDropdownMenu, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownMenuTrigger, DsSpinner],
  host: {
    '[class]': "'ds-project-card' + (shownOpen() ? ' ds-project-card--open' : '') + (status() === 'done' ? ' ds-project-card--done' : '')",
    '[attr.aria-labelledby]': 'id + "-name"',
    '(mouseenter)': 'hover(true)',
    '(mouseleave)': 'hover(false); point(null)',
    '[attr.name]': 'null',
    '[attr.status]': 'null',
    '[attr.due]': 'null',
    '[attr.overdue]': 'null',
    '[attr.people]': 'null',
    '[attr.subtasks]': 'null',
    '[attr.open]': 'null',
    '[attr.filter]': 'null',
    '[attr.person]': 'null',
    '[attr.statusOpen]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-project-card__summary">
      <span class="ds-project-card__ring" role="img" [attr.aria-label]="t().ring(left(), subtasks().length)">
        <svg viewBox="0 0 30 30" aria-hidden="true">
          @for (s of ring(); track $index) {
            <path [attr.class]="'ds-project-card__segment ds-project-card__segment--' + s.status" [attr.d]="s.d"></path>
          }
        </svg>
        @if (status() === 'done') {
          <span class="ds-project-card__ring-check" aria-hidden="true">${riCheckLine}</span>
        } @else {
          <span class="ds-project-card__left" aria-hidden="true">{{ left() }}</span>
        }
      </span>
      <div class="ds-project-card__text">
        <h3 class="ds-project-card__title">
          <button type="button" class="ds-project-card__name" [id]="id + '-name'" [attr.aria-expanded]="shownOpen()" [attr.aria-controls]="id + '-details'" (click)="setOpen(!open())">{{ name() }}</button>
        </h3>
        <div class="ds-project-card__meta">
          <div dsDropdownMenu menuClass="ds-project-card__picker" [(open)]="statusOpen" [aria-label]="t().changeStatus">
            <button type="button" dsDropdownMenuTrigger class="ds-project-card__status" [attr.aria-label]="t().changeStatus + ': ' + t().status[status()]">
              <span dsBadge variant="tint" [color]="badge()">{{ t().status[status()] }}<span class="ds-project-card__chevron" aria-hidden="true">${riArrowDownSLine}</span></span>
            </button>
            <div dsDropdownMenuRadioGroup [value]="status()" (valueChange)="pickStatus($event)">
              @for (s of statuses; track s) {
                <div dsDropdownMenuRadioItem [value]="s"><span dsDropdownIcon [class]="'ds-project-card__dot ds-project-card__dot--' + s"></span>{{ t().status[s] }}</div>
              }
            </div>
          </div>
          @if (due()) {
            <span [class]="overdue() ? 'ds-project-card__due ds-project-card__due--late' : 'ds-project-card__due'">{{ due() }}</span>
          }
        </div>
      </div>
      <ul class="ds-project-card__people" [attr.aria-label]="t().people">
        @for (p of people(); track p.id) {
          <li>
            <button
              type="button"
              [class]="personClass(p.id)"
              [attr.aria-label]="t().person(p.name)"
              [attr.aria-pressed]="person() === p.id"
              (mouseenter)="point(p.id)"
              (mouseleave)="point(null)"
              (focus)="point(p.id)"
              (blur)="point(null)"
              (click)="pressPerson(p.id)"
            >
              <span dsAvatar size="xs" [initials]="initials(p)"></span>
            </button>
          </li>
        }
      </ul>
    </div>
    <div class="ds-project-card__details" [id]="id + '-details'" [hidden]="!shownOpen()">
      <div class="ds-project-card__filters" role="group" [attr.aria-label]="t().filters">
        <button type="button" class="ds-project-card__filter" [attr.aria-pressed]="filter() === 'all'" (click)="pickFilter('all')">{{ t().all(subtasks().length) }}</button>
        @for (s of statuses; track s) {
          <button type="button" class="ds-project-card__filter" [attr.aria-pressed]="filter() === s" [disabled]="counts()[s] === 0 && filter() !== s" (click)="pickFilter(s)">
            <span [class]="'ds-project-card__dot ds-project-card__dot--' + s" aria-hidden="true"></span>{{ t().status[s] }}
          </button>
        }
      </div>
      <ul class="ds-project-card__subtasks" [attr.aria-label]="t().subtasks">
        @for (s of shown(); track s.id) {
          <li [class]="subtaskClass(s)">
            <span [class]="'ds-project-card__mark ds-project-card__mark--' + s.status">
              @if (s.status === 'done') {
                ${riCheckLineHidden}
              } @else if (s.status === 'progress') {
                <span dsSpinner decorative></span>
              }
              <span class="ds-project-card__hidden">{{ t().status[s.status] }}</span>
            </span>
            <span class="ds-project-card__subtask-title">{{ s.title }}</span>
            <span dsAvatar size="xs" [initials]="initials(owner(s))" [name]="owner(s)?.name"></span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class DsProjectCard {
  /** The project: "Onboarding flow". */
  readonly name = input.required<string>();
  /** The project's status (two-way bindable). */
  readonly status = model<ProjectStatus>('todo');
  /** When it is due or was done: "Due Oct 24", "2 days late", "Done Oct 22". */
  readonly due = input<string>();
  /** Past its due date: the date turns red. */
  readonly overdue = input(false, { transform: booleanAttribute });
  readonly people = input.required<ProjectPerson[]>();
  readonly subtasks = input.required<ProjectSubtask[]>();
  /** Unfolded (two-way bindable); it also unfolds while hovered. */
  readonly open = model(false);
  /** The subtasks shown (two-way bindable). */
  readonly filter = model<ProjectFilter>('all');
  /** The person pointed at, whose subtasks light up (two-way bindable). */
  readonly person = model<string | null>(null);
  /** The status picker is open (two-way bindable). */
  readonly statusOpen = model(false);
  readonly labels = input<Partial<ProjectCardLabels>>({});

  protected readonly id = uniqueId('ds-project-card');
  protected readonly statuses = PROJECT_STATUSES;
  private readonly hovered = signal(false);
  protected readonly t = computed<ProjectCardLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, status: { ...LABELS.status, ...labels.status } };
  });
  protected readonly shownOpen = computed(() => this.open() || this.hovered());
  protected readonly left = computed(() => projectOpen(this.subtasks().map((s) => s.status)));
  protected readonly counts = computed(() => projectCounts(this.subtasks().map((s) => s.status)));
  protected readonly ring = computed(() => {
    const statuses = this.subtasks().map((s) => s.status);
    return projectRing(this.status() === 'done' ? statuses.map(() => 'done' as const) : statuses);
  });
  protected readonly badge = computed(() => BADGE[this.status()]);
  protected readonly shown = computed(() => (this.filter() === 'all' ? this.subtasks() : this.subtasks().filter((s) => s.status === this.filter())));

  protected initials(p: ProjectPerson | undefined) {
    return p?.initials ?? p?.name.charAt(0) ?? '?';
  }

  protected owner(s: ProjectSubtask) {
    return this.people().find((p) => p.id === s.owner);
  }

  protected personClass(id: string) {
    const person = this.person();
    return ['ds-project-card__person', person === id && 'ds-project-card__person--lit', person !== null && person !== id && 'ds-project-card__person--dim'].filter(Boolean).join(' ');
  }

  protected subtaskClass(s: ProjectSubtask) {
    const person = this.person();
    return ['ds-project-card__subtask', `ds-project-card__subtask--${s.status}`, person !== null && (person === s.owner ? 'ds-project-card__subtask--lit' : 'ds-project-card__subtask--dim')].filter(Boolean).join(' ');
  }

  protected setOpen(next: boolean) {
    this.open.set(next);
  }

  protected hover(next: boolean) {
    this.hovered.set(next);
  }

  protected point(next: string | null) {
    this.person.set(next);
  }

  protected pressPerson(id: string) {
    this.person.set(this.person() === id ? null : id);
    if (!this.shownOpen()) this.open.set(true);
  }

  protected pickFilter(next: ProjectFilter) {
    this.filter.set(next);
  }

  protected pickStatus(next: string | null) {
    if (!next) return;
    this.status.set(next as ProjectStatus);
    this.statusOpen.set(false);
  }
}
