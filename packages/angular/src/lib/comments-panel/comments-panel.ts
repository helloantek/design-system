import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, model, output } from '@angular/core';
import { commentsInTab, editsWaiting, type CommentsTab } from '@helloantek/ds-core';
import { DsAvatar } from '../avatar/avatar';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLine, riCheckLineHidden, riCloseLineIcon, riFilterLineIcon, riPlayLineLead, riQuestionAnswerLineHidden, riSendPlaneLineIcon } from '../internal/remix';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsTabs, DsTabsList, DsTabsTrigger } from '../tabs/tabs';

// Styles live in @helloantek/ds-css (classes ds-comments-panel*); this component renders ds-react's CommentsPanel
// markup and behaviour.

export type { CommentsTab };

/** One comment of the panel. */
export interface PanelComment {
  id: string;
  /** Who wrote it. */
  author: { name: string; initials?: string };
  /** "2 min ago". */
  time: string;
  text: string;
  /** An /edit comment: the assistant can run it (Run edit). */
  edit?: boolean;
  /** The edit runs (a spinner and "Atlas is editing…") or ran (Applied, with Undo). */
  status?: 'running' | 'applied';
  /** How many changes an applied edit made. */
  changes?: number;
  /** Someone resolved it: it fades back and says who ("Resolved by Jonas"). */
  resolvedBy?: string;
}

export interface CommentsPanelLabels {
  title: string;
  close: string;
  filter: string;
  tabs: string;
  all: string;
  questions: string;
  edits: string;
  edit: string;
  run: string;
  running: (assistant: string) => string;
  applied: (changes?: number) => string;
  undo: string;
  resolvedBy: (who: string) => string;
  empty: Record<CommentsTab, { title: string; text: string }>;
  comment: string;
  placeholder: string;
  send: string;
}

const LABELS: CommentsPanelLabels = {
  title: 'Comments',
  close: 'Close',
  filter: 'Filter',
  tabs: 'Show',
  all: 'All',
  questions: 'Questions',
  edits: 'Edits',
  edit: '/edit',
  run: 'Run edit',
  running: (assistant) => `${assistant} is editing…`,
  applied: (changes) => (changes === undefined ? 'Applied' : `Applied · ${changes} ${changes === 1 ? 'change' : 'changes'}`),
  undo: 'Undo',
  resolvedBy: (who) => `Resolved by ${who}`,
  empty: {
    all: { title: 'No comments yet', text: 'Comments on this page show up here.' },
    questions: { title: 'No questions yet', text: 'Questions people ask on this page show up here.' },
    edits: { title: 'No edits yet', text: 'Start a comment with /edit to have it made for you.' },
  },
  comment: 'Comment',
  placeholder: 'Add a comment or /edit…',
  send: 'Send',
};

const TABS: CommentsTab[] = ['all', 'questions', 'edits'];

/**
 * Figma pattern "Comments Panel" on a native `<section>`: a sidebar of comments next to a document. Tabs for all,
 * questions and edits (`[(tab)]`; the count says how many edits wait), every comment with who and when. An /edit
 * comment offers Run edit (`(run)`); running it says the assistant is editing, applied what it changed, with Undo
 * (`(undo)`). Resolved comments fade back, and the composer at the bottom emits `(send)`.
 *
 *     <section dsCommentsPanel [comments]="comments" [(tab)]="tab" (run)="run($event)" (undo)="undo($event)"
 *       (send)="send($event)"></section>
 */
@Component({
  selector: 'section[dsCommentsPanel]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAvatar, DsBadge, DsButton, DsIcon, DsLeadingIcon, DsSpinner, DsTabs, DsTabsList, DsTabsTrigger],
  host: {
    class: 'ds-comments-panel',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.comments]': 'null',
    '[attr.tab]': 'null',
    '[attr.assistant]': 'null',
    '[attr.runnable]': 'null',
    '[attr.undoable]': 'null',
    '[attr.filterable]': 'null',
    '[attr.closable]': 'null',
    '[attr.draft]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-comments-panel__header">
      <h3 class="ds-comments-panel__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (closable()) {
        <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().close" (click)="close.emit()">${riCloseLineIcon}</button>
      }
    </div>
    <div class="ds-comments-panel__tabs">
      <div dsTabs [value]="tab()" (valueChange)="selectTab($event)">
        <div dsTabsList [aria-label]="t().tabs">
          @for (value of tabs; track value) {
            <button dsTabsTrigger [value]="value" [count]="value === 'edits' && waiting() > 0 ? waiting() : undefined">{{ t()[value] }}</button>
          }
        </div>
      </div>
      @if (filterable()) {
        <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().filter" (click)="filter.emit()">${riFilterLineIcon}</button>
      }
    </div>
    @if (shown().length > 0) {
      <ol class="ds-comments-panel__feed" [attr.aria-label]="t()[tab()]">
        @for (comment of shown(); track comment.id) {
          <li [class]="comment.resolvedBy !== undefined ? 'ds-comments-panel__comment ds-comments-panel__comment--resolved' : 'ds-comments-panel__comment'">
            <span dsAvatar size="sm" [initials]="comment.author.initials"></span>
            <div class="ds-comments-panel__body">
              <div class="ds-comments-panel__head">
                <span class="ds-comments-panel__author">{{ comment.author.name }}</span>
                @if (comment.edit) {
                  <span dsBadge variant="tint" color="neutral">{{ t().edit }}</span>
                }
                <span class="ds-comments-panel__time">{{ comment.time }}</span>
              </div>
              <p class="ds-comments-panel__text">{{ comment.text }}</p>
              @if (comment.edit && comment.status === undefined && runnable()) {
                <button type="button" dsButton variant="outline" size="xs" (click)="run.emit(comment.id)">${riPlayLineLead}{{ t().run }}</button>
              }
              @if (comment.edit && comment.status === 'running') {
                <p class="ds-comments-panel__status" role="status"><span dsSpinner size="sm" decorative></span>{{ t().running(assistant()) }}</p>
              }
              @if (comment.edit && comment.status === 'applied') {
                <div class="ds-comments-panel__status">
                  <span class="ds-comments-panel__done" aria-hidden="true">${riCheckLine}</span>
                  <span role="status">{{ t().applied(comment.changes) }}</span>
                  @if (undoable()) {
                    <button type="button" dsButton variant="ghost" size="xs" (click)="undo.emit(comment.id)">{{ t().undo }}</button>
                  }
                </div>
              }
              @if (comment.resolvedBy !== undefined) {
                <p class="ds-comments-panel__resolved">${riCheckLineHidden}{{ t().resolvedBy(comment.resolvedBy) }}</p>
              }
            </div>
          </li>
        }
      </ol>
    } @else {
      <div class="ds-comments-panel__feed">
        <div class="ds-comments-panel__empty">
          ${riQuestionAnswerLineHidden}
          <p class="ds-comments-panel__empty-title">{{ t().empty[tab()].title }}</p>
          <p>{{ t().empty[tab()].text }}</p>
        </div>
      </div>
    }
    <form class="ds-comments-panel__composer" (submit)="submit($event)">
      <div class="ds-field ds-field--default">
        <div class="ds-input ds-input--default">
          <div class="ds-input__control">
            <div class="ds-input__main">
              <input
                [attr.aria-label]="t().comment"
                [attr.placeholder]="t().placeholder"
                autocomplete="off"
                [id]="id + '-comment'"
                class="ds-input__native"
                [value]="draft()"
                (input)="draft.set($any($event.target).value)"
              />
            </div>
          </div>
        </div>
      </div>
      <button type="submit" dsButton size="sm" [attr.aria-label]="t().send">${riSendPlaneLineIcon}</button>
    </form>
  `,
})
export class DsCommentsPanel {
  /** The comments, newest first. */
  readonly comments = input.required<PanelComment[]>();
  /** The tab shown. */
  readonly tab = model<CommentsTab>('all');
  /** The assistant that runs edits: "Atlas". */
  readonly assistant = input('Atlas');
  /** Shows Run edit on /edit comments that wait; it emits `(run)` with the comment's id. */
  readonly runnable = input(true, { transform: booleanAttribute });
  /** Shows Undo on applied edits; it emits `(undo)` with the comment's id. */
  readonly undoable = input(true, { transform: booleanAttribute });
  /** Shows the filter button next to the tabs; it emits `(filter)`. */
  readonly filterable = input(true, { transform: booleanAttribute });
  /** Shows Close (×) in the header; it emits `(close)`. */
  readonly closable = input(true, { transform: booleanAttribute });
  /** The comment being written. */
  readonly draft = model('');
  readonly labels = input<Partial<CommentsPanelLabels>>({});

  readonly run = output<string>();
  readonly undo = output<string>();
  readonly filter = output<void>();
  readonly close = output<void>();
  /** A comment was sent (Enter or Send); the draft empties. `parseEditCommand` tells an /edit apart. */
  readonly send = output<string>();

  protected readonly tabs = TABS;
  protected readonly t = computed<CommentsPanelLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uniqueId('ds-comments-panel');
  protected readonly shown = computed(() => commentsInTab(this.comments(), this.tab()));
  protected readonly waiting = computed(() => editsWaiting(this.comments()));

  protected selectTab(value: string) {
    this.tab.set(value as CommentsTab);
  }

  protected submit(event: Event) {
    event.preventDefault();
    const text = this.draft().trim();
    if (!text) return;
    this.send.emit(text);
    this.draft.set('');
    // The binding may not have rendered the typed text yet, so '' would look unchanged to it: empty the field itself.
    const field = (event.target as HTMLFormElement).querySelector('input');
    if (field) field.value = '';
  }
}
