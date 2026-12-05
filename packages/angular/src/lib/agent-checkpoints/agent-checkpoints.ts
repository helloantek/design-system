import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, output } from '@angular/core';
import { checkpointLines } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsLeadingIcon } from '../slots/slots';
import { uniqueId } from '../internal/ids';
import { riArrowGoBackLineLead, riFolder3LineHidden, riGitBranchLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-checkpoints*); this component renders ds-react's
// AgentCheckpoints markup.

/** Where a checkpoint stands: made, still being made, failed, or stopped by a rewind while the agent worked. */
export type AgentCheckpointStatus = 'done' | 'running' | 'failed' | 'stopped';

/** One checkpoint of the run. */
export interface AgentCheckpoint {
  id: string;
  /** What the agent did: "Built the plan table". */
  label: string;
  status?: AgentCheckpointStatus;
  /** The tool it used; its logo is the `<ng-template dsAgentCheckpointsIcon>` of that name. */
  tool?: string;
  /** How many files it changed. */
  files?: number;
  /** When, on the run's clock: "1:02". */
  time?: string;
  /** Left behind by a rewind: it stays, faded; the new attempt branches out past it. */
  abandoned?: boolean;
}

export interface AgentCheckpointsLabels {
  title: string;
  list: string;
  rewind: string;
  failed: string;
  stopped: string;
  abandoned: string;
  files: (count: number) => string;
}

const LABELS: AgentCheckpointsLabels = {
  title: 'Checkpoints',
  list: 'Checkpoints',
  rewind: 'Rewind',
  failed: 'Failed',
  stopped: 'Stopped',
  abandoned: 'left behind',
  files: (count) => (count === 1 ? '1 file' : `${count} files`),
};

/** A tool's 14 px logo, in `currentColor`: `<ng-template dsAgentCheckpointsIcon="GitHub"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentCheckpointsIcon]' })
export class DsAgentCheckpointsIcon {
  /** The `tool` it belongs to. */
  readonly tool = input.required<string>({ alias: 'dsAgentCheckpointsIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Checkpoints" on a native `<section>`: an agent's run as a line of checkpoints, like git for
 * agents. The way to the current checkpoint is blue; pointed at or focused, Rewind (`(rewind)`, with its id) takes the
 * place of a checkpoint's files and time, and the checkpoints a rewind left (`abandoned`) fade back but stay.
 *
 *     <section dsAgentCheckpoints task="Update the pricing page" meta="4 checkpoints · $0.13" [checkpoints]="checkpoints"
 *       (rewind)="rewind($event)">
 *       <ng-template dsAgentCheckpointsIcon="GitHub"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentCheckpoints]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsLeadingIcon],
  host: {
    class: 'ds-agent-checkpoints',
    '[attr.aria-labelledby]': "task() === undefined ? id + '-title' : id + '-title ' + id + '-task'",
    '[attr.title]': 'null',
    '[attr.task]': 'null',
    '[attr.meta]': 'null',
    '[attr.checkpoints]': 'null',
    '[attr.current]': 'null',
    '[attr.rewindable]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-agent-checkpoints__header">
      ${riGitBranchLineHidden}
      <h3 class="ds-agent-checkpoints__title" [id]="id + '-title'">{{ title() ?? t().title }}</h3>
      @if (task() !== undefined) {
        <p class="ds-agent-checkpoints__task" [id]="id + '-task'">{{ task() }}</p>
      }
      @if (meta() !== undefined) {
        <p class="ds-agent-checkpoints__meta">{{ meta() }}</p>
      }
    </header>
    <ol class="ds-agent-checkpoints__list" [attr.aria-label]="t().list">
      @for (checkpoint of checkpoints(); track checkpoint.id; let index = $index) {
        @let line = lines()[index];
        @let status = checkpoint.status ?? 'done';
        @let canRewind = isRewindable(index);
        @let x = line.lane === 0 ? 6 : 22;
        @let big = line.dot === 'current' || line.dot === 'failed';
        <li
          [attr.data-checkpoint]="checkpoint.id"
          [class]="
            'ds-agent-checkpoints__checkpoint ds-agent-checkpoints__checkpoint--' + status +
            (checkpoint.abandoned ? ' ds-agent-checkpoints__checkpoint--abandoned' : '') +
            (canRewind ? ' ds-agent-checkpoints__checkpoint--rewindable' : '')
          "
          [attr.aria-current]="index === at() ? 'step' : null"
        >
          <svg class="ds-agent-checkpoints__line" viewBox="0 0 28 30" aria-hidden="true">
            @if (line.up) {
              <path [attr.class]="'ds-agent-checkpoints__seg ds-agent-checkpoints__seg--' + line.up" [attr.d]="'M' + x + ' 0V15'"></path>
            }
            @if (line.down) {
              <path [attr.class]="'ds-agent-checkpoints__seg ds-agent-checkpoints__seg--' + line.down" [attr.d]="'M' + x + ' 15V30'"></path>
            }
            @if (line.branch) {
              <path
                [attr.class]="'ds-agent-checkpoints__seg ds-agent-checkpoints__seg--' + line.branch.tone"
                [attr.d]="line.branch.shape === 'curve' ? 'M6 0C6 10 22 6 22 15V30' : 'M22 0V30'"
              ></path>
            }
            @if (big) {
              <circle class="ds-agent-checkpoints__ring" [attr.cx]="x" cy="15" r="5"></circle>
            }
            <circle [attr.class]="'ds-agent-checkpoints__dot ds-agent-checkpoints__dot--' + line.dot" [attr.cx]="x" cy="15" [attr.r]="big ? 4 : 3"></circle>
          </svg>
          <span class="ds-agent-checkpoints__body">
            @if (icons().get(checkpoint.tool ?? ''); as icon) {
              <span class="ds-agent-checkpoints__logo" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon" /></span>
            }
            <span class="ds-agent-checkpoints__label" [id]="id + '-' + checkpoint.id">{{ checkpoint.label }}</span>
            @if (checkpoint.abandoned) {
              <span class="ds-agent-checkpoints__hidden">{{ t().abandoned }}</span>
            }
            @if (status === 'failed') {
              <span dsBadge variant="tint" color="red">{{ t().failed }}</span>
            }
          </span>
          @if (checkpoint.files !== undefined) {
            <span class="ds-agent-checkpoints__files">${riFolder3LineHidden}{{ t().files(checkpoint.files) }}</span>
          }
          @if (status === 'stopped') {
            <span class="ds-agent-checkpoints__stopped">{{ t().stopped }}</span>
          }
          @if (checkpoint.time !== undefined) {
            <span class="ds-agent-checkpoints__time">{{ checkpoint.time }}</span>
          }
          @if (canRewind) {
            <button dsButton class="ds-agent-checkpoints__rewind" variant="outline" size="xs" [attr.aria-describedby]="id + '-' + checkpoint.id" (click)="rewind.emit(checkpoint.id)">
              ${riArrowGoBackLineLead}{{ t().rewind }}
            </button>
          }
        </li>
      }
    </ol>
  `,
})
export class DsAgentCheckpoints {
  /** Defaults to "Checkpoints". */
  readonly title = input<string>();
  /** The run: "Update the pricing page". */
  readonly task = input<string>();
  /** How many and what they cost: "4 checkpoints · $0.13". */
  readonly meta = input<string>();
  readonly checkpoints = input<AgentCheckpoint[]>([]);
  /** The checkpoint the run is at; by default the last one not left behind or stopped. */
  readonly current = input<string>();
  /** Whether checkpoints offer Rewind (React shows it when `onRewind` is set). */
  readonly rewindable = input(true);
  readonly labels = input<Partial<AgentCheckpointsLabels>>({});

  /** Rewind to a checkpoint: its id. */
  readonly rewind = output<string>();

  protected readonly id = uniqueId('ds-agent-checkpoints');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly iconTemplates = contentChildren(DsAgentCheckpointsIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.tool(), icon.template])));
  protected readonly lines = computed(() => {
    const current = this.current();
    return checkpointLines(this.checkpoints(), current === undefined ? undefined : this.checkpoints().findIndex((c) => c.id === current));
  });
  protected readonly at = computed(() => this.lines().findIndex((line) => line.dot === 'current' || line.dot === 'failed'));

  protected isRewindable(index: number) {
    const checkpoint = this.checkpoints()[index];
    const status = checkpoint.status ?? 'done';
    return this.rewindable() && index !== this.at() && !checkpoint.abandoned && (status === 'done' || status === 'failed');
  }
}
