import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { ledgerTotals, ledgerUndo, ledgerUndoable } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowGoBackLineHidden, riArrowGoBackLineLead, riArrowRightLineHidden, riErrorWarningLineHidden, riFileTextLineHidden } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-agent-ledger*); this component renders ds-react's AgentLedger markup.

/** Something the agent changed in one of your tools. */
export interface LedgerChange {
  id: string;
  /** What it did: "Sent email". */
  action: string;
  /** What it touched: "3,812 customers". */
  target?: string;
  /** The tool's icon: the name of an `<ng-template dsAgentLedgerIcon>`. */
  icon?: string;
  /** What changed, when there is no before and after. */
  detail?: string;
  /** The value before and after, shown as before → after. */
  before?: string;
  after?: string;
  /** When, and where: "1m ago", "Slack". */
  time: string;
  source?: string;
  /** Undone already: struck through, with Redo. */
  undone?: boolean;
  /** Can't be undone at all (an email that went out). */
  final?: boolean;
  /** The changes undoing it also undoes, and what that means. */
  also?: string[];
  alsoText?: string;
  /** The changes undoing it can't take back, and why. */
  cannot?: string[];
  cannotText?: string;
}

export interface AgentLedgerLabels {
  title: string;
  changes: (count: number) => string;
  undoneCount: (count: number) => string;
  undo: string;
  redo: string;
  undone: string;
  confirmTitle: (action: string) => string;
  alsoUndoes: (text: string) => string;
  cantTakeBack: (text: string) => string;
  confirm: (count: number) => string;
  cancel: string;
  alsoUndone: string;
  cantUndo: string;
  emptyTitle: string;
  emptyText: string;
  list: string;
}

const LABELS: AgentLedgerLabels = {
  title: 'Ledger',
  changes: (count) => `${count} ${count === 1 ? 'change' : 'changes'}`,
  undoneCount: (count) => `${count} undone`,
  undo: 'Undo',
  redo: 'Redo',
  undone: 'Undone',
  confirmTitle: (action) => `Undo "${action}"?`,
  alsoUndoes: (text) => `Also undoes: ${text}`,
  cantTakeBack: (text) => `Can't take back: ${text}`,
  confirm: (count) => (count === 1 ? 'Undo' : count === 2 ? 'Undo both' : `Undo all ${count}`),
  cancel: 'Cancel',
  alsoUndone: 'Also undone',
  cantUndo: "Can't undo",
  emptyTitle: 'No changes yet',
  emptyText: 'What the agent changes in your tools shows up here, with an undo.',
  list: 'Changes, newest first',
};

/** A tool's icon, in `currentColor`: `<ng-template dsAgentLedgerIcon="mail"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentLedgerIcon]' })
export class DsAgentLedgerIcon {
  /** The name changes give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentLedgerIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Ledger" (`<section dsAgentLedger>`): everything an agent changed in your systems, newest on top,
 * each change with its undo. A row shows the action, what it touched and its before and after; pointing at a row
 * shows Undo, and Undo asks first: what goes with it (blue) and what can't be taken back (amber). An undone change
 * stays in the ledger, struck through, with Redo. Icons are named templates.
 *
 *     <section dsAgentLedger agent="Launch agent" [changes]="changes" (undo)="undo($event)" (redo)="redo($event)">
 *       <ng-template dsAgentLedgerIcon="mail"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentLedger]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsLeadingIcon],
  host: {
    class: 'ds-agent-ledger',
    '[attr.aria-labelledby]': 'id + "-title " + id + "-agent"',
    '[attr.agent]': 'null',
    '[attr.changes]': 'null',
    '[attr.confirming]': 'null',
    '[attr.notice]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-agent-ledger__header">
      ${riFileTextLineHidden}
      <h3 class="ds-agent-ledger__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-agent-ledger__agent" [id]="id + '-agent'">{{ agent() }}</span>
      <span class="ds-agent-ledger__count">{{ count() }}</span>
    </header>
    @if (notice(); as n) {
      <div class="ds-agent-ledger__notice" role="status">
        ${riArrowGoBackLineHidden}
        <p>{{ n.text }}</p>
        @if (n.action) {
          <button dsButton variant="outline" size="sm" (click)="noticeAction.emit()">{{ n.action }}</button>
        }
      </div>
    }
    @if (changes().length === 0) {
      <div class="ds-agent-ledger__changes">
        <div class="ds-agent-ledger__empty">
          ${riFileTextLineHidden}
          <strong>{{ t().emptyTitle }}</strong>
          <span>{{ t().emptyText }}</span>
        </div>
      </div>
    } @else {
      <ol class="ds-agent-ledger__changes" [attr.aria-label]="t().list">
        @for (change of changes(); track change.id) {
          <li [class]="rowClass(change)" [attr.data-change]="change.id" (keydown.escape)="confirming() === change.id && confirming.set(null)">
            <span class="ds-agent-ledger__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(change.icon ?? '') ?? null" /></span>
            <span class="ds-agent-ledger__text">
              <span class="ds-agent-ledger__top">
                <strong class="ds-agent-ledger__action">{{ change.action }}</strong>
                @if (change.target) {
                  <span class="ds-agent-ledger__target">{{ change.target }}</span>
                }
              </span>
              <span class="ds-agent-ledger__detail">
                @if (change.before !== undefined) {
                  <s class="ds-agent-ledger__before">{{ change.before }}</s>
                  ${riArrowRightLineHidden}
                }
                <span>{{ change.after ?? change.detail }}</span>
              </span>
            </span>
            @if (affected().also.includes(change.id)) {
              <span dsBadge variant="tint" color="blue" class="ds-agent-ledger__flag">{{ t().alsoUndone }}</span>
            } @else if (affected().cannot.includes(change.id)) {
              <span dsBadge variant="tint" color="amber" class="ds-agent-ledger__flag">{{ t().cantUndo }}</span>
            } @else if (change.undone) {
              <span class="ds-agent-ledger__undone">{{ t().undone }}</span>
              <button dsButton variant="ghost" size="sm" (click)="redo.emit(change.id)">{{ t().redo }}</button>
            } @else {
              <span class="ds-agent-ledger__meta">{{ meta(change) }}</span>
            }
            @if (canUndo(change)) {
              <span class="ds-agent-ledger__undo"
                ><button
                  dsButton
                  variant="outline"
                  size="sm"
                  [attr.aria-expanded]="confirming() === change.id"
                  [attr.aria-controls]="confirming() === change.id ? id + '-confirm' : null"
                  (click)="toggle(change.id)"
                >
                  ${riArrowGoBackLineLead}{{ t().undo }}
                </button></span
              >
            }
            @if (confirming() === change.id) {
              <div class="ds-agent-ledger__confirm" role="dialog" [id]="id + '-confirm'" [attr.aria-labelledby]="id + '-confirm-title'">
                <h4 [id]="id + '-confirm-title'">{{ t().confirmTitle(change.action) }}</h4>
                @if (affected().also.length > 0 && change.alsoText) {
                  <p class="ds-agent-ledger__line ds-agent-ledger__line--also">
                    ${riArrowGoBackLineHidden}
                    <span>{{ t().alsoUndoes(change.alsoText) }}</span>
                  </p>
                }
                @if (affected().cannot.length > 0 && change.cannotText) {
                  <p class="ds-agent-ledger__line ds-agent-ledger__line--cannot">
                    ${riErrorWarningLineHidden}
                    <span>{{ t().cantTakeBack(change.cannotText) }}</span>
                  </p>
                }
                <div class="ds-agent-ledger__confirm-actions">
                  <button dsButton size="sm" (click)="confirmUndo(change.id)">{{ t().confirm(1 + affected().also.length) }}</button>
                  <button dsButton variant="ghost" size="sm" (click)="confirming.set(null)">{{ t().cancel }}</button>
                </div>
              </div>
            }
          </li>
        }
      </ol>
    }
  `,
})
export class DsAgentLedger {
  /** The agent whose changes these are: "Launch agent". */
  readonly agent = input.required<string>();
  /** Newest first. */
  readonly changes = input.required<LedgerChange[]>();
  /** The change whose undo is being confirmed (its id). */
  readonly confirming = model<string | null>(null);
  /** A note over the ledger after an undo, with an action: "See draft". */
  readonly notice = input<{ text: string; action?: string }>();
  readonly labels = input<Partial<AgentLedgerLabels>>({});

  /** Undo a change, with what builds on it. */
  readonly undo = output<string>();
  readonly redo = output<string>();
  readonly noticeAction = output<void>();

  protected readonly id = uniqueId('ds-agent-ledger');
  private readonly iconTemplates = contentChildren(DsAgentLedgerIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed<AgentLedgerLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly count = computed(() => {
    const totals = ledgerTotals(this.changes());
    return [this.t().changes(totals.changes), totals.undone ? this.t().undoneCount(totals.undone) : ''].filter(Boolean).join(' · ');
  });
  protected readonly affected = computed(() => {
    const confirming = this.confirming();
    return confirming ? ledgerUndo(this.changes(), confirming) : { also: [] as string[], cannot: [] as string[] };
  });

  protected rowClass(change: LedgerChange) {
    const affected = this.affected();
    return [
      'ds-agent-ledger__change',
      change.undone && 'ds-agent-ledger__change--undone',
      this.confirming() === change.id && 'ds-agent-ledger__change--confirming',
      affected.also.includes(change.id) && 'ds-agent-ledger__change--also',
      affected.cannot.includes(change.id) && 'ds-agent-ledger__change--cannot',
    ]
      .filter(Boolean)
      .join(' ');
  }

  protected meta(change: LedgerChange) {
    return [change.time, change.source].filter(Boolean).join(' · ');
  }

  protected canUndo(change: LedgerChange) {
    const affected = this.affected();
    return ledgerUndoable(change) && !affected.also.includes(change.id) && !affected.cannot.includes(change.id);
  }

  protected toggle(id: string) {
    this.confirming.set(this.confirming() === id ? null : id);
  }

  protected confirmUndo(id: string) {
    this.confirming.set(null);
    this.undo.emit(id);
  }
}
