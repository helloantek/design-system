import { checkpointLines, type CheckpointLine } from '@helloantek/ds-core';
import { RiArrowGoBackLine, RiFolder3Line, RiGitBranchLine } from '@remixicon/react';
import { useId, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-agent-checkpoints*); this component only renders the markup.

/** Where a checkpoint stands: made, still being made, failed, or stopped by a rewind while the agent worked. */
export type AgentCheckpointStatus = 'done' | 'running' | 'failed' | 'stopped';

/** One checkpoint of the run. */
export interface AgentCheckpoint {
  id: string;
  /** What the agent did: "Built the plan table". */
  label: ReactNode;
  status?: AgentCheckpointStatus;
  /** The tool's 14 px logo, in `currentColor`. */
  icon?: ReactNode;
  /** How many files it changed. */
  files?: number;
  /** When, on the run's clock: "1:02". */
  time?: ReactNode;
  /** Left behind by a rewind: it stays, faded; the new attempt branches out past it. */
  abandoned?: boolean;
}

export interface AgentCheckpointsLabels {
  title: string;
  list: string;
  rewind: string;
  failed: string;
  stopped: string;
  /** Read out for a checkpoint left behind. */
  abandoned: string;
  files: (count: number) => string;
}

const defaultLabels: AgentCheckpointsLabels = {
  title: 'Checkpoints',
  list: 'Checkpoints',
  rewind: 'Rewind',
  failed: 'Failed',
  stopped: 'Stopped',
  abandoned: 'left behind',
  files: (count) => (count === 1 ? '1 file' : `${count} files`),
};

export interface AgentCheckpointsProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** Defaults to "Checkpoints". */
  title?: ReactNode;
  /** The run: "Update the pricing page". */
  task?: ReactNode;
  /** How many and what they cost: "4 checkpoints · $0.13", "Attempt 2 · $0.22". */
  meta?: ReactNode;
  checkpoints: AgentCheckpoint[];
  /** The checkpoint the run is at; by default the last one not left behind or stopped. */
  current?: string;
  /** Rewind to a checkpoint: its id. Without it, there is no Rewind. */
  onRewind?: (id: string) => void;
  /** Texts, for other languages. */
  labels?: Partial<AgentCheckpointsLabels>;
}

/** The line beside a checkpoint: lanes at 6 and 22 px, the dot at 15. */
function Line({ line }: { line: CheckpointLine }) {
  const x = line.lane === 0 ? 6 : 22;
  const big = line.dot === 'current' || line.dot === 'failed';
  return (
    <svg className="ds-agent-checkpoints__line" viewBox="0 0 28 30" aria-hidden="true">
      {line.up && <path className={`ds-agent-checkpoints__seg ds-agent-checkpoints__seg--${line.up}`} d={`M${x} 0V15`} />}
      {line.down && <path className={`ds-agent-checkpoints__seg ds-agent-checkpoints__seg--${line.down}`} d={`M${x} 15V30`} />}
      {line.branch && (
        <path className={`ds-agent-checkpoints__seg ds-agent-checkpoints__seg--${line.branch.tone}`} d={line.branch.shape === 'curve' ? 'M6 0C6 10 22 6 22 15V30' : 'M22 0V30'} />
      )}
      {big && <circle className="ds-agent-checkpoints__ring" cx={x} cy="15" r="5" />}
      <circle className={`ds-agent-checkpoints__dot ds-agent-checkpoints__dot--${line.dot}`} cx={x} cy="15" r={big ? 4 : 3} />
    </svg>
  );
}

/**
 * Figma pattern "Agent Checkpoints": an agent's run as a line of checkpoints, like git for agents. Each has the tool
 * it used, what it did, the files it changed and when; the way to the current checkpoint is blue. Pointed at or
 * focused, Rewind (`onRewind`) takes the place of its files and time; a new attempt then branches out, and the
 * checkpoints it left (`abandoned`) fade back but stay.
 */
export const AgentCheckpoints = withRef(function AgentCheckpoints({ ref, title, task, meta, checkpoints, current, onRewind, labels: labelsProp = {}, className, ...rest }: AgentCheckpointsProps) {
  const t = { ...defaultLabels, ...labelsProp };
  const id = useId();
  const currentIndex = current === undefined ? undefined : checkpoints.findIndex((c) => c.id === current);
  const lines = checkpointLines(checkpoints, currentIndex);
  const at = lines.findIndex((line) => line.dot === 'current' || line.dot === 'failed');

  return (
    <section {...rest} ref={ref} className={['ds-agent-checkpoints', className].filter(Boolean).join(' ')} aria-labelledby={task === undefined ? `${id}-title` : `${id}-title ${id}-task`}>
      <header className="ds-agent-checkpoints__header">
        <RiGitBranchLine aria-hidden />
        <h3 className="ds-agent-checkpoints__title" id={`${id}-title`}>
          {title ?? t.title}
        </h3>
        {task !== undefined && (
          <p className="ds-agent-checkpoints__task" id={`${id}-task`}>
            {task}
          </p>
        )}
        {meta !== undefined && <p className="ds-agent-checkpoints__meta">{meta}</p>}
      </header>
      <ol className="ds-agent-checkpoints__list" aria-label={t.list}>
        {checkpoints.map((checkpoint, index) => {
          const status = checkpoint.status ?? 'done';
          const rewindable = onRewind !== undefined && index !== at && !checkpoint.abandoned && (status === 'done' || status === 'failed');
          const classes = [
            'ds-agent-checkpoints__checkpoint',
            `ds-agent-checkpoints__checkpoint--${status}`,
            checkpoint.abandoned && 'ds-agent-checkpoints__checkpoint--abandoned',
            rewindable && 'ds-agent-checkpoints__checkpoint--rewindable',
          ];
          return (
            <li key={checkpoint.id} data-checkpoint={checkpoint.id} className={classes.filter(Boolean).join(' ')} aria-current={index === at ? 'step' : undefined}>
              <Line line={lines[index]} />
              <span className="ds-agent-checkpoints__body">
                {checkpoint.icon !== undefined && (
                  <span className="ds-agent-checkpoints__logo" aria-hidden="true">
                    {checkpoint.icon}
                  </span>
                )}
                <span className="ds-agent-checkpoints__label" id={`${id}-${checkpoint.id}`}>
                  {checkpoint.label}
                </span>
                {checkpoint.abandoned && <span className="ds-agent-checkpoints__hidden">{t.abandoned}</span>}
                {status === 'failed' && (
                  <Badge variant="tint" color="red">
                    {t.failed}
                  </Badge>
                )}
              </span>
              {checkpoint.files !== undefined && (
                <span className="ds-agent-checkpoints__files">
                  <RiFolder3Line aria-hidden />
                  {t.files(checkpoint.files)}
                </span>
              )}
              {status === 'stopped' && <span className="ds-agent-checkpoints__stopped">{t.stopped}</span>}
              {checkpoint.time !== undefined && <span className="ds-agent-checkpoints__time">{checkpoint.time}</span>}
              {rewindable && (
                <Button className="ds-agent-checkpoints__rewind" variant="outline" size="xs" leadingIcon={<RiArrowGoBackLine />} aria-describedby={`${id}-${checkpoint.id}`} onClick={() => onRewind(checkpoint.id)}>
                  {t.rewind}
                </Button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
});
