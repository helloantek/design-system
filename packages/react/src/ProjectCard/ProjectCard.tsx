import { PROJECT_STATUSES, projectCounts, projectOpen, projectRing, type ProjectStatus } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiCheckLine } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { Badge, type BadgeColor } from '../Badge';
import { DropdownMenu, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '../DropdownMenu';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-project-card*); this component only renders the markup.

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
  /** The ring read out: "3 of 5 subtasks open". */
  ring: (open: number, total: number) => string;
  all: (total: number) => string;
  filters: string;
  /** The status picker's name. */
  changeStatus: string;
  /** A person's button: "Show Maya's subtasks". */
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

export interface ProjectCardProps {
  /** The project: "Onboarding flow". */
  name: string;
  /** The project's status (controlled); `defaultStatus` uncontrolled. */
  status?: ProjectStatus;
  defaultStatus?: ProjectStatus;
  onStatusChange?: (status: ProjectStatus) => void;
  /** When it is due or was done: "Due Oct 24", "2 days late", "Done Oct 22". */
  due?: ReactNode;
  /** Past its due date: the date turns red. */
  overdue?: boolean;
  people: ProjectPerson[];
  subtasks: ProjectSubtask[];
  /** Unfolded (controlled). Otherwise it unfolds while hovered, or when its name is pressed. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The subtasks shown (controlled); `defaultFilter` uncontrolled ("all"). */
  filter?: ProjectFilter;
  defaultFilter?: ProjectFilter;
  onFilterChange?: (filter: ProjectFilter) => void;
  /** The person pointed at, whose subtasks light up (controlled); `defaultPerson` uncontrolled. */
  person?: string | null;
  defaultPerson?: string | null;
  onPersonChange?: (person: string | null) => void;
  /** Opens the status picker on first render. */
  defaultStatusOpen?: boolean;
  labels?: Partial<ProjectCardLabels>;
  className?: string;
}

/** A subtask's status mark: a green check, the blue spinner, a dashed amber ring or an empty one. */
function StatusMark({ status, label }: { status: ProjectStatus; label: string }) {
  return (
    <span className={`ds-project-card__mark ds-project-card__mark--${status}`}>
      {status === 'done' ? <RiCheckLine aria-hidden /> : status === 'progress' ? <Spinner decorative /> : null}
      <span className="ds-project-card__hidden">{label}</span>
    </span>
  );
}

/**
 * Figma pattern "Project Card": a project in two lines that quietly unfolds. A ring with one segment per subtask,
 * coloured by its status, and the number still open in the middle; the name, a status you can change and the due date;
 * the people on it. Hovering (or pressing the name) unfolds the subtasks with their owner and filters by status;
 * pointing at a person lights their subtasks; the status opens a short picker; a finished project closes its ring in
 * green with a check.
 */
export function ProjectCard({
  name,
  status: statusProp,
  defaultStatus = 'todo',
  onStatusChange,
  due,
  overdue = false,
  people,
  subtasks,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  filter: filterProp,
  defaultFilter = 'all',
  onFilterChange,
  person: personProp,
  defaultPerson = null,
  onPersonChange,
  defaultStatusOpen = false,
  labels,
  className,
}: ProjectCardProps) {
  const t = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const id = useId();
  const [statusState, setStatusState] = useState(defaultStatus);
  const status = statusProp ?? statusState;
  const [pinned, setPinned] = useState(defaultOpen);
  const [hovered, setHovered] = useState(false);
  const open = openProp ?? (pinned || hovered);
  const [filterState, setFilterState] = useState<ProjectFilter>(defaultFilter);
  const filter = filterProp ?? filterState;
  const [personState, setPersonState] = useState<string | null>(defaultPerson);
  const person = personProp === undefined ? personState : personProp;
  const [pickerOpen, setPickerOpen] = useState(defaultStatusOpen);

  const statuses = subtasks.map((s) => s.status);
  const left = projectOpen(statuses);
  const done = status === 'done';
  const ring = projectRing(done ? statuses.map(() => 'done' as const) : statuses);
  const counts = projectCounts(statuses);
  const shown = filter === 'all' ? subtasks : subtasks.filter((s) => s.status === filter);
  const byId = new Map(people.map((p) => [p.id, p]));
  const initials = (p: ProjectPerson | undefined) => p?.initials ?? p?.name.charAt(0) ?? '?';

  const setOpen = (next: boolean) => {
    setPinned(next);
    onOpenChange?.(next);
  };
  const hover = (next: boolean) => {
    setHovered(next);
    if (openProp === undefined && !pinned) onOpenChange?.(next);
  };
  const point = (next: string | null) => {
    if (personProp === undefined) setPersonState(next);
    onPersonChange?.(next);
  };
  const pickFilter = (next: ProjectFilter) => {
    if (filterProp === undefined) setFilterState(next);
    onFilterChange?.(next);
  };
  const pickStatus = (next: string) => {
    if (statusProp === undefined) setStatusState(next as ProjectStatus);
    onStatusChange?.(next as ProjectStatus);
    setPickerOpen(false);
  };

  return (
    <section
      className={['ds-project-card', open && 'ds-project-card--open', done && 'ds-project-card--done', className].filter(Boolean).join(' ')}
      aria-labelledby={`${id}-name`}
      onMouseEnter={() => hover(true)}
      onMouseLeave={() => {
        hover(false);
        point(null);
      }}
    >
      <div className="ds-project-card__summary">
        <span className="ds-project-card__ring" role="img" aria-label={t.ring(left, subtasks.length)}>
          <svg viewBox="0 0 30 30" aria-hidden="true">
            {ring.map((s, i) => (
              <path key={i} className={`ds-project-card__segment ds-project-card__segment--${s.status}`} d={s.d} />
            ))}
          </svg>
          {done ? (
            <span className="ds-project-card__ring-check" aria-hidden="true">
              <RiCheckLine />
            </span>
          ) : (
            <span className="ds-project-card__left" aria-hidden="true">
              {left}
            </span>
          )}
        </span>
        <div className="ds-project-card__text">
          <h3 className="ds-project-card__title">
            <button type="button" className="ds-project-card__name" id={`${id}-name`} aria-expanded={open} aria-controls={`${id}-details`} onClick={() => setOpen(openProp === undefined ? !pinned : !open)}>
              {name}
            </button>
          </h3>
          <div className="ds-project-card__meta">
            <DropdownMenu
              trigger={
                <button type="button" className="ds-project-card__status" aria-label={`${t.changeStatus}: ${t.status[status]}`}>
                  <Badge variant="tint" color={BADGE[status]}>
                    {t.status[status]}
                    <span className="ds-project-card__chevron" aria-hidden="true">
                      <RiArrowDownSLine />
                    </span>
                  </Badge>
                </button>
              }
              className="ds-project-card__picker"
              open={pickerOpen}
              onOpenChange={setPickerOpen}
              aria-label={t.changeStatus}
            >
              <DropdownMenuRadioGroup value={status} onValueChange={pickStatus}>
                {PROJECT_STATUSES.map((s) => (
                  <DropdownMenuRadioItem key={s} value={s} icon={<span className={`ds-project-card__dot ds-project-card__dot--${s}`} />}>
                    {t.status[s]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenu>
            {due && <span className={['ds-project-card__due', overdue && 'ds-project-card__due--late'].filter(Boolean).join(' ')}>{due}</span>}
          </div>
        </div>
        <ul className="ds-project-card__people" aria-label={t.people}>
          {people.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={['ds-project-card__person', person === p.id && 'ds-project-card__person--lit', person !== null && person !== p.id && 'ds-project-card__person--dim'].filter(Boolean).join(' ')}
                aria-label={t.person(p.name)}
                aria-pressed={person === p.id}
                onMouseEnter={() => point(p.id)}
                onMouseLeave={() => point(null)}
                onFocus={() => point(p.id)}
                onBlur={() => point(null)}
                onClick={() => {
                  point(person === p.id ? null : p.id);
                  if (!open) setOpen(true);
                }}
              >
                <Avatar size="xs" initials={initials(p)} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="ds-project-card__details" id={`${id}-details`} hidden={!open}>
        <div className="ds-project-card__filters" role="group" aria-label={t.filters}>
          <button type="button" className="ds-project-card__filter" aria-pressed={filter === 'all'} onClick={() => pickFilter('all')}>
            {t.all(subtasks.length)}
          </button>
          {PROJECT_STATUSES.map((s) => (
            <button key={s} type="button" className="ds-project-card__filter" aria-pressed={filter === s} disabled={counts[s] === 0 && filter !== s} onClick={() => pickFilter(s)}>
              <span className={`ds-project-card__dot ds-project-card__dot--${s}`} aria-hidden="true" />
              {t.status[s]}
            </button>
          ))}
        </div>
        <ul className="ds-project-card__subtasks" aria-label={t.subtasks}>
          {shown.map((s) => {
            const owner = byId.get(s.owner);
            return (
              <li
                key={s.id}
                className={[
                  'ds-project-card__subtask',
                  `ds-project-card__subtask--${s.status}`,
                  person !== null && (person === s.owner ? 'ds-project-card__subtask--lit' : 'ds-project-card__subtask--dim'),
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <StatusMark status={s.status} label={t.status[s.status]} />
                <span className="ds-project-card__subtask-title">{s.title}</span>
                <Avatar size="xs" initials={initials(owner)} name={owner?.name} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
