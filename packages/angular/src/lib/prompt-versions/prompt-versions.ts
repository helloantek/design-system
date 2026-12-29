import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, booleanAttribute, computed, inject, input, linkedSignal, model, signal, untracked } from '@angular/core';
import { promptDiff, promptPicks, promptScoreBars, promptScoreChange } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsCheckbox } from '../checkbox/checkbox';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riGitCommitLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-prompt-versions*); this component renders ds-react's PromptVersions
// markup, keeps the picks and works out the word diff. Which version is live is yours to store.

export interface PromptVersion {
  id: string;
  /** "v14". */
  label: string;
  /** What changed: "Ask one question at a time". */
  note: string;
  /** "Dec 24". */
  date: string;
  /** "Ola". */
  author?: string;
  /** Its eval score, in percent. */
  score?: number;
  /** The prompt itself, for the comparison. */
  text: string;
}

export interface PromptVersionsLabels {
  title: string;
  trend: (scores: number) => string;
  live: string;
  /** A checkbox's name for screen readers. */
  pick: (label: string, note: string) => string;
  /** The footer while none, one or two are picked. */
  hint: string;
  picked: (label: string) => string;
  pickedTwo: (before: string, after: string) => string;
  clear: string;
  compare: string;
  /** "v12 → v14". */
  versus: (before: string, after: string) => string;
  added: (words: number) => string;
  removed: (words: number) => string;
  /** The compared region's name for screen readers. */
  changes: (before: string, after: string) => string;
  same: string;
  back: string;
  restore: (label: string) => string;
  restored: (label: string) => string;
  restoredBy: string;
  undo: string;
}

const words = (count: number) => `${count} ${count === 1 ? 'word' : 'words'}`;
const LABELS: PromptVersionsLabels = {
  title: 'Prompt versions',
  trend: (scores) => `scores of the last ${scores}`,
  live: 'Live',
  pick: (label, note) => `Compare ${label}: ${note}`,
  hint: 'Tick two versions to compare',
  picked: (label) => `${label} picked, tick one more`,
  pickedTwo: (before, after) => `${before} and ${after} picked`,
  clear: 'Clear',
  compare: 'Compare',
  versus: (before, after) => `${before} → ${after}`,
  added: (count) => `+${words(count)}`,
  removed: (count) => `−${words(count)}`,
  changes: (before, after) => `Changes from ${before} to ${after}`,
  same: 'The same words',
  back: 'Back',
  restore: (label) => `Restore ${label}`,
  restored: (label) => `${label} is live again. Replies use it from now on.`,
  restoredBy: 'Restored by you, just now',
  undo: 'Undo',
};

const signed = (change: number) => `${change > 0 ? '+' : change < 0 ? '−' : ''}${Math.abs(change)}%`;

/**
 * Figma pattern "Prompt Versions" on a native `<section>`: every saved version of one prompt, newest first, with its
 * eval score and the change against the one before. Ticking two (`[(picked)]`) compares them word by word; a third tick
 * drops the oldest pick. Restore makes an older version live again (`[(live)]`), with Undo.
 *
 *     <section dsPromptVersions prompt="support-reply" [versions]="versions" [(live)]="live"></section>
 */
@Component({
  selector: 'section[dsPromptVersions]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsCheckbox],
  host: {
    class: 'ds-prompt-versions',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.prompt]': 'null',
    '[attr.versions]': 'null',
    '[attr.live]': 'null',
    '[attr.restoredFrom]': 'null',
    '[attr.picked]': 'null',
    '[attr.comparing]': 'null',
    '[attr.scores]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-prompt-versions__header">
      ${riGitCommitLineHidden}
      <h3 class="ds-prompt-versions__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (prompt() !== undefined) {
        <span class="ds-prompt-versions__prompt">{{ prompt() }}</span>
      }
      @if (trend().length > 1) {
        <span class="ds-prompt-versions__trend"><span aria-hidden="true" class="ds-prompt-versions__bars">@for (bar of bars(); track $index) {<span [style.--bar]="bar"></span>}</span>{{ t().trend(trend().length) }}<span class="ds-prompt-versions__hidden">{{ ': ' + trend().join('%, ') + '%' }}</span></span>
      }
    </div>
    @if (compared(); as c) {
      <div role="region" tabindex="-1" [attr.aria-label]="t().changes(c.before.label, c.after.label)" class="ds-prompt-versions__diff">
        <p class="ds-prompt-versions__diff-title">
          <strong>{{ t().versus(c.before.label, c.after.label) }}</strong>
          @if (c.diff.added > 0) {
            <span class="ds-prompt-versions__added">{{ t().added(c.diff.added) }}</span>
          }
          @if (c.diff.removed > 0) {
            <span class="ds-prompt-versions__removed">{{ t().removed(c.diff.removed) }}</span>
          }
          @if (c.diff.added + c.diff.removed === 0) {
            <span>{{ t().same }}</span>
          }
          @if (c.before.score !== undefined && c.after.score !== undefined) {
            <span class="ds-prompt-versions__scores">{{ t().versus(c.before.score + '%', c.after.score + '%') }}</span>
          }
        </p>
        <p class="ds-prompt-versions__text">@for (part of c.diff.parts; track $index) {@switch (part.type) {@case ('added') {<ins>{{ part.text }}</ins>}@case ('removed') {<del>{{ part.text }}</del>}@default {<span>{{ part.text }}</span>}}}</p>
      </div>
    } @else {
      <div class="ds-prompt-versions__body">
        @if (restored()) {
          <p tabindex="-1" class="ds-prompt-versions__restored">${riCheckLineHidden}{{ t().restored(liveLabel()) }}</p>
        }
        <ul class="ds-prompt-versions__list">
          @for (v of rows(); track v.id) {
            <li>
              <label class="ds-prompt-versions__version" [class.ds-prompt-versions__version--picked]="v.picked">
                <ds-checkbox [aria-label]="t().pick(v.label, v.note)" [checked]="v.picked" (checkedChange)="tick(v.id)" />
                <span class="ds-prompt-versions__label">{{ v.label }}</span>
                <span class="ds-prompt-versions__about">
                  <span class="ds-prompt-versions__name">
                    <span>{{ v.note }}</span>
                    @if (v.live) {
                      <span dsBadge variant="tint" color="green">{{ t().live }}</span>
                    }
                  </span>
                  <span class="ds-prompt-versions__by">{{ v.by }}</span>
                </span>
                <span class="ds-prompt-versions__score">{{ v.score }}</span>
                <span class="ds-prompt-versions__change">@if (v.change) {<span dsBadge variant="tint" [color]="v.color">{{ v.change }}</span>} @else {—}</span>
              </label>
            </li>
          }
        </ul>
      </div>
    }
    <div class="ds-prompt-versions__footer">
      <span role="status" class="ds-prompt-versions__note">{{ note() }}</span>
      @if (compared()) {
        <button dsButton variant="ghost" size="sm" (click)="back()">{{ t().back }}</button>
        <button dsButton variant="outline" size="sm" (click)="restore()">{{ t().restore(other().label) }}</button>
      } @else if (restored()) {
        <button dsButton variant="ghost" size="sm" (click)="undo()">{{ t().undo }}</button>
      } @else {
        @if (pair().length === 2) {
          <button dsButton variant="ghost" size="sm" (click)="clear()">{{ t().clear }}</button>
        }
        <button dsButton [variant]="pair().length === 2 ? 'default' : 'outline'" size="sm" [disabled]="pair().length < 2" (click)="compare()">{{ t().compare }}</button>
      }
    </div>
  `,
})
export class DsPromptVersions {
  /** The prompt's name: "support-reply". */
  readonly prompt = input<string | undefined>(undefined);
  /** Newest first. */
  readonly versions = input.required<PromptVersion[]>();
  /** The live version's id; two-way with `[(live)]`. The newest one by default. */
  readonly live = model<string | undefined>(undefined);
  /** Starts right after a Restore: the id of the version that was live before it, which Undo brings back. */
  readonly restoredFrom = input<string | undefined>(undefined);
  /** The ids ticked to compare, two at most, the oldest pick first; two-way with `[(picked)]`. */
  readonly picked = model<string[]>([]);
  /** Compares the two picks at first. */
  readonly comparing = input(false, { transform: booleanAttribute });
  /** The last scores for the header's bars, the oldest first; by default those of `versions`. */
  readonly scores = input<number[] | undefined>(undefined);
  readonly labels = input<Partial<PromptVersionsLabels>>({});

  protected readonly id = uniqueId('ds-prompt-versions');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = computed<PromptVersionsLabels>(() => ({ ...LABELS, ...this.labels() }));
  private readonly current = computed(() => this.live() ?? this.versions()[0]?.id);
  protected readonly liveLabel = computed(() => this.versions().find((v) => v.id === this.current())?.label ?? '');
  private readonly shows = linkedSignal(() => this.comparing());
  /** The version that was live before the last Restore, for Undo. */
  private readonly previous = linkedSignal<string | undefined>(() => this.restoredFrom());
  protected readonly trend = computed(() => this.scores() ?? this.versions().flatMap((v) => (v.score === undefined ? [] : [v.score])).reverse());
  protected readonly bars = computed(() => promptScoreBars(this.trend()));
  /** The picked versions, newest first. */
  protected readonly pair = computed(() => this.versions().filter((v) => this.picked().includes(v.id)));
  /** Restore offers the older of the two, or the newer one when the older is live already. */
  protected readonly other = computed(() => (this.pair()[1]?.id === this.current() ? this.pair()[0] : this.pair()[1]));
  protected readonly compared = computed(() => {
    const [after, before] = this.pair();
    return this.shows() && this.pair().length === 2 ? { before, after, diff: promptDiff(before.text, after.text) } : undefined;
  });
  protected readonly restored = computed(() => this.previous() !== undefined && !this.compared());
  protected readonly rows = computed(() =>
    this.versions().map((v, i) => {
      const change = promptScoreChange(this.versions(), i);
      return {
        id: v.id,
        label: v.label,
        note: v.note,
        by: v.author === undefined ? v.date : `${v.date} · ${v.author}`,
        live: v.id === this.current(),
        picked: this.picked().includes(v.id),
        score: v.score === undefined ? '' : `${v.score}%`,
        change: change === undefined ? undefined : signed(change),
        color: change === undefined || change === 0 ? ('neutral' as const) : change > 0 ? ('green' as const) : ('red' as const),
      };
    }),
  );
  protected readonly note = computed(() => {
    const t = this.t();
    const pair = this.pair();
    if (this.compared()) return '';
    if (this.restored()) return t.restoredBy;
    return pair.length === 2 ? t.pickedTwo(pair[1].label, pair[0].label) : pair.length === 1 ? t.picked(pair[0].label) : t.hint;
  });
  private readonly focusNext = signal<string | null>(null);

  constructor() {
    // The buttons go away with their view: focus moves to what took their place.
    afterRenderEffect(() => {
      const selector = this.focusNext();
      if (selector === null) return;
      untracked(() => {
        this.focusNext.set(null);
        this.host.querySelector<HTMLElement>(selector)?.focus();
      });
    });
  }

  protected tick(id: string) {
    this.previous.set(undefined);
    this.picked.set(promptPicks(this.picked(), id));
  }

  protected clear() {
    this.focusNext.set('.ds-checkbox__input');
    this.picked.set([]);
  }

  protected compare() {
    this.focusNext.set('.ds-prompt-versions__diff');
    this.shows.set(true);
  }

  protected back() {
    this.focusNext.set('.ds-prompt-versions__footer .ds-button:last-child');
    this.shows.set(false);
  }

  protected restore() {
    this.focusNext.set('.ds-prompt-versions__restored');
    const id = this.other().id;
    this.previous.set(this.current());
    this.live.set(id);
    this.picked.set([]);
    this.shows.set(false);
  }

  protected undo() {
    this.focusNext.set('.ds-checkbox__input');
    this.live.set(this.previous());
    this.previous.set(undefined);
  }
}
