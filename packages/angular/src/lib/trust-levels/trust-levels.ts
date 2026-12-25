import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { TRUST_LEVELS, trustLevelChanges, trustLevelEnabled, trustLevelKeyTarget, trustLevelWarns, type TrustActionLike, type TrustLevel, type TrustRisk } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riDatabase2Line, riDeleteBinLine, riErrorWarningLineHidden, riGoogleFill, riLockLineHidden, riMailLine, riNotionFill, riRobotLine } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-trust-levels*, and ds-tabs-list--primary for the levels); this
// component renders ds-react's TrustLevels markup and behaviour.

export type { TrustLevel, TrustRisk };

/** The tool an action uses, drawn as its 16 px icon. */
export type TrustTool = 'notion' | 'database' | 'mail' | 'google' | 'delete';

/** One line of what makes an action risky: its text and, in an outline badge, the value. */
export interface TrustRule {
  text: string;
  value?: string;
}

/** One action the agent can take. */
export interface TrustAction extends TrustActionLike {
  /** What it does: "Give refunds". */
  label: string;
  tool?: TrustTool;
  /** What makes it ask at If risky: its name then opens the rules. */
  riskyWhen?: { rules: TrustRule[]; otherwise?: string };
  /** Said under the row while a risky action is newly set to Just do it: what runs unseen. */
  warning?: string;
}

export interface TrustLevelsLabels {
  title: string;
  /** The header's count: "6 actions". */
  count: (n: number) => string;
  levels: Record<TrustLevel, string>;
  riskyBadge: string;
  destructiveBadge: string;
  locked: string;
  /** The rules' heading. */
  riskyTitle: string;
  unsaved: (n: number) => string;
  discard: string;
  save: string;
}

const LABELS: TrustLevelsLabels = {
  title: 'Trust levels',
  count: (n) => `${n} ${n === 1 ? 'action' : 'actions'}`,
  levels: { ask: 'Ask first', risky: 'If risky', auto: 'Just do it' },
  riskyBadge: 'Risky',
  destructiveBadge: 'Destructive',
  locked: 'Locked',
  riskyTitle: 'Asks you first when',
  unsaved: (n) => `${n} unsaved ${n === 1 ? 'change' : 'changes'}`,
  discard: 'Discard',
  save: 'Save',
};

// riLockLine with the row's class and its name (a template needs a literal).
const LOCK_ICON = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="remixicon ds-trust-levels__lock" role="img" [attr.aria-label]="t().locked"><path d="M19 10H20C20.5523 10 21 10.4477 21 11V21C21 21.5523 20.5523 22 20 22H4C3.44772 22 3 21.5523 3 21V11C3 10.4477 3.44772 10 4 10H5V9C5 5.13401 8.13401 2 12 2C15.866 2 19 5.13401 19 9V10ZM5 12V20H19V12H5ZM11 14H13V18H11V14ZM17 10V9C17 6.23858 14.7614 4 12 4C9.23858 4 7 6.23858 7 9V10H17Z"></path></svg>';

/**
 * Figma pattern "Trust Levels" on a native `<section>`: how far one agent may go, set per action. Each action asks
 * first, runs on its own unless risky, or just runs: a Primary Tabs List working as a radio group (arrow keys move
 * between levels). An action with `riskyWhen` opens its rules from its name (`[(open)]`); a locked one always asks and
 * `note` says why. A risky action newly set to Just do it shows its `warning`; changes (`[(value)]`) wait in a footer
 * for `(save)` or `(discard)`. `trustLevelChanges` and `trustLevelWarns` from `@helloantek/ds-core`.
 *
 *     <section dsTrustLevels agent="Support agent" [actions]="actions" [saved]="saved" [(value)]="levels" (save)="saved = $event"></section>
 */
@Component({
  selector: 'section[dsTrustLevels]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton],
  host: {
    class: 'ds-trust-levels',
    '[attr.aria-labelledby]': 'id + "-agent"',
    '[attr.agent]': 'null',
    '[attr.actions]': 'null',
    '[attr.saved]': 'null',
    '[attr.value]': 'null',
    '[attr.open]': 'null',
    '[attr.note]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-trust-levels__header">
      <span class="ds-trust-levels__mark" aria-hidden="true">${riRobotLine}</span>
      <h3 class="ds-trust-levels__agent" [id]="id + '-agent'">{{ agent() }}</h3>
      <span class="ds-trust-levels__title">{{ t().title }}</span>
      <span class="ds-trust-levels__count">{{ t().count(actions().length) }}</span>
    </div>
    <ul class="ds-trust-levels__actions">
      @for (a of actions(); track a.id) {
        <li [class]="rowClass(a)">
          <div class="ds-trust-levels__row">
            @if (a.tool) {
              <span class="ds-trust-levels__icon" aria-hidden="true">
                @switch (a.tool) {
                  @case ('notion') {
                    ${riNotionFill}
                  }
                  @case ('database') {
                    ${riDatabase2Line}
                  }
                  @case ('mail') {
                    ${riMailLine}
                  }
                  @case ('google') {
                    ${riGoogleFill}
                  }
                  @case ('delete') {
                    ${riDeleteBinLine}
                  }
                }
              </span>
            }
            @if (a.riskyWhen) {
              <button type="button" [id]="id + '-' + a.id + '-label'" class="ds-trust-levels__label ds-trust-levels__toggle" [attr.aria-expanded]="isOpen(a)" [attr.aria-controls]="isOpen(a) ? id + '-' + a.id + '-rules' : null" (click)="toggle(a)">{{ a.label }}</button>
            } @else {
              <span [id]="id + '-' + a.id + '-label'" class="ds-trust-levels__label">{{ a.label }}</span>
            }
            @if (a.risk === 'risky') {
              <span dsBadge variant="tint" color="orange">{{ t().riskyBadge }}</span>
            }
            @if (a.risk === 'destructive') {
              <span dsBadge variant="tint" color="red">{{ t().destructiveBadge }}</span>
            }
            @if (a.locked) {
              ${LOCK_ICON}
            }
            <div role="radiogroup" [attr.aria-labelledby]="id + '-' + a.id + '-label'" class="ds-tabs-list ds-tabs-list--primary ds-trust-levels__levels" (keydown)="onKey(a, $event)">
              @for (l of levelList; track l) {
                <button type="button" role="radio" [attr.aria-checked]="levelOf(a) === l" [attr.tabindex]="levelOf(a) === l ? 0 : -1" [disabled]="!enabled(a, l)" class="ds-tabs__trigger" (click)="pick(a, l)"><span class="ds-tabs__label">{{ t().levels[l] }}</span></button>
              }
            </div>
          </div>
          @if (isOpen(a) && a.riskyWhen; as rw) {
            <div class="ds-trust-levels__risky" [id]="id + '-' + a.id + '-rules'">
              <p class="ds-trust-levels__risky-title">{{ t().riskyTitle }}</p>
              <ul class="ds-trust-levels__rules">
                @for (rule of rw.rules; track $index) {
                  <li class="ds-trust-levels__rule">${riCheckLineHidden}{{ rule.text }} @if (rule.value) {<span dsBadge border>{{ rule.value }}</span>}</li>
                }
              </ul>
              @if (rw.otherwise) {
                <p class="ds-trust-levels__otherwise">{{ rw.otherwise }}</p>
              }
            </div>
          }
          @if (warns(a)) {
            <p class="ds-trust-levels__warning" role="status">${riErrorWarningLineHidden}{{ a.warning }}</p>
          }
        </li>
      }
    </ul>
    @if (changes().length > 0) {
      <div class="ds-trust-levels__footer">
        <p class="ds-trust-levels__unsaved" role="status">{{ t().unsaved(changes().length) }}</p>
        <button dsButton variant="ghost" size="sm" (click)="discardChanges()">{{ t().discard }}</button>
        <button dsButton size="sm" (click)="save.emit(all())">{{ t().save }}</button>
      </div>
    } @else if (note()) {
      <p class="ds-trust-levels__note">${riLockLineHidden}{{ note() }}</p>
    }
  `,
})
export class DsTrustLevels {
  /** The agent: "Support agent". */
  readonly agent = input.required<string>();
  readonly actions = input.required<TrustAction[]>();
  /** The levels as saved, by action id. */
  readonly saved = input.required<Record<string, TrustLevel>>();
  /** The levels being edited (`[(value)]`); starts from `saved`. */
  readonly valueInput = input<Record<string, TrustLevel> | undefined>(undefined, { alias: 'value' });
  /** The action whose rules are open (`[(open)]`). */
  readonly openInput = input<string | null>(null, { alias: 'open' });
  /** Under the actions while nothing is unsaved: why an action is locked. */
  readonly note = input<string | undefined>(undefined);
  readonly labels = input<Partial<TrustLevelsLabels>>({});

  readonly valueChange = output<Record<string, TrustLevel>>();
  readonly openChange = output<string | null>();
  /** Save: every level. */
  readonly save = output<Record<string, TrustLevel>>();
  /** Discard: the levels went back to `saved`. */
  readonly discard = output<void>();

  protected readonly id = uniqueId('ds-trust-levels');
  protected readonly levelList = TRUST_LEVELS;
  protected readonly t = computed<TrustLevelsLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly levels = linkedSignal(() => this.valueInput() ?? this.saved());
  protected readonly opened = linkedSignal(() => this.openInput());
  protected readonly changes = computed(() => trustLevelChanges(this.actions(), this.saved(), this.levels()));
  protected readonly all = computed(() => Object.fromEntries(this.actions().map((a) => [a.id, this.levelOf(a)])));

  protected levelOf(a: TrustAction): TrustLevel {
    return this.levels()[a.id] ?? this.saved()[a.id] ?? 'ask';
  }
  protected enabled(a: TrustAction, l: TrustLevel): boolean {
    return trustLevelEnabled(a, l);
  }
  protected isOpen(a: TrustAction): boolean {
    return !!a.riskyWhen && this.opened() === a.id;
  }
  protected warns(a: TrustAction): boolean {
    const l = this.levelOf(a);
    return trustLevelWarns(a, l) && l !== this.saved()[a.id] && !!a.warning;
  }
  protected rowClass(a: TrustAction): string {
    return ['ds-trust-levels__action', this.isOpen(a) && 'ds-trust-levels__action--open', a.locked && 'ds-trust-levels__action--locked'].filter(Boolean).join(' ');
  }
  protected toggle(a: TrustAction): void {
    const next = this.isOpen(a) ? null : a.id;
    this.opened.set(next);
    this.openChange.emit(next);
  }
  protected pick(a: TrustAction, l: TrustLevel): void {
    if (!trustLevelEnabled(a, l) || this.levelOf(a) === l) return;
    this.setLevels({ ...this.levels(), [a.id]: l });
    // Picking If risky says what counts as risky.
    if (l === 'risky' && a.riskyWhen && !this.isOpen(a)) this.toggle(a);
  }
  protected onKey(a: TrustAction, e: KeyboardEvent): void {
    const target = trustLevelKeyTarget(a, this.levelOf(a), e.key);
    if (!target) return;
    e.preventDefault();
    this.pick(a, target);
    (e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="radio"]')[TRUST_LEVELS.indexOf(target)]?.focus();
  }
  protected discardChanges(): void {
    this.setLevels({ ...this.saved() });
    this.discard.emit();
  }
  private setLevels(next: Record<string, TrustLevel>): void {
    this.levels.set(next);
    this.valueChange.emit(next);
  }
}
