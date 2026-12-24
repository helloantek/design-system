import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { PolicyBlockStatus } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCloseLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-policy-block*); this component renders ds-react's PolicyBlock markup.

export type { PolicyBlockStatus };

export interface PolicyBlockLabels {
  title: string;
  viewPolicy: string;
  keepDraft: string;
  ask: string;
  cancel: string;
  /** The status line while the exception waits: "Waiting for Dana Kim (Marketing)". */
  waiting: (approver: string) => string;
  approved: (approver: string) => string;
  declined: (approver: string) => string;
  /** The marks' names for screen readers. */
  mark: Record<'asked' | 'approved' | 'declined', string>;
}

const LABELS: PolicyBlockLabels = {
  title: 'Blocked by a policy',
  viewPolicy: 'View policy',
  keepDraft: 'Keep as draft',
  ask: 'Ask for an exception',
  cancel: 'Cancel request',
  waiting: (approver) => `Waiting for ${approver}`,
  approved: (approver) => `${approver} approved it for this run only`,
  declined: (approver) => `${approver} declined`,
  mark: { asked: 'Waiting', approved: 'Approved', declined: 'Declined' },
};

// riForbidLine with the header icon's class (a template needs a literal).
const FORBID_ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" aria-hidden="true" class="remixicon ds-policy-block__icon"><path d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM8.52313 7.10891L16.8911 15.4769C16.6997 15.7454 16.4836 16.0017 16.2426 16.2426C16.0017 16.4836 15.7454 16.6997 15.4769 16.8911L7.10891 8.52313C7.30029 8.25459 7.51644 7.99828 7.75736 7.75736C7.99828 7.51644 8.25459 7.30029 8.52313 7.10891Z"></path></svg>';

/**
 * Figma pattern "Policy Block" on a native `<section>`: a rule stopped the agent's action. The card names the action
 * (its tool icon, an `<svg>`, goes in the content), quotes the rule with its source, and offers a way on: ask for an
 * exception (`(ask)`, then `(cancel)` while it waits), go on once approved for this run, or take the agent's other way
 * after a decline (`proceedLabel`, `(proceed)`). `policyBlockNext` from `@helloantek/ds-core` moves the status.
 *
 *     <section dsPolicyBlock action="Send “New pricing” to 2,400 trial users" rule="…" source="…" [status]="status" (ask)="ask()">
 *       <svg …></svg>
 *     </section>
 */
@Component({
  selector: 'section[dsPolicyBlock]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton],
  host: {
    '[class]': '"ds-policy-block ds-policy-block--" + status()',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.action]': 'null',
    '[attr.rule]': 'null',
    '[attr.source]': 'null',
    '[attr.status]': 'null',
    '[attr.approver]': 'null',
    '[attr.time]': 'null',
    '[attr.reason]': 'null',
    '[attr.proceedLabel]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-policy-block__header">
      ${FORBID_ICON}
      <h3 class="ds-policy-block__title" [id]="id + '-title'">{{ t().title }}</h3>
      <button dsButton variant="ghost" size="xs" (click)="viewPolicy.emit()">{{ t().viewPolicy }}</button>
    </div>
    <div class="ds-policy-block__body">
      <p class="ds-policy-block__action"><ng-content select="svg" />{{ action() }}</p>
      <blockquote class="ds-policy-block__rule">
        <p class="ds-policy-block__rule-text">{{ rule() }}</p>
        <p class="ds-policy-block__source">{{ source() }}</p>
      </blockquote>
    </div>
    @if (status() !== 'blocked') {
      <p class="ds-policy-block__status" role="status">
        <span class="ds-policy-block__mark" role="img" [attr.aria-label]="markLabel()">
          @switch (status()) {
            @case ('asked') {
              <svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.25"></circle></svg>
            }
            @case ('approved') {
              ${riCheckLineHidden}
            }
            @case ('declined') {
              ${riCloseLineHidden}
            }
          }
        </span>
        <span class="ds-policy-block__status-text">{{ statusText() }}</span>
        @if (time()) {
          <span class="ds-policy-block__time">{{ time() }}</span>
        }
      </p>
    }
    @if (status() === 'declined' && reason()) {
      <p class="ds-policy-block__reason">{{ reason() }}</p>
    }
    <div class="ds-policy-block__footer">
      @if (status() === 'asked') {
        <button dsButton variant="ghost" size="sm" (click)="cancel.emit()">{{ t().cancel }}</button>
      } @else {
        <button dsButton variant="ghost" size="sm" (click)="keepDraft.emit()">{{ t().keepDraft }}</button>
        @if (status() === 'blocked') {
          <button dsButton size="sm" (click)="ask.emit()">{{ t().ask }}</button>
        } @else if (proceedLabel()) {
          <button dsButton size="sm" (click)="proceed.emit()">{{ proceedLabel() }}</button>
        }
      }
    </div>
  `,
})
export class DsPolicyBlock {
  /** What the agent was about to do. */
  readonly action = input.required<string>();
  /** The rule that stopped it, quoted. */
  readonly rule = input.required<string>();
  /** Where the rule comes from and who set it: "Outbound email, rule 3 · set by Dana Kim". */
  readonly source = input('');
  /** Stopped (default), an exception asked for, approved for this run, or declined. */
  readonly status = input<PolicyBlockStatus>('blocked');
  /** Who decides the exception: "Dana Kim (Marketing)" while asked, "Dana Kim" once they answered. */
  readonly approver = input('');
  /** How long ago the ask went out or the answer came: "4 min". */
  readonly time = input<string | undefined>(undefined);
  /** The decline's words and what the agent does instead. */
  readonly reason = input<string | undefined>(undefined);
  /** The button that goes on once approved ("Send now") or declined ("Send to 180 beta users"). */
  readonly proceedLabel = input<string | undefined>(undefined);
  readonly labels = input<Partial<PolicyBlockLabels>>({});

  readonly viewPolicy = output<void>();
  readonly ask = output<void>();
  readonly cancel = output<void>();
  readonly keepDraft = output<void>();
  readonly proceed = output<void>();

  protected readonly id = uniqueId('ds-policy-block');
  protected readonly t = computed<PolicyBlockLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly statusText = computed(() => {
    const s = this.status();
    const t = this.t();
    return s === 'asked' ? t.waiting(this.approver()) : s === 'approved' ? t.approved(this.approver()) : s === 'declined' ? t.declined(this.approver()) : '';
  });
  protected readonly markLabel = computed(() => {
    const s = this.status();
    return s === 'blocked' ? null : this.t().mark[s];
  });
}
