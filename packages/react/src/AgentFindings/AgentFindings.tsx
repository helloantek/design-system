import { agentDone, findingProgressStep, findingsOrder, findingTotals } from '@helloantek/ds-core';
import {
  RiArrowRightLine,
  RiCheckLine,
  RiProgress1Line,
  RiProgress2Line,
  RiProgress3Line,
  RiProgress4Line,
  RiProgress5Line,
  RiProgress6Line,
  RiProgress7Line,
  RiShieldCheckLine,
} from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-agent-findings*); this component only renders the markup.

/** An agent of the swarm. */
export interface FindingAgent {
  id: string;
  name: string;
  /** Its 16 px logo, in `currentColor`. */
  icon?: ReactNode;
  /** What it checks now ("Checking access control on mint"), or how long it took ("Done in 6m 10s"). */
  task: string;
  /** Checks done and in all ("11/24"); it is done when all ran. */
  checked: number;
  checks: number;
  /** Critical issues and warnings it found so far. */
  critical?: number;
  warnings?: number;
}

export type FindingSeverity = 'critical' | 'warning' | 'note';

/** Something an agent found. */
export interface Finding {
  id: string;
  severity: FindingSeverity;
  title: string;
  /** The agent's id. */
  agent: string;
  /** Where: "Token.sol:204". */
  place: string;
  /** When, already formatted: "now", "5s". */
  time: string;
  /** The detail it opens to. */
  text?: string;
}

export interface AgentFindingsLabels {
  title: string;
  checks: (checked: number, checks: number) => string;
  critical: (n: number) => string;
  warnings: (n: number) => string;
  clean: string;
  agents: string;
  /** After an agent's "11/24". */
  checksSuffix: string;
  criticalSuffix: string;
  warningsSuffix: (n: number) => string;
  latest: string;
  all: string;
  severity: Record<FindingSeverity, string>;
  open: string;
  dismiss: string;
  /** The feed is empty while the agents check. */
  none: string;
  /** The feed is empty and all checks ran. */
  passed: (checks: number) => string;
}

const LABELS: AgentFindingsLabels = {
  title: 'Verification',
  checks: (checked, checks) => `${checked} of ${checks} checks`,
  critical: (n) => `${n} critical`,
  warnings: (n) => (n === 1 ? '1 warning' : `${n} warnings`),
  clean: 'No findings',
  agents: 'Agents',
  checksSuffix: ' checks',
  criticalSuffix: ' critical',
  warningsSuffix: (n) => (n === 1 ? ' warning' : ' warnings'),
  latest: 'Latest findings',
  all: 'All findings',
  severity: { critical: 'Critical', warning: 'Warning', note: 'Note' },
  open: 'Open in editor',
  dismiss: 'Dismiss',
  none: 'No findings yet.',
  passed: (checks) => `No findings. All ${checks} checks passed.`,
};

const BADGE = { critical: 'red', warning: 'amber', note: 'blue' } as const;
const PROGRESS = [RiProgress1Line, RiProgress2Line, RiProgress3Line, RiProgress4Line, RiProgress5Line, RiProgress6Line, RiProgress7Line];

export interface AgentFindingsProps {
  /** The agents checking, one row each. */
  agents: FindingAgent[];
  /** What they found, newest first. Once every agent is done the list shows most severe first. */
  findings?: Finding[];
  /** The finding opened to its detail (an id), or null. Controlled. */
  openFinding?: string | null;
  defaultOpenFinding?: string | null;
  onOpenFindingChange?: (id: string | null) => void;
  /** Open in editor, with the finding's id. */
  onOpen?: (id: string) => void;
  /** Dismiss, with the finding's id; the app removes it from `findings`. */
  onDismiss?: (id: string) => void;
  labels?: Partial<AgentFindingsLabels>;
  className?: string;
}

/**
 * A swarm of agents checking something at once. One calm row per agent with what it checks, its progress and how many
 * critical issues and warnings it found; below, the findings arrive in a short feed, newest on top, each with its
 * severity, the agent, the place and when. A finding opens to its detail with Open in editor and Dismiss.
 */
export function AgentFindings({
  agents,
  findings = [],
  openFinding: openProp,
  defaultOpenFinding = null,
  onOpenFindingChange,
  onOpen,
  onDismiss,
  labels,
  className,
}: AgentFindingsProps) {
  const t = { ...LABELS, ...labels, severity: { ...LABELS.severity, ...labels?.severity } };
  const id = useId();
  const [own, setOwn] = useState(defaultOpenFinding);
  const open = openProp === undefined ? own : openProp;
  const setOpen = (next: string | null) => {
    if (openProp === undefined) setOwn(next);
    onOpenFindingChange?.(next);
  };

  const totals = findingTotals(agents);
  const feed = findingsOrder(findings, totals.done);
  const feedTitle = totals.done && feed.length > 0 ? t.all : t.latest;
  const nameOf = (agent: string) => agents.find((a) => a.id === agent)?.name ?? agent;

  return (
    <section className={['ds-agent-findings', className].filter(Boolean).join(' ')} aria-label={t.title}>
      <div className="ds-agent-findings__header">
        <RiShieldCheckLine aria-hidden />
        <span className="ds-agent-findings__title">{t.title}</span>
        <span className="ds-agent-findings__checks">{t.checks(totals.checked, totals.checks)}</span>
        <span className="ds-agent-findings__totals">
          {totals.critical + totals.warnings === 0 ? (
            <span className="ds-agent-findings__clean">{t.clean}</span>
          ) : (
            <>
              <span className="ds-agent-findings__critical">{t.critical(totals.critical)}</span>
              <span className="ds-agent-findings__warnings">{t.warnings(totals.warnings)}</span>
            </>
          )}
        </span>
      </div>
      <ul className="ds-agent-findings__agents" aria-label={t.agents}>
        {agents.map((agent) => {
          const done = agentDone(agent);
          const Progress = PROGRESS[findingProgressStep(agent) - 1];
          const critical = agent.critical ?? 0;
          const warnings = agent.warnings ?? 0;
          return (
            <li key={agent.id} className={`ds-agent-findings__agent${done ? ' ds-agent-findings__agent--done' : ''}`} data-agent={agent.id}>
              <span className="ds-agent-findings__tile" aria-hidden="true">
                {agent.icon}
              </span>
              <span className="ds-agent-findings__name">
                <span className="ds-agent-findings__agent-name">{agent.name}</span>
                <span className="ds-agent-findings__task">{agent.task}</span>
              </span>
              {done ? (
                <span className="ds-agent-findings__status" aria-hidden="true">
                  <RiCheckLine />
                </span>
              ) : (
                <span className="ds-agent-findings__progress" aria-hidden="true">
                  <Progress />
                </span>
              )}
              <span className="ds-agent-findings__count">
                {agent.checked}/{agent.checks}
                <span className="ds-agent-findings__sr">{t.checksSuffix}</span>
              </span>
              <span className={`ds-agent-findings__tally ds-agent-findings__tally--critical${critical ? '' : ' ds-agent-findings__tally--zero'}`}>
                <span className="ds-agent-findings__dot" aria-hidden="true" />
                {critical}
                <span className="ds-agent-findings__sr">{t.criticalSuffix}</span>
              </span>
              <span className={`ds-agent-findings__tally ds-agent-findings__tally--warning${warnings ? '' : ' ds-agent-findings__tally--zero'}`}>
                <span className="ds-agent-findings__dot" aria-hidden="true" />
                {warnings}
                <span className="ds-agent-findings__sr">{t.warningsSuffix(warnings)}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="ds-agent-findings__findings">
        <p className="ds-agent-findings__findings-title" aria-hidden={feed.length > 0 ? 'true' : undefined}>
          {feedTitle}
        </p>
        {feed.length > 0 ? (
          <ol className="ds-agent-findings__feed" aria-label={feedTitle}>
            {feed.map((finding) => {
              const isOpen = finding.id === open && finding.text !== undefined;
              const detailId = `${id}-detail-${finding.id}`;
              return (
                <li key={finding.id} className={`ds-agent-findings__finding${isOpen ? ' ds-agent-findings__finding--open' : ''}`} data-finding={finding.id}>
                  <button
                    type="button"
                    className="ds-agent-findings__toggle"
                    aria-expanded={finding.text !== undefined ? isOpen : undefined}
                    aria-controls={isOpen ? detailId : undefined}
                    onClick={() => setOpen(isOpen ? null : finding.id)}
                  >
                    <span className="ds-agent-findings__top">
                      <Badge variant="tint" color={BADGE[finding.severity]}>
                        {t.severity[finding.severity]}
                      </Badge>
                      <span className="ds-agent-findings__finding-title">{finding.title}</span>
                      <span className="ds-agent-findings__time">{finding.time}</span>
                    </span>
                    <span className="ds-agent-findings__where">
                      <span>{nameOf(finding.agent)}</span>
                      <span aria-hidden="true">·</span>
                      <code className="ds-agent-findings__place">{finding.place}</code>
                    </span>
                  </button>
                  {isOpen && (
                    <div className="ds-agent-findings__detail" id={detailId}>
                      <p className="ds-agent-findings__text">{finding.text}</p>
                      <div className="ds-agent-findings__actions">
                        <Button variant="outline" size="sm" trailingIcon={<RiArrowRightLine />} onClick={() => onOpen?.(finding.id)}>
                          {t.open}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => onDismiss?.(finding.id)}>
                          {t.dismiss}
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="ds-agent-findings__empty">
            {totals.done && (
              <span className="ds-agent-findings__status" aria-hidden="true">
                <RiCheckLine />
              </span>
            )}
            {totals.done ? t.passed(totals.checks) : t.none}
          </p>
        )}
      </div>
    </section>
  );
}
