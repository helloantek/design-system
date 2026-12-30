import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { aiColumnProgress, aiColumnRunning, type AiCellState } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riErrorWarningLineHidden, riRefreshLineLead, riSparkling2FillHidden, riSparkling2FillLead, riStopLineLead } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsTable, DsTableCell, DsTableHead, DsTableRow } from '../table/table';
import { DsTooltip } from '../tooltip/tooltip';

// Styles live in @helloantek/ds-css (classes ds-ai-column*); this component renders ds-react's AIColumn. Running the
// prompt is yours: pass each cell's state as it changes.

export type { AiCellState };

export interface AIColumnCell {
  state: AiCellState;
  /** The answer, once `done`. */
  value?: string;
  /** Why it failed: "Site didn't load". */
  error?: string;
  /** Shown on hover: "High confidence · fabrikam.com". */
  detail?: string;
}

export interface AIColumnColumn {
  id: string;
  label: string;
  /** In px. */
  width?: number;
}

export interface AIColumnRow {
  id: string;
  /** The other columns' values, by column id. */
  values: Record<string, string>;
  cell: AIColumnCell;
}

export interface AIColumnLabels {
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

/**
 * Figma pattern "AI Column" on a native `<section>`: a table column the AI fills row by row from one prompt. Run fills
 * the cells from the top; a cell waits, fills (placeholder bars) and shows its answer, or says why it failed with
 * Retry. The head shows how far it got and turns Run into Stop and then Run again; hovering a cell shows its source,
 * hovering the head the prompt.
 *
 *     <section dsAIColumn name="Leads" [columns]="columns" column="What they do" [prompt]="prompt" [rows]="rows" (run)="…" />
 */
@Component({
  selector: 'section[dsAIColumn]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsLeadingIcon, DsTable, DsTableCell, DsTableHead, DsTableRow, DsTooltip],
  host: {
    class: 'ds-ai-column',
    '[attr.aria-labelledby]': 'id + "-name"',
    '[attr.aria-busy]': 'running() || null',
    '[attr.name]': 'null',
    '[attr.meta]': 'null',
    '[attr.columns]': 'null',
    '[attr.column]': 'null',
    '[attr.prompt]': 'null',
    '[attr.promptUses]': 'null',
    '[attr.rows]': 'null',
    '[attr.promptOpen]': 'null',
    '[attr.detail]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-ai-column__header">
      <div class="ds-ai-column__name">
        <h3 [id]="id + '-name'" class="ds-ai-column__title">{{ name() }}</h3>
        @if (meta() !== undefined) {
          <span class="ds-ai-column__meta">{{ meta() }}</span>
        }
      </div>
      @if (running()) {
        <button dsButton variant="outline" size="sm" (click)="stop.emit()">${riStopLineLead}{{ t().stop }}</button>
      } @else if (started()) {
        <button dsButton variant="outline" size="sm" (click)="run.emit()">${riRefreshLineLead}{{ t().runAgain }}</button>
      } @else {
        <button dsButton size="sm" (click)="run.emit()">${riSparkling2FillLead}{{ t().run(rows().length) }}</button>
      }
    </div>
    <div class="ds-ai-column__body">
      <ds-table [aria-labelledby]="id + '-name'">
        <colgroup>
          @for (c of columns(); track c.id) {
            <col [style.width.px]="c.width ?? null" />
          }
          <col />
        </colgroup>
        <thead>
          <tr dsTableRow>
            @for (c of columns(); track c.id) {
              <th dsTableHead>{{ c.label }}</th>
            }
            <th dsTableHead class="ds-ai-column__head" (mouseenter)="promptOpen.set(true)" (mouseleave)="promptOpen.set(false)">
              <button type="button" class="ds-ai-column__head-button" [attr.aria-describedby]="promptOpen() ? id + '-prompt' : null" (focus)="promptOpen.set(true)" (blur)="promptOpen.set(false)" (keydown)="headKey($event)">
                ${riSparkling2FillHidden}{{ column() }}
                @if (started()) {
                  <span [class]="progress().failed > 0 ? 'ds-ai-column__count ds-ai-column__count--failed' : 'ds-ai-column__count'">{{ progress().text }}</span>
                }
              </button>
              @if (promptOpen()) {
                <div [id]="id + '-prompt'" role="tooltip" class="ds-ai-column__prompt">
                  <span class="ds-ai-column__prompt-title">${riSparkling2FillHidden}{{ t().prompt }}</span>
                  <p class="ds-ai-column__prompt-text">{{ prompt() }}</p>
                  @if (promptUses() !== undefined) {
                    <p class="ds-ai-column__prompt-reads">{{ promptUses() }}</p>
                  }
                </div>
              }
            </th>
          </tr>
          @if (running()) {
            <tr class="ds-ai-column__progress" aria-hidden="true">
              <td [attr.colspan]="columns().length"></td>
              <td><span class="ds-ai-column__track"><span class="ds-ai-column__fill" [style.width.%]="progress().share * 100"></span></span></td>
            </tr>
          }
        </thead>
        <tbody>
          @for (row of rows(); track row.id) {
            <tr dsTableRow [class.ds-ai-column__row--hover]="detail() === row.id && !!row.cell.detail">
              @for (c of columns(); track c.id) {
                <td dsTableCell>{{ row.values[c.id] }}</td>
              }
              <td dsTableCell [class]="'ds-ai-column__cell ds-ai-column__cell--' + row.cell.state" [attr.aria-busy]="row.cell.state === 'filling' || null">
                @switch (row.cell.state) {
                  @case ('empty') {
                    —
                  }
                  @case ('queued') {
                    <span class="ds-ai-column__queued">{{ t().queued }}</span>
                  }
                  @case ('filling') {
                    <span class="ds-ai-column__bars" role="img" [attr.aria-label]="t().filling"><span class="ds-ai-column__bar"></span><span class="ds-ai-column__bar"></span></span>
                  }
                  @case ('failed') {
                    <span class="ds-ai-column__failed">${riErrorWarningLineHidden}{{ row.cell.error }}<button dsButton variant="ghost" size="xs" (click)="retry.emit(row.id)">${riRefreshLineLead}{{ t().retry }}</button></span>
                  }
                  @case ('done') {
                    @if (row.cell.detail) {
                      <ds-tooltip [content]="row.cell.detail" [open]="detail() === row.id" (openChange)="detail.set($event ? row.id : null)"><span tabindex="0">{{ row.cell.value }}</span></ds-tooltip>
                    } @else {
                      {{ row.cell.value }}
                    }
                  }
                }
              </td>
            </tr>
          }
        </tbody>
      </ds-table>
    </div>
  `,
})
export class DsAIColumn {
  /** The table's name: "Leads · January outreach". */
  readonly name = input.required<string>();
  /** "8 rows · Company, Contact". */
  readonly meta = input<string>();
  /** The other columns, before the AI one. */
  readonly columns = input<AIColumnColumn[]>([]);
  /** The AI column's name: "What they do". */
  readonly column = input.required<string>();
  /** What the column asks every row. */
  readonly prompt = input.required<string>();
  /** What the prompt uses: "Reads Company · Searches the web". */
  readonly promptUses = input<string>();
  readonly rows = input<AIColumnRow[]>([]);
  /** Whether the head's prompt shows (hover or focus the head). */
  readonly promptOpen = model(false);
  /** The row whose cell detail shows (hover a cell). */
  readonly detail = model<string | null>(null);
  readonly labels = input<Partial<AIColumnLabels>>({});

  readonly run = output<void>();
  readonly stop = output<void>();
  /** Retry one failed row's cell, by row id. */
  readonly retry = output<string>();

  protected readonly id = uniqueId('ds-ai-column');
  protected readonly t = computed<AIColumnLabels>(() => ({ ...LABELS, ...this.labels() }));
  private readonly states = computed(() => this.rows().map((r) => r.cell.state));
  protected readonly running = computed(() => aiColumnRunning(this.states()));
  protected readonly progress = computed(() => aiColumnProgress(this.states(), this.t().failed));
  protected readonly started = computed(() => this.states().some((s) => s !== 'empty'));

  protected headKey(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.promptOpen()) {
      event.preventDefault();
      this.promptOpen.set(false);
    }
  }
}
