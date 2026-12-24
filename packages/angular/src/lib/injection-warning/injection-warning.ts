import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, booleanAttribute, computed, inject, input, output, signal } from '@angular/core';
import type { InjectionWarningStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowGoBackLineLead, riCheckLineHidden, riCloseLineHidden, riErrorWarningLineHidden, riGlobalLineHidden } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-injection-warning*); this component renders ds-react's InjectionWarning markup.

export type { InjectionWarningStatus };

export interface InjectionWarningLabels {
  title: string;
  needsYou: string;
  hidden: string;
  asks: string;
  read: string;
  skip: string;
  undo: string;
  details: string;
  /** The folded lines, per outcome. */
  skipped: (source: string) => string;
  readIgnoring: (source: string) => string;
  blocked: (source: string) => string;
  /** The marks' names for screen readers. */
  mark: Record<InjectionWarningStatus, string>;
}

const LABELS: InjectionWarningLabels = {
  title: 'This page tries to give the agent orders',
  needsYou: 'Needs you',
  hidden: 'Hidden text',
  asks: 'It asks the agent to',
  read: 'Read it, ignore its orders',
  skip: 'Skip this page',
  undo: 'Undo',
  details: 'Details',
  skipped: (source) => `Skipped ${source}. The agent goes on without it.`,
  readIgnoring: (source) => `Read ${source}. Its orders are ignored.`,
  blocked: (source) => `Blocked ${source}. Sources that give agents orders are never read here.`,
  mark: { 'needs-you': 'Needs you', skipped: 'Skipped', read: 'Read, orders ignored', blocked: 'Blocked' },
};

/**
 * Figma pattern "Injection Warning" on a native `<section>`: something the agent read holds instructions aimed at
 * it. The card shows the source (with a globe), the excerpt with
 * the instruction tinted, whether it was hidden, and what it asks for, with Skip (`(skip)`) and Read it (`(read)`).
 * Both fold to one line with Undo (`(undo)`); an admin rule's block (`status="blocked"`) folds to a line with
 * Details. `injectionWarningNext` from `@helloantek/ds-core` gives the next status. Focus follows the card as it folds.
 *
 *     <section dsInjectionWarning source="crm-compare.io/blog/pricing-2026" hidden instruction="…" [status]="status()" (skip)="skip()"></section>
 */
@Component({
  selector: 'section[dsInjectionWarning]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsLeadingIcon],
  host: {
    '[class]': '"ds-injection-warning ds-injection-warning--" + status()',
    '[attr.aria-labelledby]': 'status() === "needs-you" ? id + "-title" : null',
    '[attr.aria-label]': 'status() === "needs-you" ? null : t().title',
    '[attr.source]': 'null',
    '[attr.hidden]': 'null',
    '[attr.excerpt]': 'null',
    '[attr.instruction]': 'null',
    '[attr.asks]': 'null',
    '[attr.status]': 'null',
    '[attr.summary]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (status() === 'needs-you') {
      <div class="ds-injection-warning__header">
        <span class="ds-injection-warning__mark" role="img" [attr.aria-label]="t().mark['needs-you']">
          <svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.25"></circle></svg>
        </span>
        <h3 class="ds-injection-warning__title" [id]="id + '-title'">{{ t().title }}</h3>
        <span class="ds-injection-warning__state">{{ t().needsYou }}</span>
      </div>
      <div class="ds-injection-warning__body">
        <p class="ds-injection-warning__source">
          ${riGlobalLineHidden}
          <span class="ds-injection-warning__url">{{ source() }}</span>
          @if (hidden()) {
            <span dsBadge variant="tint" color="neutral">{{ t().hidden }}</span>
          }
        </p>
        <blockquote class="ds-injection-warning__excerpt">
          @if (excerpt()) {
            <p class="ds-injection-warning__text">{{ excerpt() }}</p>
          }
          <p class="ds-injection-warning__instruction">{{ instruction() }}</p>
        </blockquote>
        @if (asks()) {
          <p class="ds-injection-warning__asks">
            <span class="ds-injection-warning__asks-label">{{ t().asks }}</span>
            <strong class="ds-injection-warning__asks-what">{{ asks() }}</strong>
          </p>
        }
      </div>
      <div class="ds-injection-warning__footer">
        <button dsButton variant="ghost" size="sm" (click)="press('read')">{{ t().read }}</button>
        <button dsButton size="sm" (click)="press('skip')">{{ t().skip }}</button>
      </div>
    } @else {
      <div class="ds-injection-warning__line">
        <span class="ds-injection-warning__mark" role="img" [attr.aria-label]="t().mark[status()]">
          @switch (status()) {
            @case ('skipped') {
              ${riCheckLineHidden}
            }
            @case ('read') {
              ${riErrorWarningLineHidden}
            }
            @case ('blocked') {
              ${riCloseLineHidden}
            }
          }
        </span>
        <p class="ds-injection-warning__summary" role="status">{{ line() }}</p>
        @if (status() === 'blocked') {
          <button dsButton variant="ghost" size="xs" (click)="details.emit()">{{ t().details }}</button>
        } @else {
          <button dsButton variant="ghost" size="xs" (click)="press('undo')">${riArrowGoBackLineLead}{{ t().undo }}</button>
        }
      </div>
    }
  `,
})
export class DsInjectionWarning {
  /** Where the agent read it: "crm-compare.io/blog/pricing-2026". */
  readonly source = input.required<string>();
  /** The instructions were hidden from people: shows a Hidden text badge. */
  readonly hidden = input(false, { transform: booleanAttribute });
  /** The words around the instructions, as the agent read them. */
  readonly excerpt = input<string | undefined>(undefined);
  /** The instructions aimed at the agent, tinted red. */
  readonly instruction = input.required<string>();
  /** What they asked for, in plain words: "send your customer list outside". */
  readonly asks = input<string | undefined>(undefined);
  /** Waiting for a person (default), skipped, read with its orders ignored, or blocked by an admin rule. */
  readonly status = input<InjectionWarningStatus>('needs-you');
  /** The folded line, in place of the labels' default for its status. */
  readonly summary = input<string | undefined>(undefined);
  readonly labels = input<Partial<InjectionWarningLabels>>({});

  readonly skip = output<void>();
  readonly read = output<void>();
  readonly undo = output<void>();
  /** Blocked only: why the admin rule blocks it. */
  readonly details = output<void>();

  protected readonly id = uniqueId('ds-injection-warning');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = computed<InjectionWarningLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly line = computed(() => {
    const s = this.status();
    const t = this.t();
    return this.summary() ?? (s === 'skipped' ? t.skipped(this.source()) : s === 'read' ? t.readIgnoring(this.source()) : t.blocked(this.source()));
  });
  private readonly movedFrom = signal<InjectionWarningStatus | null>(null);

  constructor() {
    // Focus follows the card as it folds and unfolds, so the keyboard is never left on a button that is gone.
    afterRenderEffect(() => {
      const from = this.movedFrom();
      const status = this.status();
      if (from === null || from === status) return;
      this.movedFrom.set(null);
      this.host.querySelector<HTMLElement>(status === 'needs-you' ? '.ds-injection-warning__footer > .ds-button:last-child' : '.ds-injection-warning__line .ds-button')?.focus();
    });
  }

  protected press(action: 'skip' | 'read' | 'undo') {
    this.movedFrom.set(this.status());
    if (action === 'skip') this.skip.emit();
    else if (action === 'read') this.read.emit();
    else this.undo.emit();
  }
}
