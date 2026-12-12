import { causeHypotheses, causeLayout, causeState, causeTotals, type CauseStatus } from '@helloantek/ds-core';
import { RiArrowRightSLine, RiCheckLine, RiCloseLine, RiErrorWarningLine, RiFileTextLine, RiLockLine, RiNodeTree } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-root-cause-tree*); this component only renders the markup.

export type { CauseStatus };

/** A fact the agent checked: done, being checked, not the cause (skip), or what it needs from a person. */
export interface CauseFact {
  text: string;
  status: 'done' | 'checking' | 'skip' | 'need';
}

/** The failure on top, or a hypothesis that could explain it. */
export interface CauseNode {
  id: string;
  title: string;
  /** Its icon, in `currentColor`. */
  icon?: ReactNode;
  /** The files it points at: the first is shown, the others counted. */
  files?: string[];
  status: CauseStatus;
  /** The failure's status line: "Failed · 4 of 12". */
  note?: string;
  /** When it was ruled out, or how long the investigation took: "2:57". */
  time?: string;
  /** How its children explain it: any of them (or), or all together (and). */
  gate?: 'or' | 'and';
  children?: CauseNode[];
  /** What the agent found, shown when the node is open. */
  evidence?: CauseFact[];
  /** What to do next, shown when the node is open: the first is the main action. */
  actions?: string[];
}

/** What the agent needs once every hypothesis is ruled out. */
export interface CauseNeeds {
  title: string;
  evidence: CauseFact[];
  actions?: string[];
}

export interface RootCauseTreeLabels {
  title: string;
  investigating: string;
  found: string;
  stuck: string;
  totals: (hypotheses: number, ruledOut: number) => string;
  checking: string;
  confirmed: string;
  cause: string;
  ruledOut: string;
  ruledOutAt: (time: string) => string;
  untested: string;
  failed: string;
  gate: (gate: 'or' | 'and') => string;
}

const LABELS: RootCauseTreeLabels = {
  title: 'Root cause',
  investigating: 'Investigating',
  found: 'Found',
  stuck: 'Needs you',
  totals: (hypotheses, ruledOut) => `${hypotheses} hypotheses · ${ruledOut} ruled out`,
  checking: 'Checking',
  confirmed: 'Confirmed',
  cause: 'Root cause',
  ruledOut: 'Ruled out',
  ruledOutAt: (time) => `Ruled out at ${time}`,
  untested: 'Not checked yet',
  failed: 'Failed',
  gate: (gate) => gate.toUpperCase(),
};

export interface RootCauseTreeProps {
  /** The failure on top, with the hypotheses under it. */
  failure: CauseNode;
  /** The node open below the tree (its id); null shows the cause, the first one being checked, or what the agent needs. */
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (id: string | null) => void;
  /** What the agent needs once every hypothesis is ruled out. */
  needs?: CauseNeeds;
  /** An action of the open panel: the node's id (null for the needs panel) and the action's label. */
  onAction?: (node: string | null, action: string) => void;
  labels?: Partial<RootCauseTreeLabels>;
  className?: string;
}

const walk = (node: CauseNode): CauseNode[] => [node, ...(node.children ?? []).flatMap(walk)];

/**
 * Figma pattern "Root Cause Tree": an agent working out why something failed. The failure sits on top; the
 * hypotheses that could explain it hang under AND / OR gates, each with the files it points at and where its check
 * stands. The way down to the hypotheses still in play is lit, blue while checking and red once the cause is found;
 * ruled-out ones fade. Click a node to open its evidence below the tree, with what to do next; when every hypothesis
 * is ruled out, the agent says what it needs.
 */
export function RootCauseTree({ failure, open: openProp, defaultOpen = null, onOpenChange, needs, onAction, labels, className }: RootCauseTreeProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [openState, setOpenState] = useState<string | null>(defaultOpen);
  const selected = openProp !== undefined ? openProp : openState;
  const setOpen = (next: string | null) => {
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  const state = causeState(failure);
  const totals = causeTotals(failure);
  const layout = causeLayout(failure);
  const nodes = walk(failure);
  const hypotheses = causeHypotheses(failure);
  const fallback = state === 'found' ? hypotheses.find((n) => n.status === 'cause') : state === 'investigating' ? hypotheses.find((n) => n.status === 'checking') : undefined;
  const focus = nodes.find((n) => n.id === selected) ?? fallback;

  const statusText = (node: CauseNode) =>
    node.status === 'failed'
      ? (node.note ?? t.failed)
      : node.status === 'checking'
        ? t.checking
        : node.status === 'confirmed'
          ? t.confirmed
          : node.status === 'cause'
            ? t.cause
            : node.status === 'ruled-out'
              ? t.ruledOut
              : t.untested;
  const statusIcon = (node: CauseNode) =>
    node.status === 'checking' ? (
      <Spinner size="sm" decorative />
    ) : node.status === 'ruled-out' ? (
      <RiCloseLine aria-hidden />
    ) : node.status === 'untested' ? null : (
      <RiErrorWarningLine aria-hidden />
    );

  const fact = (item: CauseFact, index: number) => (
    <li key={index} className="ds-root-cause-tree__fact">
      {item.status === 'checking' ? (
        <Spinner size="sm" decorative />
      ) : (
        <span className={`ds-root-cause-tree__mark ds-root-cause-tree__mark--${item.status}`} aria-hidden="true">
          {item.status === 'done' ? <RiCheckLine aria-hidden /> : item.status === 'skip' ? <RiArrowRightSLine aria-hidden /> : null}
        </span>
      )}
      <span>{item.text}</span>
    </li>
  );
  const actions = (list: string[] | undefined, node: string | null) =>
    list?.length ? (
      <div className="ds-root-cause-tree__actions">
        {list.map((action, index) => (
          <Button key={action} variant={index === 0 ? 'default' : 'outline'} size="sm" onClick={() => onAction?.(node, action)}>
            {action}
          </Button>
        ))}
      </div>
    ) : null;

  return (
    <section className={['ds-root-cause-tree', `ds-root-cause-tree--${state}`, className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title ${id}-failure`}>
      <header className="ds-root-cause-tree__header">
        <RiNodeTree aria-hidden />
        <h3 className="ds-root-cause-tree__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <Badge variant="tint" color={state === 'found' ? 'red' : state === 'stuck' ? 'amber' : 'blue'} className="ds-root-cause-tree__state">
          {state === 'found' ? t.found : state === 'stuck' ? t.stuck : t.investigating}
        </Badge>
        <span className="ds-root-cause-tree__totals">{t.totals(totals.hypotheses, totals.ruledOut)}</span>
      </header>
      <div className="ds-root-cause-tree__body">
        <div className="ds-root-cause-tree__tree">
          <div className="ds-root-cause-tree__board" style={{ height: layout.height }}>
            <svg className="ds-root-cause-tree__links" aria-hidden="true">
              <path className="ds-root-cause-tree__link" d={layout.links} />
              {layout.lit.map((link) => (
                <path key={link.id} className="ds-root-cause-tree__lit" d={link.d} />
              ))}
            </svg>
            {nodes.map((node) => {
              const place = layout.places[node.id];
              const [first, ...rest] = node.files ?? [];
              return (
                <button
                  key={node.id}
                  type="button"
                  className={['ds-root-cause-tree__node', `ds-root-cause-tree__node--${node.status}`, selected === node.id && 'ds-root-cause-tree__node--open'].filter(Boolean).join(' ')}
                  style={{ left: place.x, top: place.y, width: place.w }}
                  aria-pressed={selected === node.id}
                  data-node={node.id}
                  onClick={() => setOpen(selected === node.id ? null : node.id)}
                >
                  <span className="ds-root-cause-tree__node-title">
                    <span className="ds-root-cause-tree__icon" aria-hidden="true">
                      {node.icon}
                    </span>
                    <span className="ds-root-cause-tree__name" id={node === failure ? `${id}-failure` : undefined}>
                      {node.title}
                    </span>
                  </span>
                  <span className="ds-root-cause-tree__files">
                    {first && (
                      <Badge icon={<RiFileTextLine />} className="ds-root-cause-tree__file">
                        {first}
                      </Badge>
                    )}
                    {rest.length > 0 && (
<span className="ds-root-cause-tree__more">+{rest.length}</span>
                    )}
                  </span>
                  <span className="ds-root-cause-tree__status">
                    {statusIcon(node)}
                    <span>{statusText(node)}</span>
                    {node.time && (node.status === 'ruled-out' || node.status === 'failed') && <span className="ds-root-cause-tree__time">{node.time}</span>}
                  </span>
                </button>
              );
            })}
            {layout.gates.map((gate) => {
              const node = nodes.find((n) => n.id === gate.id)!;
              return (
                <Badge key={gate.id} border className="ds-root-cause-tree__gate" style={{ left: gate.x, top: gate.y - 12 }}>
                  {t.gate(node.gate ?? 'or')}
                </Badge>
              );
            })}
          </div>
        </div>
        {focus ? (
          <div className={['ds-root-cause-tree__focus', (focus.status === 'cause' || focus.status === 'confirmed') && 'ds-root-cause-tree__focus--cause'].filter(Boolean).join(' ')} data-node={focus.id}>
            <div className="ds-root-cause-tree__focus-head">
              <span className="ds-root-cause-tree__icon" aria-hidden="true">
                {focus.icon}
              </span>
              <h4 className="ds-root-cause-tree__focus-title">{focus.title}</h4>
              <span className={`ds-root-cause-tree__focus-status ds-root-cause-tree__focus-status--${focus.status}`} role="status">
                {focus.status === 'ruled-out' && focus.time ? t.ruledOutAt(focus.time) : statusText(focus)}
              </span>
            </div>
            {focus.evidence?.length ? <ul className="ds-root-cause-tree__evidence">{focus.evidence.map(fact)}</ul> : null}
            {actions(focus.actions, focus.id)}
          </div>
        ) : (
          state === 'stuck' &&
          needs && (
            <div className="ds-root-cause-tree__focus ds-root-cause-tree__focus--stuck">
              <div className="ds-root-cause-tree__focus-head">
                <span className="ds-root-cause-tree__icon" aria-hidden="true">
                  <RiLockLine aria-hidden />
                </span>
                <h4 className="ds-root-cause-tree__focus-title">{needs.title}</h4>
                <span className="ds-root-cause-tree__focus-status ds-root-cause-tree__focus-status--stuck" role="status">
                  {t.stuck}
                </span>
              </div>
              <ul className="ds-root-cause-tree__evidence">{needs.evidence.map(fact)}</ul>
              {actions(needs.actions, null)}
            </div>
          )
        )}
      </div>
    </section>
  );
}
