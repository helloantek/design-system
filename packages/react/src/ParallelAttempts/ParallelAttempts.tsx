import { attemptsFinished, attemptsSettled, bestAttempt, rankAttempts, type AttemptStatus } from '@helloantek/ds-core';
import { RiArrowGoBackLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type HTMLAttributes, type Ref } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-parallel-attempts*); this component only renders the markup.

export type { AttemptStatus };

/** One way the agent tries the task. */
export interface ParallelAttempt {
  id: string;
  /** Its letter: "A". */
  mark: string;
  /** The model it runs on: "Sonnet". */
  model: string;
  /** How it goes about the task: "Add a search index". */
  approach: string;
  status: AttemptStatus;
  /** The step it is on while running, the outcome once done, why it failed: "Writing the migration". */
  detail?: string;
  /** 0–100: how far it got (running, or where it failed). */
  progress?: number;
  /** 0–100, once done; the bar shows it. */
  score?: number;
  /** How long it took: "3:10". */
  time?: string;
  /** What it cost: "$0.21". */
  cost?: string;
}

export interface ParallelAttemptsLabels {
  /** The heading: "Best of 3". */
  title: (count: number) => string;
  list: string;
  progress: (finished: number, total: number) => string;
  percent: (progress: number) => string;
  score: (score: number) => string;
  failed: string;
  best: string;
  bestScore: string;
  yourPick: string;
  use: string;
  undo: string;
  open: string;
  /** The footer once the best is picked: "Picked A: the fastest page with every test passing". */
  pickedBest: (mark: string, summary?: string) => string;
  /** The footer once another is picked: "You picked C instead of the best score". */
  pickedOther: (mark: string) => string;
}

const defaultLabels: ParallelAttemptsLabels = {
  title: (count) => `Best of ${count}`,
  list: 'Attempts',
  progress: (finished, total) => `${finished} of ${total} done`,
  percent: (progress) => `${Math.round(progress)}%`,
  score: (score) => `Score ${score}`,
  failed: 'Failed',
  best: 'Best',
  bestScore: 'Best score',
  yourPick: 'Your pick',
  use: 'Use this one',
  undo: 'Undo',
  open: 'Open the change',
  pickedBest: (mark, summary) => (summary ? `Picked ${mark}: ${summary}` : `Picked ${mark}`),
  pickedOther: (mark) => `You picked ${mark} instead of the best score`,
};

export interface ParallelAttemptsProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** Defaults to "Best of" the number of attempts. */
  title?: string;
  /** The task: "Speed up the search page". */
  task?: string;
  attempts: ParallelAttempt[];
  /** What they cost together: "$0.29". */
  cost?: string;
  /** Why the best one won, after "Picked A:". */
  summary?: string;
  /** The attempt picked once all have finished (controlled); by default the best. */
  picked?: string;
  defaultPicked?: string;
  onPickedChange?: (id: string) => void;
  /** Open the change of the picked attempt: its id. Without it, there is no button. */
  onOpen?: (id: string) => void;
  /** Texts, for other languages. */
  labels?: Partial<ParallelAttemptsLabels>;
}

/**
 * Figma pattern "Parallel Attempts": an agent tries the same task several ways at once and the best one wins. Every
 * attempt is a row with its model, its approach, the step it is on and a live bar; when it finishes it gets a score.
 * Once all have finished they are ranked: the best is marked and picked, a failed one says why, and another can be
 * picked (Use this one), with Undo back to the best.
 */
export const ParallelAttempts = withRef(function ParallelAttempts({ ref, title, task, attempts, cost, summary, picked: pickedProp, defaultPicked, onPickedChange, onOpen, labels: labelsProp = {}, className, ...rest }: ParallelAttemptsProps) {
  const t = { ...defaultLabels, ...labelsProp };
  const id = useId();
  const best = bestAttempt(attempts);
  const settled = attemptsSettled(attempts);
  const [uncontrolled, setUncontrolled] = useState(defaultPicked);
  const pickedId = pickedProp ?? uncontrolled ?? best?.id;
  const picked = settled ? attempts.find((a) => a.id === pickedId && a.status === 'done') ?? best : undefined;
  const footer = useRef<HTMLElement>(null);
  const [moved, setMoved] = useState(0);
  const pick = (next: string) => {
    if (pickedProp === undefined) setUncontrolled(next);
    onPickedChange?.(next);
    setMoved((n) => n + 1);
  };
  // The button pressed goes away (Use this one, Undo): focus moves to the footer's first button.
  useEffect(() => {
    if (moved) footer.current?.querySelector<HTMLElement>('.ds-button')?.focus();
  }, [moved]);
  const ordered = rankAttempts(attempts, picked?.id);

  return (
    <section
      {...rest}
      ref={ref}
      className={['ds-parallel-attempts', settled && 'ds-parallel-attempts--settled', className].filter(Boolean).join(' ')}
      aria-labelledby={task === undefined ? `${id}-title` : `${id}-title ${id}-task`}
    >
      <header className="ds-parallel-attempts__header">
        <h3 className="ds-parallel-attempts__title" id={`${id}-title`}>
          {title ?? t.title(attempts.length)}
        </h3>
        {task !== undefined && (
          <p className="ds-parallel-attempts__task" id={`${id}-task`}>
            {task}
          </p>
        )}
        <p className="ds-parallel-attempts__progress">
          <span>{t.progress(attemptsFinished(attempts), attempts.length)}</span>
          {cost !== undefined && <span className="ds-parallel-attempts__cost">{cost}</span>}
        </p>
      </header>
      <ol className="ds-parallel-attempts__list" aria-label={t.list}>
        {ordered.map((attempt) => {
          const isBest = attempt === best;
          const isPicked = attempt === picked;
          const width = attempt.status === 'done' ? attempt.score : attempt.progress;
          const badge = !picked ? null : isPicked && isBest ? (
            <Badge variant="tint" color="green">
              {t.best}
            </Badge>
          ) : isPicked ? (
            <Badge variant="tint" color="blue">
              {t.yourPick}
            </Badge>
          ) : isBest ? (
            <Badge variant="soft" color="neutral" border>
              {t.bestScore}
            </Badge>
          ) : null;
          const classes = [
            'ds-parallel-attempts__attempt',
            `ds-parallel-attempts__attempt--${attempt.status}`,
            isPicked && 'ds-parallel-attempts__attempt--picked',
            isBest && 'ds-parallel-attempts__attempt--best',
          ];
          return (
            <li key={attempt.id} data-attempt={attempt.id} className={classes.filter(Boolean).join(' ')}>
              <span className="ds-parallel-attempts__mark">{attempt.mark}</span>
              <span className="ds-parallel-attempts__text">
                <span className="ds-parallel-attempts__who" id={`${id}-${attempt.id}`}>
                  <span className="ds-parallel-attempts__model">{attempt.model}</span>
                  <span className="ds-parallel-attempts__dot" aria-hidden="true">
                    ·
                  </span>
                  <span className="ds-parallel-attempts__approach">{attempt.approach}</span>
                  {badge}
                </span>
                {attempt.detail !== undefined && <span className="ds-parallel-attempts__detail">{attempt.detail}</span>}
              </span>
              <span className="ds-parallel-attempts__bar" aria-hidden="true">
                <span className="ds-parallel-attempts__fill" style={{ width: `${Math.max(0, Math.min(100, width ?? 0))}%` }} />
              </span>
              <span className="ds-parallel-attempts__numbers">
                <span className="ds-parallel-attempts__figure">
                  {attempt.status === 'failed' ? t.failed : attempt.status === 'done' ? t.score(attempt.score ?? 0) : t.percent(attempt.progress ?? 0)}
                </span>
                <span className="ds-parallel-attempts__meta">{attempt.status === 'running' ? attempt.cost : [attempt.time, attempt.cost].filter(Boolean).join(' · ')}</span>
              </span>
              {settled && (
                <span className="ds-parallel-attempts__action">
                  {attempt.status === 'done' && !isPicked && (
                    <Button variant="ghost" size="xs" aria-describedby={`${id}-${attempt.id}`} onClick={() => pick(attempt.id)}>
                      {t.use}
                    </Button>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {picked && (
        <footer ref={footer} className="ds-parallel-attempts__footer">
          <p className="ds-parallel-attempts__note" role="status">
            {picked === best ? t.pickedBest(picked.mark, summary) : t.pickedOther(picked.mark)}
          </p>
          {best && picked !== best && (
            <Button variant="ghost" size="sm" leadingIcon={<RiArrowGoBackLine />} onClick={() => pick(best.id)}>
              {t.undo}
            </Button>
          )}
          {onOpen && (
            <Button size="sm" onClick={() => onOpen(picked.id)}>
              {t.open}
            </Button>
          )}
        </footer>
      )}
    </section>
  );
});
