import { guideGroupDone, guideOpenGroup, guideProgress, guideTaskStates, toggleId } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowUpSLine, RiCheckLine, RiCloseLine, RiCollapseDiagonalLine } from '@remixicon/react';
import { useId, useState } from 'react';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Progress } from '../Progress';

// Styles live in @helloantek/ds-css (classes ds-setup-guide*); this component renders the markup. Which tasks are ready
// or locked, which group opens and the count come from ds-core (onboarding.ts), shared with the Angular adapter.

export interface SetupGuideTask {
  id: string;
  label: string;
}

export interface SetupGuideGroup {
  id: string;
  title: string;
  tasks: SetupGuideTask[];
}

export interface SetupGuideLabels {
  edit: string;
  editDone: string;
  fold: string;
  unfold: string;
  close: string;
  dismiss: string;
  /** Read for the bar: "4 of 6 tasks done". */
  progress: (done: number, total: number) => string;
  /** A group's size in Edit: "3 tasks". */
  tasks: (count: number) => string;
  /** When every task is done. */
  doneTitle: string;
  doneText: string;
  /** Read after a task's label while it waits for the one before it. */
  locked: string;
}

const LABELS: SetupGuideLabels = {
  edit: 'Edit',
  editDone: 'Done',
  fold: 'Fold',
  unfold: 'Open',
  close: 'Close',
  dismiss: 'Dismiss',
  progress: (done, total) => `${done} of ${total} tasks done`,
  tasks: (count) => `${count} ${count === 1 ? 'task' : 'tasks'}`,
  doneTitle: 'Setup complete',
  doneText: 'Everything is set up.',
  locked: 'after the task before it',
};

export interface SetupGuideProps {
  /** "Setup guide". */
  title: string;
  groups: SetupGuideGroup[];
  /** The tasks done (ids); leave out for uncontrolled. */
  done?: string[];
  defaultDone?: string[];
  onDoneChange?: (done: string[]) => void;
  /** A ready task pressed. Uncontrolled, it marks the task done; a done task pressed again is undone. */
  onTask?: (id: string) => void;
  /** Groups hidden in Edit. */
  hidden?: string[];
  defaultHidden?: string[];
  onHiddenChange?: (hidden: string[]) => void;
  /** The open group; by default the first one not done (`null`: none). */
  openGroup?: string | null;
  defaultOpenGroup?: string | null;
  onOpenGroupChange?: (group: string | null) => void;
  /** Edit: choose the groups you need. */
  editing?: boolean;
  defaultEditing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  /** Folded into a small bar. */
  folded?: boolean;
  defaultFolded?: boolean;
  onFoldedChange?: (folded: boolean) => void;
  /** The × in the header. */
  onClose?: () => void;
  /** Dismiss, once every task is done. */
  onDismiss?: () => void;
  labels?: Partial<SetupGuideLabels>;
  className?: string;
}

const check = (
  <span className="ds-setup-guide__status ds-setup-guide__status--done" aria-hidden>
    <RiCheckLine />
  </span>
);

/**
 * An onboarding panel for a corner of the dashboard: a bar with how many tasks are done, then groups of tasks that open
 * one at a time. Each task unlocks the next (a locked one has a dashed ring); a finished task and a finished group
 * strike through and the next group opens. Edit hides groups you do not need; the panel folds into a small bar and
 * back; when everything is done it says so.
 */
export function SetupGuide({
  title,
  groups,
  done: doneProp,
  defaultDone = [],
  onDoneChange,
  onTask,
  hidden: hiddenProp,
  defaultHidden = [],
  onHiddenChange,
  openGroup: openProp,
  defaultOpenGroup,
  onOpenGroupChange,
  editing: editingProp,
  defaultEditing = false,
  onEditingChange,
  folded: foldedProp,
  defaultFolded = false,
  onFoldedChange,
  onClose,
  onDismiss,
  labels = {},
  className,
}: SetupGuideProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [uncontrolledDone, setUncontrolledDone] = useState(defaultDone);
  const done = doneProp ?? uncontrolledDone;
  const [uncontrolledHidden, setUncontrolledHidden] = useState(defaultHidden);
  const hidden = hiddenProp ?? uncontrolledHidden;
  // `undefined`: the group opens by itself (the first one not done).
  const [uncontrolledOpen, setUncontrolledOpen] = useState<string | null | undefined>(defaultOpenGroup);
  const chosenOpen = openProp !== undefined ? openProp : uncontrolledOpen;
  const [uncontrolledEditing, setUncontrolledEditing] = useState(defaultEditing);
  const editing = editingProp ?? uncontrolledEditing;
  const [uncontrolledFolded, setUncontrolledFolded] = useState(defaultFolded);
  const folded = foldedProp ?? uncontrolledFolded;

  // While editing, the bar still counts every group (as Figma's Edit draws it); hidden ones drop out after Done.
  const progress = guideProgress(groups, done, editing ? [] : hidden);
  const openGroup = chosenOpen === undefined ? guideOpenGroup(groups, done, hidden) : chosenOpen;
  const allDone = progress.total > 0 && progress.done === progress.total;

  const setOpen = (group: string | null | undefined) => {
    if (openProp === undefined) setUncontrolledOpen(group);
    onOpenGroupChange?.(group ?? guideOpenGroup(groups, done, hidden));
  };
  const setEditing = (value: boolean) => {
    if (editingProp === undefined) setUncontrolledEditing(value);
    onEditingChange?.(value);
  };
  const setFolded = (value: boolean) => {
    if (foldedProp === undefined) setUncontrolledFolded(value);
    onFoldedChange?.(value);
  };
  const press = (taskId: string, group: string) => {
    onTask?.(taskId);
    const next = toggleId(done, taskId);
    if (doneProp === undefined) setUncontrolledDone(next);
    onDoneChange?.(next);
    // A group just finished hands over to the next one.
    const g = groups.find((x) => x.id === group);
    if (g && guideGroupDone(g, next)) setOpen(undefined);
  };
  const pick = (group: string, keep: boolean) => {
    const next = toggleId(hidden, group, !keep);
    if (hiddenProp === undefined) setUncontrolledHidden(next);
    onHiddenChange?.(next);
  };

  const classes = ['ds-setup-guide', className].filter(Boolean).join(' ');
  const titleId = `${id}-title`;
  const bar = <Progress value={progress.done} max={progress.total} valueLabel={false} aria-label={t.progress(progress.done, progress.total)} />;
  const count = (
    <span className="ds-setup-guide__count" aria-hidden>
      {progress.done}/{progress.total}
    </span>
  );

  if (folded)
    return (
      <section className={classes} aria-labelledby={titleId}>
        <div className="ds-setup-guide__folded">
          <h3 className="ds-setup-guide__title" id={titleId}>
            {title}
          </h3>
          {bar}
          {count}
          <Button variant="ghost" size="xs" icon={<RiArrowUpSLine />} aria-label={t.unfold} aria-expanded={false} onClick={() => setFolded(false)} />
        </div>
      </section>
    );

  if (allDone && !editing)
    return (
      <section className={classes} aria-labelledby={titleId}>
        <div className="ds-setup-guide__done">
          <span className="ds-setup-guide__status ds-setup-guide__status--done ds-setup-guide__status--lg" aria-hidden>
            <RiCheckLine />
          </span>
          <h3 className="ds-setup-guide__done-title" id={titleId}>
            {t.doneTitle}
          </h3>
          <p className="ds-setup-guide__done-text">{t.doneText}</p>
          <Button variant="outline" size="sm" onClick={onDismiss}>
            {t.dismiss}
          </Button>
        </div>
      </section>
    );

  return (
    <section className={classes} aria-labelledby={titleId}>
      <div className="ds-setup-guide__header">
        <div className="ds-setup-guide__top">
          <h3 className="ds-setup-guide__title" id={titleId}>
            {title}
          </h3>
          <span className="ds-setup-guide__spacer" />
          {editing ? (
            <Button size="xs" onClick={() => setEditing(false)}>
              {t.editDone}
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="xs" onClick={() => setEditing(true)}>
                {t.edit}
              </Button>
              <Button variant="ghost" size="xs" icon={<RiCollapseDiagonalLine />} aria-label={t.fold} aria-expanded onClick={() => setFolded(true)} />
              <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.close} onClick={onClose} />
            </>
          )}
        </div>
        <div className="ds-setup-guide__progress">
          {bar}
          {count}
        </div>
      </div>
      <div className="ds-setup-guide__separator" aria-hidden />
      <div className="ds-setup-guide__groups">
        {editing
          ? groups.map((group) => (
              <label key={group.id} className="ds-setup-guide__pick">
                <Checkbox checked={!hidden.includes(group.id)} onCheckedChange={(keep) => pick(group.id, keep)} aria-labelledby={`${id}-${group.id}-pick`} />
                <span className="ds-setup-guide__pick-name" id={`${id}-${group.id}-pick`}>
                  {group.title}
                </span>
                <span className="ds-setup-guide__pick-count">{t.tasks(group.tasks.length)}</span>
              </label>
            ))
          : progress.groups.map((group) => {
              const isOpen = openGroup === group.id;
              const groupDone = guideGroupDone(group, done);
              const states = guideTaskStates(group, done);
              const tasksId = `${id}-${group.id}-tasks`;
              return (
                <div key={group.id} className={['ds-setup-guide__group', isOpen && 'ds-setup-guide__group--open', groupDone && 'ds-setup-guide__group--done'].filter(Boolean).join(' ')}>
                  <button type="button" className="ds-setup-guide__group-title" aria-expanded={isOpen} aria-controls={isOpen ? tasksId : undefined} onClick={() => setOpen(isOpen ? null : group.id)}>
                    {groupDone && check}
                    <span className="ds-setup-guide__group-name">{group.title}</span>
                    <span className="ds-setup-guide__chevron" aria-hidden>
                      {isOpen ? <RiArrowUpSLine /> : <RiArrowDownSLine />}
                    </span>
                  </button>
                  {isOpen && (
                    <ul className="ds-setup-guide__tasks" id={tasksId}>
                      {group.tasks.map((task, i) => {
                        const state = states[i];
                        return (
                          <li key={task.id}>
                            <button
                              type="button"
                              className={['ds-setup-guide__task', state !== 'ready' && `ds-setup-guide__task--${state}`].filter(Boolean).join(' ')}
                              aria-pressed={state === 'done'}
                              aria-description={state === 'locked' ? t.locked : undefined}
                              disabled={state === 'locked'}
                              onClick={() => press(task.id, group.id)}
                            >
                              {state === 'done' ? check : <span className={state === 'locked' ? 'ds-setup-guide__status ds-setup-guide__status--locked' : 'ds-setup-guide__status'} aria-hidden />}
                              <span className="ds-setup-guide__task-label">{task.label}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
      </div>
    </section>
  );
}
