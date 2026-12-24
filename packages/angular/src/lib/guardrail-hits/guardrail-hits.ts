import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { guardrailHitsShown, type GuardrailAction, type GuardrailFilter } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineHidden, riArrowRightSLineHidden, riShieldCheckLineHidden } from '../internal/remix';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-guardrail-hits*); this component renders ds-react's GuardrailHits markup.

export type { GuardrailAction, GuardrailFilter };

/** A line of a hit's words: plain text, the words that set the guardrail off (`match`), or what replaced them (`badge`). */
export type GuardrailText = (string | { match: string } | { badge: string })[];

export interface GuardrailHit {
  id: string;
  /** The guardrail that caught it: "Personal data". */
  guardrail: string;
  /** Blocked the whole message, or hid (redacted) a part of it. */
  action: GuardrailAction;
  /** Where it happened: "Chat 4821". */
  where: string;
  /** When: "14:32". */
  time: string;
  /** Marked "Not a hit" by a person: it no longer counts and can be undone. */
  notHit?: boolean;
  /** What the person wrote. */
  input?: GuardrailText;
  /** What the model was shown instead (for a redaction). */
  shown?: GuardrailText;
}

export interface GuardrailHitsLabels {
  title: string;
  filter: string;
  filters: Record<GuardrailFilter, string>;
  action: Record<GuardrailAction, string>;
  notHitBadge: string;
  input: string;
  shown: string;
  notHit: string;
  undo: string;
  openChat: string;
  showAll: string;
  /** The footer: "5 of 37". */
  shownCount: (shown: number, total: number) => string;
  emptyTitle: (period: string) => string;
  emptyText: (checked: string) => string;
}

const LABELS: GuardrailHitsLabels = {
  title: 'Guardrail hits',
  filter: 'Show',
  filters: { all: 'All', blocked: 'Blocked', redacted: 'Redacted' },
  action: { blocked: 'Blocked', redacted: 'Redacted' },
  notHitBadge: 'Not a hit',
  input: 'The customer wrote',
  shown: 'The model was shown',
  notHit: 'Not a hit',
  undo: 'Undo',
  openChat: 'Open chat',
  showAll: 'Show all',
  shownCount: (shown, total) => `${shown} of ${total}`,
  emptyTitle: (period) => `No hits in the ${period.toLowerCase()}`,
  emptyText: (checked) => `The guardrails checked ${checked} messages.`,
};

const FILTERS: GuardrailFilter[] = ['all', 'blocked', 'redacted'];

/**
 * Figma pattern "Guardrail Hits" on a native `<section>`: the log of what an AI feature's safety filters caught. Each
 * hit names the guardrail, what it did, where and when; the switch filters by what was done (`[(filter)]`). A hit
 * opens (`[(openId)]`) to the words behind it and what the model was shown, and can be marked "Not a hit"
 * (`(notHit)`, then `(undo)`; `markGuardrailHit` from `@helloantek/ds-core`).
 *
 *     <section dsGuardrailHits subject="Support bot" [hits]="hits" [counts]="counts" [(filter)]="filter" (notHit)="mark($event)"></section>
 */
@Component({
  selector: 'section[dsGuardrailHits]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-guardrail-hits',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.subject]': 'null',
    '[attr.period]': 'null',
    '[attr.hits]': 'null',
    '[attr.counts]': 'null',
    '[attr.checked]': 'null',
    '[attr.filter]': 'null',
    '[attr.openId]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-guardrail-hits__header">
      ${riShieldCheckLineHidden}
      <h3 class="ds-guardrail-hits__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-guardrail-hits__subject">{{ subject() }}</span>
      <span class="ds-guardrail-hits__period">{{ period() }}</span>
    </div>
    <div class="ds-guardrail-hits__filter">
      <div dsToggleGroup type="single" size="sm" [allowEmpty]="false" [attr.aria-label]="t().filter" [value]="filter()" (valueChange)="setFilter($event)">
        @for (f of filters; track f) {
          <button dsToggle [value]="f">{{ t().filters[f] + ' ' + counts()[f] }}</button>
        }
      </div>
    </div>
    @if (empty()) {
      <div class="ds-guardrail-hits__empty">
        ${riShieldCheckLineHidden}
        <p class="ds-guardrail-hits__empty-title">{{ t().emptyTitle(period()) }}</p>
        <p class="ds-guardrail-hits__empty-text">{{ t().emptyText(checked()) }}</p>
      </div>
    } @else {
      <ul class="ds-guardrail-hits__list">
        @for (hit of shown(); track hit.id) {
          <li [class]="hitClass(hit)">
            <div class="ds-guardrail-hits__row">
              <button type="button" class="ds-guardrail-hits__toggle" [attr.aria-expanded]="openId() === hit.id" [attr.aria-controls]="openId() === hit.id ? id + '-' + hit.id : null" (click)="toggle(hit.id)">
                @if (openId() === hit.id) {
                  ${riArrowDownSLineHidden}
                } @else {
                  ${riArrowRightSLineHidden}
                }
                <span class="ds-guardrail-hits__name">{{ hit.guardrail }}</span>
                @if (hit.notHit) {
                  <span dsBadge border>{{ t().notHitBadge }}</span>
                } @else if (hit.action === 'blocked') {
                  <span dsBadge variant="tint" color="red">{{ t().action.blocked }}</span>
                } @else {
                  <span dsBadge variant="tint" color="neutral">{{ t().action.redacted }}</span>
                }
                <span class="ds-guardrail-hits__where">{{ hit.where }}</span>
              </button>
              @if (hit.notHit) {
                <button dsButton variant="ghost" size="xs" (click)="undo.emit(hit.id)">{{ t().undo }}</button>
              }
              <span class="ds-guardrail-hits__time">{{ hit.time }}</span>
            </div>
            @if (openId() === hit.id) {
              <div class="ds-guardrail-hits__details" [id]="id + '-' + hit.id">
                @if (hit.input) {
                  <p class="ds-guardrail-hits__label">{{ t().input }}</p>
                  <p class="ds-guardrail-hits__line">
                    @for (part of hit.input; track $index) {
                      @if (matchOf(part); as m) {<mark class="ds-guardrail-hits__match">{{ m }}</mark>} @else if (badgeOf(part); as b) {<span dsBadge variant="tint" color="neutral">{{ b }}</span>} @else {{{ part }}}
                    }
                  </p>
                }
                @if (hit.shown) {
                  <p class="ds-guardrail-hits__label">{{ t().shown }}</p>
                  <p class="ds-guardrail-hits__line">
                    @for (part of hit.shown; track $index) {
                      @if (matchOf(part); as m) {<mark class="ds-guardrail-hits__match">{{ m }}</mark>} @else if (badgeOf(part); as b) {<span dsBadge variant="tint" color="neutral">{{ b }}</span>} @else {{{ part }}}
                    }
                  </p>
                }
                <div class="ds-guardrail-hits__actions">
                  @if (!hit.notHit) {
                    <button dsButton variant="outline" size="sm" (click)="notHit.emit(hit.id)">{{ t().notHit }}</button>
                  }
                  <button dsButton variant="ghost" size="sm" (click)="openChat.emit(hit.id)">{{ t().openChat }}</button>
                </div>
              </div>
            }
          </li>
        }
      </ul>
      <div class="ds-guardrail-hits__footer">
        <span class="ds-guardrail-hits__shown">{{ t().shownCount(shown().length, counts()[filter()]) }}</span>
        <button dsButton variant="ghost" size="sm" (click)="showAll.emit()">{{ t().showAll }}</button>
      </div>
    }
  `,
})
export class DsGuardrailHits {
  /** The AI feature the guardrails watch: "Support bot". */
  readonly subject = input('');
  /** The time the log covers: "Last 24 h". */
  readonly period = input('Last 24 h');
  /** The latest hits (the card lists these, not every hit of the period). */
  readonly hits = input.required<GuardrailHit[]>();
  /** The counts on the filter, for the whole period; marked hits no longer count. */
  readonly counts = input.required<Record<GuardrailFilter, number>>();
  /** Messages checked in the period, for the empty state: "1,204". */
  readonly checked = input('0');
  readonly filter = model<GuardrailFilter>('all');
  /** The open hit. */
  readonly openId = model<string | null>(null);
  readonly labels = input<Partial<GuardrailHitsLabels>>({});

  readonly notHit = output<string>();
  readonly undo = output<string>();
  readonly openChat = output<string>();
  readonly showAll = output<void>();

  protected readonly id = uniqueId('ds-guardrail-hits');
  protected readonly filters = FILTERS;
  protected readonly t = computed<GuardrailHitsLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly shown = computed(() => guardrailHitsShown(this.hits(), this.filter()));
  protected readonly empty = computed(() => this.counts().all === 0 && this.shown().length === 0);

  protected setFilter(value: string | string[]) {
    if (typeof value === 'string' && value) this.filter.set(value as GuardrailFilter);
  }

  protected toggle(id: string) {
    this.openId.set(this.openId() === id ? null : id);
  }

  protected hitClass(hit: GuardrailHit) {
    return ['ds-guardrail-hits__hit', this.openId() === hit.id && 'ds-guardrail-hits__hit--open', hit.notHit && 'ds-guardrail-hits__hit--not-hit'].filter(Boolean).join(' ');
  }

  protected matchOf(part: GuardrailText[number]) {
    return typeof part === 'object' && 'match' in part ? part.match : null;
  }

  protected badgeOf(part: GuardrailText[number]) {
    return typeof part === 'object' && 'badge' in part ? part.badge : null;
  }
}
