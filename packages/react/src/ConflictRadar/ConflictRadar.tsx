import { conflictOpen, conflictRow, conflictTotals, openConflictFile } from '@helloantek/ds-core';
import { RiCheckLine, RiGitMergeLine, RiMergeCellsHorizontal } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-conflict-radar*); this component only renders the markup.

/** An agent on its own branch: a column. */
export interface ConflictRadarAgent {
  id: string;
  /** Its branch's name ("Checkout"). */
  name: string;
  /** Its 11 px logo, in `currentColor`. */
  icon?: ReactNode;
}

/** A file the agents changed: a row. */
export interface ConflictRadarFile {
  id: string;
  /** "src/checkout/payment.ts": the folder is muted, the name is not. */
  path: string;
  /** The agents (ids) that changed it. */
  changes: string[];
  /** They changed the same lines. */
  conflict?: boolean;
  /** Which lines, for the panel: "40–80". */
  lines?: string;
  /** Each agent's way, in one sentence, by agent id. */
  ways?: Record<string, string>;
  /** The agent whose way was kept: the conflict is settled. The app sets it once the picked way is applied. */
  kept?: string | null;
}

export interface ConflictRadarLabels {
  title: string;
  branches: (n: number) => string;
  toSettle: (n: number) => string;
  allSettled: string;
  noConflicts: string;
  merge: string;
  files: string;
  legend: { changed: string; conflict: string; kept: string };
  pick: string;
  where: (file: string, lines?: string) => string;
  /** The footer once every conflict is settled. */
  settled: (conflicts: number, branches: number) => string;
  /** The footer when the agents never touched the same lines. */
  clean: string;
}

const LABELS: ConflictRadarLabels = {
  title: 'Parallel work',
  branches: (n) => (n === 1 ? '1 branch' : `${n} branches`),
  toSettle: (n) => (n === 1 ? '1 conflict to settle' : `${n} conflicts to settle`),
  allSettled: 'All settled',
  noConflicts: 'No conflicts',
  merge: 'Merge',
  files: 'Files',
  legend: { changed: 'Changed', conflict: 'Conflict', kept: 'Kept' },
  pick: 'Pick a way',
  where: (file, lines) => (lines ? `${file} · lines ${lines}` : file),
  settled: (conflicts, branches) => `${conflicts === 1 ? '1 conflict' : `${conflicts} conflicts`} settled. Merge brings the ${branches} branches into main.`,
  clean: 'The agents changed different files. Ready to merge.',
};

export interface ConflictRadarProps {
  agents: ConflictRadarAgent[];
  files: ConflictRadarFile[];
  /** The conflict the panel shows (a file id). Controlled; it falls back to the first conflict still to settle. */
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (file: string | null) => void;
  /** The way picked per file (agent ids by file id), while the app applies it. Controlled. */
  picked?: Record<string, string>;
  defaultPicked?: Record<string, string>;
  /** A way was picked: the app applies it and sets the file's `kept`. */
  onPick?: (file: string, agent: string) => void;
  /** Merge, once every conflict is settled. */
  onMerge?: () => void;
  labels?: Partial<ConflictRadarLabels>;
  className?: string;
}

const split = (path: string) => {
  const at = path.lastIndexOf('/') + 1;
  return { dir: path.slice(0, at), name: path.slice(at) };
};

/**
 * Agents working on their own branches at once, and where they get in each other's way. A row per file and a column
 * per agent: a mark where the agent changed the file, an amber line between agents that changed the same lines.
 * Opening a conflict shows each agent's way in one sentence; pick one and the file is kept. Merge unlocks once every
 * conflict is settled.
 */
export function ConflictRadar({
  agents,
  files,
  open: openProp,
  defaultOpen = null,
  onOpenChange,
  picked: pickedProp,
  defaultPicked = {},
  onPick,
  onMerge,
  labels,
  className,
}: ConflictRadarProps) {
  const t = { ...LABELS, ...labels, legend: { ...LABELS.legend, ...labels?.legend } };
  const id = useId();
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const asked = openProp === undefined ? ownOpen : openProp;
  const setOpen = (next: string | null) => {
    if (openProp === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  };
  const [ownPicked, setOwnPicked] = useState(defaultPicked);
  const picked = pickedProp ?? ownPicked;
  const pick = (file: string, agent: string) => {
    if (pickedProp === undefined) setOwnPicked({ ...picked, [file]: agent });
    onPick?.(file, agent);
  };

  const ids = agents.map((agent) => agent.id);
  const totals = conflictTotals(files);
  const shown = openConflictFile(files, asked);
  const panelId = `${id}-pick`;

  return (
    <section className={['ds-conflict-radar', className].filter(Boolean).join(' ')} aria-label={t.title}>
      <div className="ds-conflict-radar__header">
        <RiMergeCellsHorizontal aria-hidden />
        <span className="ds-conflict-radar__title">{t.title}</span>
        <span className="ds-conflict-radar__branches">{t.branches(agents.length)}</span>
        {totals.conflicts === 0 ? (
          <Badge variant="tint" color="green">
            {t.noConflicts}
          </Badge>
        ) : totals.open > 0 ? (
          <Badge variant="tint" color="amber">
            {t.toSettle(totals.open)}
          </Badge>
        ) : (
          <Badge variant="tint" color="green">
            {t.allSettled}
          </Badge>
        )}
        <Button size="sm" leadingIcon={<RiGitMergeLine />} disabled={totals.open > 0} onClick={onMerge}>
          {t.merge}
        </Button>
      </div>
      <table className="ds-conflict-radar__table" aria-label={t.files}>
        <colgroup>
          <col />
          {agents.map((agent) => (
            <col key={agent.id} className="ds-conflict-radar__col-agent" />
          ))}
          <col className="ds-conflict-radar__col-end" />
        </colgroup>
        <thead>
          <tr>
            <td className="ds-conflict-radar__legend">
              <span className="ds-conflict-radar__legend-items" aria-hidden="true">
                {(['changed', 'conflict', 'kept'] as const).map((kind) => (
                  <span key={kind} className="ds-conflict-radar__key">
                    <span className={`ds-conflict-radar__mark ds-conflict-radar__mark--${kind}`} />
                    {t.legend[kind]}
                  </span>
                ))}
              </span>
            </td>
            {agents.map((agent) => (
              <th key={agent.id} className="ds-conflict-radar__agent" scope="col">
                <span className="ds-conflict-radar__agent-inner">
                  <span className="ds-conflict-radar__tile" aria-hidden="true">
                    {agent.icon}
                  </span>
                  {agent.name}
                </span>
              </th>
            ))}
            <td />
          </tr>
        </thead>
        <tbody>
          {files.map((file) => {
            const { dir, name } = split(file.path);
            const row = conflictRow(file, ids);
            const isConflict = Boolean(file.conflict) && file.changes.length > 1;
            const isOpen = shown?.id === file.id;
            const path = (
              <span className="ds-conflict-radar__path">
                <span className="ds-conflict-radar__dot" aria-hidden="true" />
                <span className="ds-conflict-radar__file-name">
                  {dir && <span className="ds-conflict-radar__dir">{dir}</span>}
                  <span className="ds-conflict-radar__name">{name}</span>
                </span>
              </span>
            );
            return (
              <tr
                key={file.id}
                className={['ds-conflict-radar__row', conflictOpen(file) && 'ds-conflict-radar__row--conflict', isOpen && 'ds-conflict-radar__row--open'].filter(Boolean).join(' ')}
                data-file={file.id}
              >
                <th className="ds-conflict-radar__file" scope="row">
                  {isConflict ? (
                    <button
                      type="button"
                      className="ds-conflict-radar__open"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? panelId : undefined}
                      onClick={() => setOpen(file.id)}
                    >
                      {path}
                    </button>
                  ) : (
                    path
                  )}
                </th>
                {row.marks.map((mark, index) => (
                  <td key={ids[index]} className="ds-conflict-radar__cell">
                    {row.line && row.line.from === index && (
                      <span className="ds-conflict-radar__line" aria-hidden="true" style={{ ['--ds-conflict-radar-span' as string]: row.line.to - row.line.from }} />
                    )}
                    {mark ? <span className={`ds-conflict-radar__mark ds-conflict-radar__mark--${mark}`} aria-hidden="true" /> : <span className="ds-conflict-radar__none" aria-hidden="true" />}
                    {mark && <span className="ds-conflict-radar__sr">{t.legend[mark]}</span>}
                  </td>
                ))}
                <td />
              </tr>
            );
          })}
        </tbody>
      </table>
      {shown ? (
        <div className="ds-conflict-radar__pick" id={panelId} role="group" aria-label={`${t.pick}: ${split(shown.path).name}`}>
          <p className="ds-conflict-radar__pick-title">
            {t.pick}
            <span>{t.where(split(shown.path).name, shown.lines)}</span>
          </p>
          <div className="ds-conflict-radar__ways">
            {shown.changes.map((agentId) => {
              const agent = agents.find((a) => a.id === agentId);
              const chosen = picked[shown.id] === agentId;
              return (
                <button key={agentId} type="button" className="ds-conflict-radar__way" aria-pressed={chosen} onClick={() => pick(shown.id, agentId)}>
                    <span className="ds-conflict-radar__way-head">
                      <span className="ds-conflict-radar__tile" aria-hidden="true">
                        {agent?.icon}
                      </span>
                      {agent?.name ?? agentId}
                      {chosen && (
                        <span className="ds-conflict-radar__check" aria-hidden="true">
                          <RiCheckLine />
                        </span>
                      )}
                    </span>
                    {shown.ways?.[agentId] && <span className="ds-conflict-radar__way-text">{shown.ways[agentId]}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="ds-conflict-radar__footer" role="status">
          <span className="ds-conflict-radar__check" aria-hidden="true">
            <RiCheckLine />
          </span>
          {totals.conflicts > 0 ? t.settled(totals.conflicts, agents.length) : t.clean}
        </p>
      )}
    </section>
  );
}
