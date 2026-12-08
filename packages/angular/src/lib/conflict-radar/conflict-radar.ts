import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { conflictOpen, conflictRow, conflictTotals, openConflictFile } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLine, riGitMergeLineLead, riMergeCellsHorizontalHidden } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-conflict-radar*); this component renders ds-react's ConflictRadar
// markup.

/** An agent on its own branch: a column. */
export interface ConflictRadarAgent {
  id: string;
  /** Its branch's name ("Checkout"). */
  name: string;
  /** Its 11 px logo: the name of an `<ng-template dsConflictRadarIcon>`. */
  icon?: string;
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

const split = (path: string) => {
  const at = path.lastIndexOf('/') + 1;
  return { dir: path.slice(0, at), name: path.slice(at) };
};

/** A logo, in `currentColor`: `<ng-template dsConflictRadarIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsConflictRadarIcon]' })
export class DsConflictRadarIcon {
  /** The name agents give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsConflictRadarIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Conflict Radar" (`<section dsConflictRadar>`): agents working on their own branches at once, and
 * where they get in each other's way. A row per file and a column per agent: a mark where the agent changed the file,
 * an amber line between agents that changed the same lines. Opening a conflict shows each agent's way in one
 * sentence; pick one and, once the app applies it (`kept`), the file is settled. Merge unlocks once every conflict is.
 *
 *     <section dsConflictRadar [agents]="agents" [files]="files" (pick)="apply($event)" (merge)="merge()">
 *       <ng-template dsConflictRadarIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsConflictRadar]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsLeadingIcon],
  host: {
    class: 'ds-conflict-radar',
    '[attr.aria-label]': 't().title',
    '[attr.agents]': 'null',
    '[attr.files]': 'null',
    '[attr.open]': 'null',
    '[attr.picked]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-conflict-radar__header">
      ${riMergeCellsHorizontalHidden}
      <span class="ds-conflict-radar__title">{{ t().title }}</span>
      <span class="ds-conflict-radar__branches">{{ t().branches(agents().length) }}</span>
      @if (totals().conflicts === 0) {
        <span dsBadge variant="tint" color="green">{{ t().noConflicts }}</span>
      } @else if (totals().open > 0) {
        <span dsBadge variant="tint" color="amber">{{ t().toSettle(totals().open) }}</span>
      } @else {
        <span dsBadge variant="tint" color="green">{{ t().allSettled }}</span>
      }
      <button dsButton size="sm" [disabled]="totals().open > 0" (click)="merge.emit()">${riGitMergeLineLead}{{ t().merge }}</button>
    </div>
    <table class="ds-conflict-radar__table" [attr.aria-label]="t().files">
      <colgroup>
        <col />
        @for (agent of agents(); track agent.id) {
          <col class="ds-conflict-radar__col-agent" />
        }
        <col class="ds-conflict-radar__col-end" />
      </colgroup>
      <thead>
        <tr>
          <td class="ds-conflict-radar__legend">
            <span class="ds-conflict-radar__legend-items" aria-hidden="true">
              <span class="ds-conflict-radar__key"><span class="ds-conflict-radar__mark ds-conflict-radar__mark--changed"></span>{{ t().legend.changed }}</span>
              <span class="ds-conflict-radar__key"><span class="ds-conflict-radar__mark ds-conflict-radar__mark--conflict"></span>{{ t().legend.conflict }}</span>
              <span class="ds-conflict-radar__key"><span class="ds-conflict-radar__mark ds-conflict-radar__mark--kept"></span>{{ t().legend.kept }}</span>
            </span>
          </td>
          @for (agent of agents(); track agent.id) {
            <th class="ds-conflict-radar__agent" scope="col">
              <span class="ds-conflict-radar__agent-inner"
                ><span class="ds-conflict-radar__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(agent.icon ?? '') ?? null" /></span
                >{{ agent.name }}</span
              >
            </th>
          }
          <td></td>
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row.file.id) {
          <tr [class]="row.className" [attr.data-file]="row.file.id">
            <th class="ds-conflict-radar__file" scope="row">
              <ng-template #path>
                <span class="ds-conflict-radar__path">
                  <span class="ds-conflict-radar__dot" aria-hidden="true"></span>
                  <span class="ds-conflict-radar__file-name">
                    @if (row.dir) {
                      <span class="ds-conflict-radar__dir">{{ row.dir }}</span>
                    }
                    <span class="ds-conflict-radar__name">{{ row.name }}</span>
                  </span>
                </span>
              </ng-template>
              @if (row.isConflict) {
                <button
                  type="button"
                  class="ds-conflict-radar__open"
                  [attr.aria-expanded]="row.isOpen"
                  [attr.aria-controls]="row.isOpen ? panelId : null"
                  (click)="open.set(row.file.id)"
                >
                  <ng-container [ngTemplateOutlet]="path" />
                </button>
              } @else {
                <ng-container [ngTemplateOutlet]="path" />
              }
            </th>
            @for (mark of row.marks; track $index) {
              <td class="ds-conflict-radar__cell">
                @if (row.line && row.line.from === $index) {
                  <span class="ds-conflict-radar__line" aria-hidden="true" [style.--ds-conflict-radar-span]="row.line.to - row.line.from"></span>
                }
                @if (mark) {
                  <span [class]="'ds-conflict-radar__mark ds-conflict-radar__mark--' + mark" aria-hidden="true"></span>
                  <span class="ds-conflict-radar__sr">{{ t().legend[mark] }}</span>
                } @else {
                  <span class="ds-conflict-radar__none" aria-hidden="true"></span>
                }
              </td>
            }
            <td></td>
          </tr>
        }
      </tbody>
    </table>
    @if (shown(); as file) {
      <div class="ds-conflict-radar__pick" [id]="panelId" role="group" [attr.aria-label]="t().pick + ': ' + nameOf(file)">
        <p class="ds-conflict-radar__pick-title">
          {{ t().pick }}
          <span>{{ t().where(nameOf(file), file.lines) }}</span>
        </p>
        <div class="ds-conflict-radar__ways">
          @for (way of ways(); track way.agent) {
            <button type="button" class="ds-conflict-radar__way" [attr.aria-pressed]="way.chosen" (click)="choose(file.id, way.agent)">
              <span class="ds-conflict-radar__way-head"
                ><span class="ds-conflict-radar__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(way.icon ?? '') ?? null" /></span
                >{{ way.name }}
                @if (way.chosen) {
                  <span class="ds-conflict-radar__check" aria-hidden="true">${riCheckLine}</span>
                }
              </span>
              @if (way.text) {
                <span class="ds-conflict-radar__way-text">{{ way.text }}</span>
              }
            </button>
          }
        </div>
      </div>
    } @else {
      <p class="ds-conflict-radar__footer" role="status">
        <span class="ds-conflict-radar__check" aria-hidden="true">${riCheckLine}</span>
        {{ totals().conflicts > 0 ? t().settled(totals().conflicts, agents().length) : t().clean }}
      </p>
    }
  `,
})
export class DsConflictRadar {
  readonly agents = input<ConflictRadarAgent[]>([]);
  readonly files = input<ConflictRadarFile[]>([]);
  /** The conflict the panel shows (a file id). Two-way: `[(open)]`; it falls back to the first conflict to settle. */
  readonly open = model<string | null>(null);
  /** The way picked per file (agent ids by file id), while the app applies it. Two-way: `[(picked)]`. */
  readonly picked = model<Record<string, string>>({});
  readonly labels = input<Partial<ConflictRadarLabels>>({});

  /** A way was picked: the app applies it and sets the file's `kept`. */
  readonly pick = output<{ file: string; agent: string }>();
  /** Merge, once every conflict is settled. */
  readonly merge = output<void>();

  protected readonly panelId = `${uniqueId('ds-conflict-radar')}-pick`;
  private readonly iconTemplates = contentChildren(DsConflictRadarIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<ConflictRadarLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, legend: { ...LABELS.legend, ...labels.legend } };
  });
  protected readonly totals = computed(() => conflictTotals(this.files()));
  protected readonly shown = computed(() => openConflictFile(this.files(), this.open()));
  protected readonly rows = computed(() => {
    const ids = this.agents().map((agent) => agent.id);
    const shown = this.shown();
    return this.files().map((file) => {
      const row = conflictRow(file, ids);
      const isOpen = shown?.id === file.id;
      return {
        file,
        ...split(file.path),
        ...row,
        isConflict: Boolean(file.conflict) && file.changes.length > 1,
        isOpen,
        className: ['ds-conflict-radar__row', conflictOpen(file) && 'ds-conflict-radar__row--conflict', isOpen && 'ds-conflict-radar__row--open'].filter(Boolean).join(' '),
      };
    });
  });
  protected readonly ways = computed(() => {
    const file = this.shown();
    if (!file) return [];
    return file.changes.map((agentId) => {
      const agent = this.agents().find((a) => a.id === agentId);
      return { agent: agentId, name: agent?.name ?? agentId, icon: agent?.icon, text: file.ways?.[agentId], chosen: this.picked()[file.id] === agentId };
    });
  });

  protected nameOf(file: ConflictRadarFile) {
    return split(file.path).name;
  }

  protected choose(file: string, agent: string) {
    this.picked.set({ ...this.picked(), [file]: agent });
    this.pick.emit({ file, agent });
  }
}
