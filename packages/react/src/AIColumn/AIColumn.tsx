import { aiColumnProgress, aiColumnRunning, type AiCellState } from '@helloantek/ds-core';
import { RiErrorWarningLine, RiRefreshLine, RiSparkling2Fill, RiStopLine } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '../Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../Table';
import { Tooltip } from '../Tooltip';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-ai-column*); this component renders a table with one column the AI
// fills. Running the prompt is yours: pass each cell's state as it changes.

export type { AiCellState };

export interface AIColumnCell {
  state: AiCellState;
  /** The answer, once `done`. */
  value?: ReactNode;
  /** Why it failed: "Site didn't load". */
  error?: ReactNode;
  /** Shown on hover: "High confidence · fabrikam.com". */
  detail?: string;
}

export interface AIColumnColumn {
  id: string;
  label: ReactNode;
  /** In px. */
  width?: number;
}

export interface AIColumnRow {
  id: string;
  /** The other columns' values, by column id. */
  values: Record<string, ReactNode>;
  /** The AI column's cell. */
  cell: AIColumnCell;
}

export interface AIColumnLabels {
  /** "Run on 8 rows". */
  run: (rows: number) => string;
  stop: string;
  runAgain: string;
  queued: string;
  retry: string;
  failed: string;
  filling: string;
  prompt: string;
}

const LABELS: AIColumnLabels = {
  run: (n) => `Run on ${n} rows`,
  stop: 'Stop',
  runAgain: 'Run again',
  queued: 'Queued',
  retry: 'Retry',
  failed: 'failed',
  filling: 'Filling',
  prompt: 'Column prompt',
};

export interface AIColumnProps {
  /** The table's name: "Leads · January outreach". */
  name: ReactNode;
  /** "8 rows · Company, Contact". */
  meta?: ReactNode;
  /** The other columns, before the AI one. */
  columns: AIColumnColumn[];
  /** The AI column's name: "What they do". */
  column: ReactNode;
  /** What the column asks every row. */
  prompt: ReactNode;
  /** What the prompt uses: "Reads Company · Searches the web". */
  promptUses?: ReactNode;
  rows: AIColumnRow[];
  /** Whether the head's prompt shows (hover or focus the head). */
  promptOpen?: boolean;
  defaultPromptOpen?: boolean;
  onPromptOpenChange?: (open: boolean) => void;
  /** The row whose cell detail shows (hover a cell). */
  defaultDetail?: string | null;
  onRun?: () => void;
  onStop?: () => void;
  /** Retry one failed row's cell. */
  onRetry?: (rowId: string) => void;
  labels?: Partial<AIColumnLabels>;
  className?: string;
}

/**
 * Figma pattern "AI Column": a table column the AI fills row by row from one prompt. Run fills the cells from the top;
 * a cell waits, fills (placeholder bars) and shows its answer, or says why it failed with Retry. The head shows how far
 * it got and turns Run into Stop and then Run again; hovering a cell shows its source, hovering the head the prompt.
 */
export function AIColumn({ name, meta, columns, column, prompt, promptUses, rows, promptOpen: promptOpenProp, defaultPromptOpen = false, onPromptOpenChange, defaultDetail = null, onRun, onStop, onRetry, labels, className }: AIColumnProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [promptOpen, setPromptOpen] = useControlled(promptOpenProp, defaultPromptOpen, onPromptOpenChange);
  const [detail, setDetail] = useState<string | null>(defaultDetail);
  const states = rows.map((r) => r.cell.state);
  const running = aiColumnRunning(states);
  const progress = aiColumnProgress(states, t.failed);
  const started = states.some((s) => s !== 'empty');

  return (
    <section aria-labelledby={`${id}-name`} aria-busy={running || undefined} className={['ds-ai-column', className].filter(Boolean).join(' ')}>
      <div className="ds-ai-column__header">
        <div className="ds-ai-column__name">
          <h3 id={`${id}-name`} className="ds-ai-column__title">
            {name}
          </h3>
          {meta !== undefined && <span className="ds-ai-column__meta">{meta}</span>}
        </div>
        {running ? (
          <Button variant="outline" size="sm" leadingIcon={<RiStopLine />} onClick={onStop}>
            {t.stop}
          </Button>
        ) : started ? (
          <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={onRun}>
            {t.runAgain}
          </Button>
        ) : (
          <Button size="sm" leadingIcon={<RiSparkling2Fill />} onClick={onRun}>
            {t.run(rows.length)}
          </Button>
        )}
      </div>
      <div className="ds-ai-column__body">
        <Table aria-labelledby={`${id}-name`}>
          <colgroup>
            {columns.map((c) => (
              <col key={c.id} style={c.width !== undefined ? { width: c.width } : undefined} />
            ))}
            <col />
          </colgroup>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.id}>{c.label}</TableHead>
              ))}
              <TableHead className="ds-ai-column__head" onMouseEnter={() => setPromptOpen(true)} onMouseLeave={() => setPromptOpen(false)}>
                <button
                  type="button"
                  className="ds-ai-column__head-button"
                  aria-describedby={promptOpen ? `${id}-prompt` : undefined}
                  onFocus={() => setPromptOpen(true)}
                  onBlur={() => setPromptOpen(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && promptOpen) {
                      e.preventDefault();
                      setPromptOpen(false);
                    }
                  }}
                >
                  <RiSparkling2Fill aria-hidden />
                  {column}
                  {started && <span className={progress.failed > 0 ? 'ds-ai-column__count ds-ai-column__count--failed' : 'ds-ai-column__count'}>{progress.text}</span>}
                </button>
                {promptOpen && (
                  <div id={`${id}-prompt`} role="tooltip" className="ds-ai-column__prompt">
                    <span className="ds-ai-column__prompt-title">
                      <RiSparkling2Fill aria-hidden />
                      {t.prompt}
                    </span>
                    <p className="ds-ai-column__prompt-text">{prompt}</p>
                    {promptUses !== undefined && <p className="ds-ai-column__prompt-reads">{promptUses}</p>}
                  </div>
                )}
              </TableHead>
            </TableRow>
            {running && (
              <tr className="ds-ai-column__progress" aria-hidden>
                <td colSpan={columns.length} />
                <td>
                  <span className="ds-ai-column__track">
                    <span className="ds-ai-column__fill" style={{ width: `${progress.share * 100}%` }} />
                  </span>
                </td>
              </tr>
            )}
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const cell = row.cell;
              return (
                <TableRow key={row.id} className={detail === row.id && cell.detail ? 'ds-ai-column__row--hover' : undefined}>
                  {columns.map((c) => (
                    <TableCell key={c.id}>{row.values[c.id]}</TableCell>
                  ))}
                  <TableCell className={`ds-ai-column__cell ds-ai-column__cell--${cell.state}`} aria-busy={cell.state === 'filling' || undefined}>
                    {cell.state === 'empty' && '—'}
                    {cell.state === 'queued' && <span className="ds-ai-column__queued">{t.queued}</span>}
                    {cell.state === 'filling' && (
                      <span className="ds-ai-column__bars" role="img" aria-label={t.filling}>
                        <span className="ds-ai-column__bar" />
                        <span className="ds-ai-column__bar" />
                      </span>
                    )}
                    {cell.state === 'failed' && (
                      <span className="ds-ai-column__failed">
                        <RiErrorWarningLine aria-hidden />
                        {cell.error}
                        <Button variant="ghost" size="xs" leadingIcon={<RiRefreshLine />} onClick={() => onRetry?.(row.id)}>
                          {t.retry}
                        </Button>
                      </span>
                    )}
                    {cell.state === 'done' &&
                      (cell.detail ? (
                        <Tooltip content={cell.detail} open={detail === row.id} onOpenChange={(open) => setDetail(open ? row.id : null)}>
                          <span tabIndex={0}>{cell.value}</span>
                        </Tooltip>
                      ) : (
                        cell.value
                      ))}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
