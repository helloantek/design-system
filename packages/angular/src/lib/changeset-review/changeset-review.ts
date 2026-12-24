import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { changesetCount, changesetFileCount, type ChangesetCount, type ChangesetFileCount, type HunkVerdict } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { uniqueId } from '../internal/ids';
import {
  riArrowDownSLineHidden,
  riArrowGoBackLineLead,
  riArrowRightSLineHidden,
  riCheckLineHidden,
  riCheckLineLead,
  riCloseLineLead,
  riFileCodeLineHidden,
  riFileTextLineHidden,
  riGitBranchLineHidden,
} from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-changeset*); this component renders ds-react's ChangesetReview markup.

export type { ChangesetCount, ChangesetFileCount, HunkVerdict };

export type ChangesetReviewStatus = 'reviewing' | 'applied';

/** A line of a hunk: unchanged, added or removed. */
export interface ChangesetLine {
  type: 'context' | 'added' | 'removed';
  text: string;
}

export interface ChangesetHunk {
  id: string;
  /** Its range and context: "@@ -12,6 +12,7 @@ export function lineVat". */
  range: string;
  lines: ChangesetLine[];
  verdict?: HunkVerdict;
  /** Rejected only: why, for the agent. */
  reason?: string;
}

export interface ChangesetFile {
  id: string;
  /** "src/invoice/vat.ts"; .md and .txt files get a text file icon, the rest a code file. */
  path: string;
  added: number;
  removed: number;
  hunks: ChangesetHunk[];
}

export interface ChangesetReviewLabels {
  title: string;
  files: (n: number) => string;
  /** A file's verdicts: "Not decided", "1 of 2 decided", "Accepted", "1 accepted, 1 rejected". */
  verdicts: (count: ChangesetFileCount) => string;
  /** The footer: "1 of 5 hunks decided", or the verdicts once all are decided. */
  progress: (count: ChangesetCount) => string;
  accept: string;
  reject: string;
  accepted: string;
  rejected: string;
  undo: string;
  reason: string;
  rejectRest: string;
  sendBack: string;
  apply: (accepted: number) => string;
  applied: (count: ChangesetCount) => string;
  mark: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const sumUp = (accepted: number, rejected: number) => [accepted && `${accepted} accepted`, rejected && `${rejected} rejected`].filter(Boolean).join(', ');

const LABELS: ChangesetReviewLabels = {
  title: 'Changeset',
  files: (n) => plural(n, 'file', 'files'),
  verdicts: (c) =>
    c.decided === 0 ? 'Not decided' : c.decided < c.hunks ? `${c.decided} of ${c.hunks} decided` : c.rejected === 0 ? 'Accepted' : c.accepted === 0 ? 'Rejected' : sumUp(c.accepted, c.rejected),
  progress: (c) => (c.decided < c.hunks ? `${c.decided} of ${plural(c.hunks, 'hunk', 'hunks')} decided` : sumUp(c.accepted, c.rejected)),
  accept: 'Accept',
  reject: 'Reject',
  accepted: 'Accepted',
  rejected: 'Rejected',
  undo: 'Undo',
  reason: 'Tell the agent why',
  rejectRest: 'Reject the rest',
  sendBack: 'Send back to the agent',
  apply: (n) => `Apply ${n} accepted`,
  applied: (c) => `Applied ${c.accepted} of ${plural(c.hunks, 'hunk', 'hunks')} in ${plural(c.acceptedFiles, 'file', 'files')}`,
  mark: 'Applied',
};

/**
 * Figma pattern "Changeset Review" on a native `<section>`: every file an agent changed, with a decision per hunk.
 * The header sums the files and lines, each file its verdicts and lines; an open file (`[(openFile)]`) lists its
 * hunks as a diff with Reject and Accept (`(decide)`), a decided hunk keeps its verdict with Undo, a rejected one takes
 * a reason (`(reasonChange)`). Apply (`(apply)`) takes the accepted hunks; `status="applied"` folds the card to a line
 * with the `commit` and Undo (`(undo)`). `changesetCount`, `decideHunk` and `rejectUndecidedHunks` from
 * `@helloantek/ds-core`. Focus follows each decision.
 *
 *     <section dsChangesetReview branch="fix/vat-rounding" [files]="files()" (decide)="decide($event)" (apply)="apply()"></section>
 */
@Component({
  selector: 'section[dsChangesetReview]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsInput, DsLeadingIcon],
  host: {
    '[class]': '"ds-changeset ds-changeset--" + status()',
    '[attr.aria-labelledby]': 'status() === "applied" ? null : id + "-title"',
    '[attr.aria-label]': 'status() === "applied" ? t().title : null',
    '[attr.branch]': 'null',
    '[attr.files]': 'null',
    '[attr.status]': 'null',
    '[attr.commit]': 'null',
    '[attr.openFile]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (status() === 'applied') {
      <div class="ds-changeset__line-applied">
        <span class="ds-changeset__mark" role="img" [attr.aria-label]="t().mark">${riCheckLineHidden}</span>
        <p class="ds-changeset__summary" role="status">{{ t().applied(count()) }}</p>
        @if (commit() !== undefined) {
          <code class="ds-changeset__commit">{{ commit() }}</code>
        }
        <button dsButton variant="ghost" size="xs" (click)="press('undo')">${riArrowGoBackLineLead}{{ t().undo }}</button>
      </div>
    } @else {
      <div class="ds-changeset__header">
        ${riGitBranchLineHidden}
        <h3 class="ds-changeset__title" [id]="id + '-title'">{{ t().title }}</h3>
        @if (branch() !== undefined) {
          <span class="ds-changeset__branch">{{ branch() }}</span>
        }
        <span class="ds-changeset__count">{{ t().files(count().files) }}</span>
        <span class="ds-changeset__added">+{{ count().added }}</span>
        <span class="ds-changeset__removed">−{{ count().removed }}</span>
      </div>
      <ul class="ds-changeset__files">
        @for (file of files(); track file.id) {
          <li [class]="openFile() === file.id ? 'ds-changeset__file ds-changeset__file--open' : 'ds-changeset__file'">
            <button type="button" class="ds-changeset__toggle" [attr.aria-expanded]="openFile() === file.id" [attr.aria-controls]="openFile() === file.id ? id + '-file-' + file.id : null" (click)="toggle(file.id)">
              @if (openFile() === file.id) {
                ${riArrowDownSLineHidden}
              } @else {
                ${riArrowRightSLineHidden}
              }
              @if (isText(file.path)) {
                ${riFileTextLineHidden}
              } @else {
                ${riFileCodeLineHidden}
              }
              <span class="ds-changeset__path">{{ file.path }}</span>
              <span class="ds-changeset__verdicts">{{ t().verdicts(fileCount(file)) }}</span>
              <span class="ds-changeset__added">+{{ file.added }}</span>
              <span class="ds-changeset__removed">−{{ file.removed }}</span>
            </button>
            @if (openFile() === file.id) {
              <div class="ds-changeset__hunks" [id]="id + '-file-' + file.id">
                @for (hunk of file.hunks; track hunk.id) {
                  <div [id]="id + '-hunk-' + hunk.id" [class]="hunk.verdict ? 'ds-changeset__hunk ds-changeset__hunk--' + hunk.verdict : 'ds-changeset__hunk'" role="group" [attr.aria-label]="hunk.range">
                    <div class="ds-changeset__hunk-header">
                      <code class="ds-changeset__range">{{ hunk.range }}</code>
                      @if (hunk.verdict) {
                        <span dsBadge variant="tint" [color]="hunk.verdict === 'accepted' ? 'green' : 'red'">{{ hunk.verdict === 'accepted' ? t().accepted : t().rejected }}</span>
                        <button dsButton variant="ghost" size="xs" (click)="judge(hunk.id, undefined)">${riArrowGoBackLineLead}{{ t().undo }}</button>
                      } @else {
                        <button dsButton variant="ghost" size="xs" (click)="judge(hunk.id, 'rejected')">${riCloseLineLead}{{ t().reject }}</button>
                        <button dsButton variant="outline" size="xs" (click)="judge(hunk.id, 'accepted')">${riCheckLineLead}{{ t().accept }}</button>
                      }
                    </div>
                    <div class="ds-changeset__lines">
                      @for (line of hunk.lines; track $index) {
                        <div [class]="'ds-changeset__line ds-changeset__line--' + line.type">
                          <span class="ds-changeset__sign" aria-hidden="true">{{ line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ' }}</span>
                          <code class="ds-changeset__code">@if (line.type !== 'context') {<span class="ds-changeset__status">{{ line.type === 'added' ? 'Added: ' : 'Removed: ' }}</span>}{{ line.text }}</code>
                        </div>
                      }
                    </div>
                    @if (hunk.verdict === 'rejected') {
                      <div class="ds-changeset__why">
                        <ds-input [aria-label]="t().reason" [placeholder]="t().reason" [value]="hunk.reason ?? ''" (valueChange)="reasonChange.emit({ hunkId: hunk.id, reason: $event })" />
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </li>
        }
      </ul>
      <div class="ds-changeset__footer">
        <p class="ds-changeset__progress">{{ t().progress(count()) }}</p>
        @if (count().decided < count().hunks) {
          <button dsButton variant="ghost" size="sm" (click)="rejectRest.emit()">{{ t().rejectRest }}</button>
        } @else if (count().rejected > 0) {
          <button dsButton variant="ghost" size="sm" (click)="sendBack.emit()">{{ t().sendBack }}</button>
        }
        <button dsButton size="sm" [disabled]="count().accepted === 0" (click)="press('apply')">{{ t().apply(count().accepted) }}</button>
      </div>
    }
  `,
})
export class DsChangesetReview {
  /** The agent's branch: "fix/vat-rounding". */
  readonly branch = input<string | undefined>(undefined);
  readonly files = input.required<ChangesetFile[]>();
  readonly status = input<ChangesetReviewStatus>('reviewing');
  /** Applied only: the commit, "a1b2c3d". */
  readonly commit = input<string | undefined>(undefined);
  /** The open file's id; `null` closes them all. Two-way: `[(openFile)]`. */
  readonly openFileInput = input<string | null>(null, { alias: 'openFile' });
  readonly labels = input<Partial<ChangesetReviewLabels>>({});

  /** Accept, Reject, or Undo (`verdict` undefined) on a hunk. */
  readonly decide = output<{ hunkId: string; verdict: HunkVerdict | undefined }>();
  readonly reasonChange = output<{ hunkId: string; reason: string }>();
  readonly openFileChange = output<string | null>();
  readonly apply = output<void>();
  /** While hunks wait: reject them all. */
  readonly rejectRest = output<void>();
  /** Once all are decided and some rejected: hand the rejected hunks back to the agent. */
  readonly sendBack = output<void>();
  /** Applied only. */
  readonly undo = output<void>();

  protected readonly id = uniqueId('ds-changeset');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = computed<ChangesetReviewLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly count = computed(() => changesetCount(this.files()));
  protected readonly openFile = linkedSignal(() => this.openFileInput());
  private readonly follow = signal<string | null>(null);

  constructor() {
    // Focus follows a decision to the control that takes its place: Undo after Accept or Reject, Accept after Undo,
    // and between Apply and the applied line's Undo.
    afterRenderEffect(() => {
      this.files();
      this.status();
      const selector = this.follow();
      if (selector === null) return;
      const target = this.host.querySelector<HTMLElement>(selector);
      if (target) {
        this.follow.set(null);
        target.focus();
      }
    });
  }

  protected fileCount(file: ChangesetFile) {
    return changesetFileCount(file);
  }

  protected isText(path: string) {
    return /\.(md|txt)$/i.test(path);
  }

  protected toggle(fileId: string) {
    const next = this.openFile() === fileId ? null : fileId;
    this.openFile.set(next);
    this.openFileChange.emit(next);
  }

  protected judge(hunkId: string, verdict: HunkVerdict | undefined) {
    this.follow.set(`[id="${this.id}-hunk-${hunkId}"] .ds-changeset__hunk-header > .ds-button:last-child`);
    this.decide.emit({ hunkId, verdict });
  }

  protected press(action: 'apply' | 'undo') {
    if (action === 'apply') {
      this.follow.set('.ds-changeset__line-applied .ds-button');
      this.apply.emit();
    } else {
      this.follow.set('.ds-changeset__footer > .ds-button:last-child');
      this.undo.emit();
    }
  }
}
