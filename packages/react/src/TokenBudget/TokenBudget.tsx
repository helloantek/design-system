import { RiBarChartLine, RiRobot2Line, RiTeamLine } from '@remixicon/react';
import { formatTokenAmount, formatTokenPace, tokenBudgetOrder, tokenBudgetPace, tokenBudgetPast, tokenBudgetPercent, tokenBudgetState, tokenBudgetTeams, type TokenBudgetItemLike, type TokenBudgetState } from '@helloantek/ds-core';
import { useId, type CSSProperties } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Slider } from '../Slider';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-token-budget*); this component renders the markup and works out the
// states, the pace and the team sums.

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

export interface TokenBudgetProps {
  /** The month's tokens for everyone. */
  budget: number;
  items: TokenBudgetItem[];
  /** "December". */
  month: string;
  /** Today, from 1. */
  day: number;
  daysInMonth: number;
  /** The month's last day, as the pace names it: "Dec 31". */
  end: string;
  /** When the budget starts again: "Jan 1". */
  resets?: string;
  /** By agent, or summed per team; the switch shows once the items have teams. */
  view?: TokenBudgetView;
  defaultView?: TokenBudgetView;
  onViewChange?: (view: TokenBudgetView) => void;
  /** The share of its tokens at which a row turns amber, in percent. */
  alert?: number;
  /** Default 80; the slider marks it. */
  defaultAlert?: number;
  onAlertChange?: (alert: number) => void;
  /** The slider's ends, in percent (default 50 and 95); its steps are 5. */
  alertMin?: number;
  alertMax?: number;
  /** Shows Edit shares. */
  onEditShares?: () => void;
  labels?: Partial<TokenBudgetLabels>;
  className?: string;
}

/**
 * Figma pattern "Token Budget": a month's tokens, shared out among agents. The top bar stacks what each has used, with a
 * line where today's pace ends the month. Below, a block per agent (or team), the fullest first: green under the alert,
 * amber past it, red over its share. The Alert at slider moves every tick and recolours the blocks as they pass it.
 */
export function TokenBudget({ budget, items, month, day, daysInMonth, end, resets, view: viewProp, defaultView = 'agents', onViewChange, alert: alertProp, defaultAlert = 80, onAlertChange, alertMin = 50, alertMax = 95, onEditShares, labels, className }: TokenBudgetProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [view, setView] = useControlled(viewProp, defaultView, onViewChange);
  const [alert, setAlert] = useControlled(alertProp, defaultAlert, onAlertChange);
  const teams = tokenBudgetTeams(items);
  const byTeam = view === 'teams' && teams.length > 0;
  const rows = byTeam
    ? tokenBudgetOrder(teams).map((r) => ({ ...r, detail: t.teamAgents(r.agents) }))
    : tokenBudgetOrder(items).map((r) => ({ ...r, detail: r.team }));
  const used = items.reduce((sum, i) => sum + i.used, 0);
  const pace = tokenBudgetPace(used, day, daysInMonth, budget);
  const full = Math.max(budget, used);
  const past = tokenBudgetPast(rows, alert);
  const percent = tokenBudgetPercent(used, budget);
  const paceText = pace.over > 0 ? t.paceOver(formatTokenPace(pace.total, budget), formatTokenPace(pace.over, budget)) : t.pace(formatTokenPace(pace.total, budget), end);
  const marks = Array.from({ length: Math.floor((alertMax - alertMin) / 5) + 1 }, (_, i) => ({ value: alertMin + i * 5, emphasis: alertMin + i * 5 === defaultAlert }));

  return (
    <section aria-labelledby={`${id}-title`} className={['ds-token-budget', className].filter(Boolean).join(' ')}>
      <div className="ds-token-budget__header">
        <RiBarChartLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-token-budget__title">
          {t.title}
        </h3>
        <span className="ds-token-budget__period">{t.period(month, day, daysInMonth)}</span>
        {teams.length > 0 && (
          <ToggleGroup type="single" size="sm" aria-label={t.view} value={view} onValueChange={(v) => v && setView(v as TokenBudgetView)}>
            <ToggleGroupItem value="agents">{t.agents}</ToggleGroupItem>
            <ToggleGroupItem value="teams">{t.teams}</ToggleGroupItem>
          </ToggleGroup>
        )}
      </div>
      <div className="ds-token-budget__body">
        <div className="ds-token-budget__month">
          <div className="ds-token-budget__month-row">
            <p className="ds-token-budget__value">
              {formatTokenAmount(used)}
              <span>{` / ${formatTokenAmount(budget)}`}</span>
            </p>
            <span className="ds-token-budget__percent">{t.used(percent)}</span>
            <span className={pace.over > 0 ? 'ds-token-budget__pace ds-token-budget__pace--over' : 'ds-token-budget__pace'}>{paceText}</span>
          </div>
          <div
            role="meter"
            aria-label={t.month}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, percent)}
            aria-valuetext={`${t.meter(formatTokenAmount(used), formatTokenAmount(budget), percent, used > budget ? 'over' : 'ok')}. ${paceText}`}
            className="ds-token-budget__stack"
          >
            {rows.map((r) => (
              <span key={r.id} className="ds-token-budget__part" style={{ '--part': full > 0 ? r.used / full : 0 } as CSSProperties} />
            ))}
            <span className={pace.over > 0 ? 'ds-token-budget__line ds-token-budget__line--over' : 'ds-token-budget__line'} style={{ '--at': full > 0 ? Math.min(1, pace.total / full) : 0 } as CSSProperties} />
          </div>
        </div>
        <ul className="ds-token-budget__rows">
          {rows.map((r, i) => {
            const state = tokenBudgetState(r, alert);
            const share = tokenBudgetPercent(r.used, r.share);
            return (
              <li key={r.id} className={state === 'ok' ? 'ds-token-budget__row' : `ds-token-budget__row ds-token-budget__row--${state}`}>
                <div className="ds-token-budget__name">
                  {byTeam ? <RiTeamLine aria-hidden /> : <RiRobot2Line aria-hidden />}
                  <span id={`${id}-row-${i}`}>{r.name}</span>
                  {r.detail !== undefined && <span>{`· ${r.detail}`}</span>}
                  {state === 'over' && (
                    <Badge variant="tint" color="red">
                      {t.over}
                    </Badge>
                  )}
                </div>
                <p className="ds-token-budget__value">
                  {formatTokenAmount(r.used)}
                  <span>{` / ${formatTokenAmount(r.share)}`}</span>
                </p>
                <div
                  role="meter"
                  aria-labelledby={`${id}-row-${i}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(100, share)}
                  aria-valuetext={t.meter(formatTokenAmount(r.used), formatTokenAmount(r.share), share, state)}
                  className="ds-token-budget__meter"
                >
                  <span className="ds-token-budget__used" style={{ '--used': r.share > 0 ? Math.min(1, r.used / r.share) : r.used > 0 ? 1 : 0 } as CSSProperties} />
                  <span className="ds-token-budget__tick" style={{ '--at': alert / 100 } as CSSProperties} />
                </div>
                <p className="ds-token-budget__state">{t.state(share, state, alert, formatTokenAmount(Math.max(0, r.used - r.share)))}</p>
              </li>
            );
          })}
        </ul>
        <div className="ds-token-budget__alert">
          <div className="ds-token-budget__alert-row">
            <span>{t.alert}</span>
            <strong>{`${alert}%`}</strong>
            <span role="status">{t.past(past.past, past.over, byTeam ? 'teams' : 'agents')}</span>
          </div>
          <Slider<number> variant="block" aria-label={t.alert} min={alertMin} max={alertMax} step={5} marks={marks} value={alert} onValueChange={setAlert} getAriaValueText={(v) => `${v}%`} />
        </div>
      </div>
      <div className="ds-token-budget__footer">
        <span className="ds-token-budget__note">{resets !== undefined ? t.resets(resets) : ''}</span>
        {onEditShares && (
          <Button variant={past.over > 0 ? 'outline' : 'ghost'} size="sm" onClick={onEditShares}>
            {t.edit}
          </Button>
        )}
      </div>
    </section>
  );
}
