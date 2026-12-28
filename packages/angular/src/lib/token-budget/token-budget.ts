import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, model, output } from '@angular/core';
import { formatTokenAmount, formatTokenPace, tokenBudgetOrder, tokenBudgetPace, tokenBudgetPast, tokenBudgetPercent, tokenBudgetState, tokenBudgetTeams, type TokenBudgetItemLike, type TokenBudgetState } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riBarChartLineHidden, riRobot2LineHidden, riTeamLineHidden } from '../internal/remix';
import { DsSlider, type SliderValue } from '../slider/slider';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-token-budget*); this component renders ds-react's TokenBudget markup and
// works out the states, the pace and the team sums.

export type { TokenBudgetState };
/** One agent: what it used and its share of the month (`name`, `team`, `used`, `share`). */
export type TokenBudgetItem = TokenBudgetItemLike;
export type TokenBudgetView = 'agents' | 'teams';

export interface TokenBudgetLabels {
  title: string;
  period: (month: string, day: number, days: number) => string;
  view: string;
  agents: string;
  teams: string;
  month: string;
  used: (percent: number) => string;
  pace: (total: string, end: string) => string;
  paceOver: (total: string, over: string) => string;
  over: string;
  /** The line under a bar. */
  state: (percent: number, state: TokenBudgetState, alert: number, over: string) => string;
  /** What a screen reader hears of a bar. */
  meter: (used: string, share: string, percent: number, state: TokenBudgetState) => string;
  teamAgents: (agents: number) => string;
  alert: string;
  past: (past: number, over: number, view: TokenBudgetView) => string;
  resets: (date: string) => string;
  edit: string;
}

const LABELS: TokenBudgetLabels = {
  title: 'Token budget',
  period: (month, day, days) => `${month} · day ${day} of ${days}`,
  view: 'Show by',
  agents: 'Agents',
  teams: 'Teams',
  month: 'This month',
  used: (percent) => `${percent}% used`,
  pace: (total, end) => `Pace: ${total} by ${end}`,
  paceOver: (total, over) => `Pace: ${total}, ${over} over`,
  over: 'Over',
  state: (percent, state, alert, over) => `${percent}% used${state === 'over' ? ` · ${over} over its share` : state === 'alert' ? ` · past the ${alert}% alert` : ''}`,
  meter: (used, share, percent, state) => `${used} of ${share}, ${percent}%${state === 'over' ? ', over its share' : state === 'alert' ? ', past the alert' : ''}`,
  teamAgents: (agents) => `${agents} ${agents === 1 ? 'agent' : 'agents'}`,
  alert: 'Alert at',
  past: (past, over, view) => {
    const one = view === 'teams' ? 'team' : 'agent';
    return `${past === 0 ? 'No' : past} ${past < 2 ? one : `${one}s`} past the alert${over > 0 ? `, ${over} over` : ''}`;
  },
  resets: (date) => `Resets ${date}`,
  edit: 'Edit shares',
};

/**
 * Figma pattern "Token Budget" on a native `<section>`: a month's tokens, shared out among agents. The top bar stacks
 * what each has used, with a line where today's pace ends the month. Below, a block per agent (or team, `[(view)]`), the
 * fullest first: green under the alert, amber past it, red over its share. The Alert at slider (`[(alert)]`) moves every
 * tick and recolours the blocks as they pass it.
 *
 *     <section dsTokenBudget [budget]="5_500_000" [items]="agents" month="December" [day]="25" [daysInMonth]="31" end="Dec 31"></section>
 */
@Component({
  selector: 'section[dsTokenBudget]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsSlider, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-token-budget',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.budget]': 'null',
    '[attr.items]': 'null',
    '[attr.month]': 'null',
    '[attr.day]': 'null',
    '[attr.daysInMonth]': 'null',
    '[attr.end]': 'null',
    '[attr.resets]': 'null',
    '[attr.view]': 'null',
    '[attr.alert]': 'null',
    '[attr.defaultAlert]': 'null',
    '[attr.alertMin]': 'null',
    '[attr.alertMax]': 'null',
    '[attr.editSharesButton]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-token-budget__header">
      ${riBarChartLineHidden}
      <h3 class="ds-token-budget__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-token-budget__period">{{ t().period(month(), day(), daysInMonth()) }}</span>
      @if (teams().length > 0) {
        <div dsToggleGroup type="single" size="sm" [allowEmpty]="false" [attr.aria-label]="t().view" [value]="view()" (valueChange)="show($event)">
          <button dsToggle value="agents">{{ t().agents }}</button>
          <button dsToggle value="teams">{{ t().teams }}</button>
        </div>
      }
    </div>
    <div class="ds-token-budget__body">
      <div class="ds-token-budget__month">
        <div class="ds-token-budget__month-row">
          <p class="ds-token-budget__value">{{ amount(used()) }}<span>{{ ' / ' + amount(budget()) }}</span></p>
          <span class="ds-token-budget__percent">{{ t().used(percent()) }}</span>
          <span [class]="pace().over > 0 ? 'ds-token-budget__pace ds-token-budget__pace--over' : 'ds-token-budget__pace'">{{ paceText() }}</span>
        </div>
        <div role="meter" [attr.aria-label]="t().month" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="capped(percent())" [attr.aria-valuetext]="monthText()" class="ds-token-budget__stack">
          @for (r of rows(); track r.id) {
            <span class="ds-token-budget__part" [style.--part]="r.part"></span>
          }
          <span [class]="pace().over > 0 ? 'ds-token-budget__line ds-token-budget__line--over' : 'ds-token-budget__line'" [style.--at]="paceAt()"></span>
        </div>
      </div>
      <ul class="ds-token-budget__rows">
        @for (r of rows(); track r.id) {
          <li [class]="r.state === 'ok' ? 'ds-token-budget__row' : 'ds-token-budget__row ds-token-budget__row--' + r.state">
            <div class="ds-token-budget__name">
              @if (byTeam()) {
                ${riTeamLineHidden}
              } @else {
                ${riRobot2LineHidden}
              }
              <span [id]="id + '-row-' + $index">{{ r.name }}</span>
              @if (r.detail !== undefined) {
                <span>{{ '· ' + r.detail }}</span>
              }
              @if (r.state === 'over') {
                <span dsBadge variant="tint" color="red">{{ t().over }}</span>
              }
            </div>
            <p class="ds-token-budget__value">{{ amount(r.used) }}<span>{{ ' / ' + amount(r.share) }}</span></p>
            <div role="meter" [attr.aria-labelledby]="id + '-row-' + $index" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="capped(r.percent)" [attr.aria-valuetext]="t().meter(amount(r.used), amount(r.share), r.percent, r.state)" class="ds-token-budget__meter">
              <span class="ds-token-budget__used" [style.--used]="r.full"></span>
              <span class="ds-token-budget__tick" [style.--at]="alertAt() / 100"></span>
            </div>
            <p class="ds-token-budget__state">{{ t().state(r.percent, r.state, alertAt(), amount(r.over)) }}</p>
          </li>
        }
      </ul>
      <div class="ds-token-budget__alert">
        <div class="ds-token-budget__alert-row">
          <span>{{ t().alert }}</span>
          <strong>{{ alertAt() + '%' }}</strong>
          <span role="status">{{ pastText() }}</span>
        </div>
        <ds-slider variant="block" [aria-label]="t().alert" [min]="alertMin()" [max]="alertMax()" [step]="5" [marks]="marks()" [value]="alertAt()" (valueChange)="move($event)" [getAriaValueText]="percentText" />
      </div>
    </div>
    <div class="ds-token-budget__footer">
      <span class="ds-token-budget__note">{{ note() }}</span>
      @if (editSharesButton()) {
        <button dsButton [variant]="past().over > 0 ? 'outline' : 'ghost'" size="sm" (click)="editShares.emit()">{{ t().edit }}</button>
      }
    </div>
  `,
})
export class DsTokenBudget {
  /** The month's tokens for everyone. */
  readonly budget = input.required<number>();
  readonly items = input.required<TokenBudgetItem[]>();
  /** "December". */
  readonly month = input.required<string>();
  /** Today, from 1. */
  readonly day = input.required<number>();
  readonly daysInMonth = input.required<number>();
  /** The month's last day, as the pace names it: "Dec 31". */
  readonly end = input.required<string>();
  /** When the budget starts again: "Jan 1". */
  readonly resets = input<string | undefined>(undefined);
  /** By agent, or summed per team; the switch shows once the items have teams. */
  readonly view = model<TokenBudgetView>('agents');
  /** The share of its tokens at which a row turns amber, in percent; `defaultAlert` until it is set or moved. */
  readonly alert = model<number | undefined>(undefined);
  /** Where the alert starts; the slider marks it. */
  readonly defaultAlert = input(80);
  /** The slider's ends, in percent; its steps are 5. */
  readonly alertMin = input(50);
  readonly alertMax = input(95);
  /** Shows Edit shares (`(editShares)`). */
  readonly editSharesButton = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<TokenBudgetLabels>>({});

  readonly editShares = output<void>();

  protected readonly id = uniqueId('ds-token-budget');
  protected readonly amount = formatTokenAmount;
  protected readonly percentText = (value: number) => `${value}%`;
  protected readonly t = computed<TokenBudgetLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly alertAt = computed(() => this.alert() ?? this.defaultAlert());
  protected readonly teams = computed(() => tokenBudgetTeams(this.items()));
  protected readonly byTeam = computed(() => this.view() === 'teams' && this.teams().length > 0);
  protected readonly used = computed(() => this.items().reduce((sum, i) => sum + i.used, 0));
  private readonly full = computed(() => Math.max(this.budget(), this.used()));
  protected readonly rows = computed(() => {
    const t = this.t();
    const full = this.full();
    const list = this.byTeam() ? tokenBudgetOrder(this.teams()).map((r) => ({ ...r, detail: t.teamAgents(r.agents) as string | undefined })) : tokenBudgetOrder(this.items()).map((r) => ({ ...r, detail: r.team }));
    return list.map((r) => ({
      id: r.id,
      name: r.name,
      detail: r.detail,
      used: r.used,
      share: r.share,
      state: tokenBudgetState(r, this.alertAt()),
      percent: tokenBudgetPercent(r.used, r.share),
      part: full > 0 ? r.used / full : 0,
      full: r.share > 0 ? Math.min(1, r.used / r.share) : r.used > 0 ? 1 : 0,
      over: Math.max(0, r.used - r.share),
    }));
  });
  protected readonly percent = computed(() => tokenBudgetPercent(this.used(), this.budget()));
  protected readonly pace = computed(() => tokenBudgetPace(this.used(), this.day(), this.daysInMonth(), this.budget()));
  protected readonly paceAt = computed(() => (this.full() > 0 ? Math.min(1, this.pace().total / this.full()) : 0));
  protected readonly paceText = computed(() => {
    const { total, over } = this.pace();
    const budget = this.budget();
    return over > 0 ? this.t().paceOver(formatTokenPace(total, budget), formatTokenPace(over, budget)) : this.t().pace(formatTokenPace(total, budget), this.end());
  });
  protected readonly monthText = computed(() => `${this.t().meter(formatTokenAmount(this.used()), formatTokenAmount(this.budget()), this.percent(), this.used() > this.budget() ? 'over' : 'ok')}. ${this.paceText()}`);
  protected readonly past = computed(() => tokenBudgetPast(this.rows(), this.alertAt()));
  protected readonly pastText = computed(() => this.t().past(this.past().past, this.past().over, this.byTeam() ? 'teams' : 'agents'));
  protected readonly marks = computed(() => {
    const min = this.alertMin();
    return Array.from({ length: Math.floor((this.alertMax() - min) / 5) + 1 }, (_, i) => ({ value: min + i * 5, emphasis: min + i * 5 === this.defaultAlert() }));
  });
  protected readonly note = computed(() => {
    const resets = this.resets();
    return resets === undefined ? '' : this.t().resets(resets);
  });

  protected capped(percent: number) {
    return Math.min(100, percent);
  }

  protected show(value: string | string[]) {
    if (value === 'agents' || value === 'teams') this.view.set(value);
  }

  protected move(value: SliderValue | null) {
    if (typeof value === 'number') this.alert.set(value);
  }
}
