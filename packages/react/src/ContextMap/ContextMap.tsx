import { contextLayout, contextLevel, formatCount } from '@helloantek/ds-core';
import { RiBookOpenLine, RiChat3Line, RiCheckLine, RiErrorWarningLine, RiFileTextLine, RiLayoutColumnLine, RiTerminalBoxLine, RiToolsLine } from '@remixicon/react';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Select, type SelectOption } from '../Select';

// Styles live in @helloantek/ds-css (classes ds-context-map*); this component only renders the markup.

/** What a part of the window is: instructions (system prompt, memory), tool definitions, a file, the chat, a tool result. */
export type ContextPartKind = 'instructions' | 'tools' | 'file' | 'chat' | 'result';

/** A part of the context window, sized by its tokens. */
export interface ContextPart {
  id: string;
  name: string;
  kind: ContextPartKind;
  tokens: number;
  /** Said after the tokens: "read 3×", "14 turns". */
  note?: string;
  /** The column it sits in; by default its kind. Columns come in the order their first part comes. */
  group?: string;
  /** More lines for its tooltip: "Read: 3 times, last at 14:02". */
  details?: { label: string; value: ReactNode }[];
}

export interface ContextMapAgent {
  id: string;
  name: string;
  /** Its logo, in `currentColor`. */
  icon?: ReactNode;
}

export interface ContextMapLabels {
  title: string;
  agent: string;
  map: string;
  free: string;
  tokens: string;
  /** The tooltip's tokens: "23.8k · 12% of the window". */
  share: (tokens: string, percent: number) => string;
  kinds: Record<ContextPartKind, string>;
  /** Under the map while there is room: "Compacts at 95%". */
  compactsAt: (percent: number) => string;
  full: string;
  compactNow: string;
  showBefore: string;
}

const LABELS: ContextMapLabels = {
  title: 'Context',
  agent: 'Agent',
  map: 'Context window',
  free: 'Free',
  tokens: 'Tokens',
  share: (tokens, percent) => `${tokens} · ${percent}% of the window`,
  kinds: { instructions: 'Instructions', tools: 'Tool definitions', file: 'Files', chat: 'Chat', result: 'Tool results' },
  compactsAt: (percent) => `Compacts at ${percent}%`,
  full: 'The window is almost full. The agent compacts old turns into a summary at its next step.',
  compactNow: 'Compact now',
  showBefore: 'Show before',
};

const KINDS: ContextPartKind[] = ['instructions', 'tools', 'file', 'chat', 'result'];
const KIND_ICONS: Record<ContextPartKind, ReactNode> = {
  instructions: <RiBookOpenLine aria-hidden />,
  tools: <RiToolsLine aria-hidden />,
  file: <RiFileTextLine aria-hidden />,
  chat: <RiChat3Line aria-hidden />,
  result: <RiTerminalBoxLine aria-hidden />,
};

/** Tokens, with a whole thousand written without its .0 ("18k"). */
const tokens = (value: number) => formatCount(value).replace(/\.0(?=[kM])/, '');

/** Room the map gives a tile before it drops to the small padding, and before the tokens line shows. */
const isSmall = (w: number, h: number) => w < 52 || h < 40;
const showsValue = (w: number, h: number) => h >= (isSmall(w, h) ? 49 : 47);

export interface ContextMapProps {
  /** The agents the switch offers; the map shows `agent`'s window. */
  agents?: ContextMapAgent[];
  agent?: string;
  defaultAgent?: string;
  onAgentChange?: (agent: string) => void;
  parts: ContextPart[];
  /** Tokens the window holds. */
  window: number;
  /** Share of the window at which the agent compacts (0–1). */
  compactAt?: number;
  /** After a compaction: what happened ("Compacted at 14:20: …"). Shows a green note with Show before. */
  compacted?: ReactNode;
  onCompact?: () => void;
  onShowBefore?: () => void;
  /** The part whose tooltip shows. Controlled. */
  hovered?: string | null;
  defaultHovered?: string | null;
  onHoveredChange?: (part: string | null) => void;
  labels?: Partial<ContextMapLabels>;
  className?: string;
}

/**
 * Figma pattern "Context Map": what fills an agent's context window, as a map of tiles sized by tokens: instructions
 * (system prompt, tools, memory), every file it read, the chat and the tool results, with the free space dashed. The
 * header shows how full the window is; near the limit it warns, and a compaction squeezes old turns into one summary
 * tile. Hovering or focusing a tile tells what it is and when it came in.
 */
export function ContextMap({
  agents = [],
  agent: agentProp,
  defaultAgent,
  onAgentChange,
  parts,
  window,
  compactAt = 0.95,
  compacted,
  onCompact,
  onShowBefore,
  hovered: hoveredProp,
  defaultHovered = null,
  onHoveredChange,
  labels,
  className,
}: ContextMapProps) {
  const t = { ...LABELS, ...labels, kinds: { ...LABELS.kinds, ...labels?.kinds } };
  const id = useId();
  const [ownAgent, setOwnAgent] = useState(defaultAgent ?? agents[0]?.id ?? '');
  const agent = agentProp ?? ownAgent;
  const [ownHovered, setOwnHovered] = useState(defaultHovered);
  const hovered = hoveredProp === undefined ? ownHovered : hoveredProp;
  const setHovered = (next: string | null) => {
    if (hoveredProp === undefined) setOwnHovered(next);
    onHoveredChange?.(next);
  };

  const map = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState({ w: 608, h: 232 });
  useLayoutEffect(() => {
    const el = map.current;
    if (!el) return;
    const measure = () => setSize((now) => (now.w === el.clientWidth && now.h === el.clientHeight ? now : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const layout = contextLayout(
    parts.map((part) => ({ id: part.id, tokens: part.tokens, group: part.group ?? part.kind })),
    window,
    size.w,
    size.h,
  );
  const level = contextLevel(layout.used, window, compactAt);
  const percent = Math.round((layout.used / window) * 100);
  const options: SelectOption[] = agents.map((a) => ({ value: a.id, label: a.name, media: a.icon }));
  const tip = hovered ? parts.find((part) => part.id === hovered) : undefined;
  const tipRect = tip && layout.tiles[tip.id];
  const tipId = `${id}-tip`;
  const box = (r: { x: number; y: number; w: number; h: number }) => ({ left: r.x, top: r.y, width: r.w, height: r.h });

  return (
    <section className={['ds-context-map', `ds-context-map--${level}`, className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-context-map__header">
        <RiLayoutColumnLine aria-hidden />
        <h3 className="ds-context-map__title" id={`${id}-title`}>
          {t.title}
        </h3>
        {options.length > 0 && (
          <span className="ds-context-map__agent">
            <Select
              size="sm"
              options={options}
              value={agent}
              onValueChange={(next) => {
                if (agentProp === undefined) setOwnAgent(next);
                onAgentChange?.(next);
              }}
              aria-label={t.agent}
            />
          </span>
        )}
        <Badge variant="tint">{tokens(window)}</Badge>
        <span className="ds-context-map__used">
          <span className="ds-context-map__count">{tokens(layout.used)}</span>
          <span>/ {tokens(window)}</span>
        </span>
        <Badge variant="tint" color={level === 'full' ? 'red' : level === 'warn' ? 'amber' : 'green'}>
          {percent}%
        </Badge>
      </header>
      {compacted !== undefined ? (
        <div className="ds-context-map__banner ds-context-map__banner--compacted" role="status">
          <RiCheckLine aria-hidden />
          <p>{compacted}</p>
          <Button variant="ghost" size="sm" onClick={onShowBefore}>
            {t.showBefore}
          </Button>
        </div>
      ) : (
        level === 'full' && (
          <div className="ds-context-map__banner ds-context-map__banner--full" role="status">
            <RiErrorWarningLine aria-hidden />
            <p>{t.full}</p>
            <Button variant="outline" size="sm" onClick={onCompact}>
              {t.compactNow}
            </Button>
          </div>
        )
      )}
      <div className="ds-context-map__body">
        <div className="ds-context-map__area">
          <ul className="ds-context-map__map" ref={map} aria-label={t.map}>
            {parts.map((part) => {
              const r = layout.tiles[part.id];
              if (!r) return null;
              return (
                <li
                  key={part.id}
                  data-part={part.id}
                  className={`ds-context-map__tile ds-context-map__tile--${part.kind}${isSmall(r.w, r.h) ? ' ds-context-map__tile--small' : ''}${hovered === part.id ? ' ds-context-map__tile--hovered' : ''}`}
                  style={box(r)}
                >
                  <button
                    type="button"
                    className="ds-context-map__part"
                    aria-describedby={hovered === part.id ? tipId : undefined}
                    onPointerEnter={() => setHovered(part.id)}
                    onPointerLeave={() => hovered === part.id && setHovered(null)}
                    onFocus={() => setHovered(part.id)}
                    onBlur={() => hovered === part.id && setHovered(null)}
                    onKeyDown={(event) => event.key === 'Escape' && hovered === part.id && setHovered(null)}
                  >
                    <span className="ds-context-map__name">{part.name}</span>
                    {showsValue(r.w, r.h) && <span className="ds-context-map__value">{[tokens(part.tokens), part.note].filter(Boolean).join(' · ')}</span>}
                    <span className="ds-context-map__hidden">{t.kinds[part.kind]}</span>
                  </button>
                </li>
              );
            })}
            {layout.free && (
              <li className={`ds-context-map__tile ds-context-map__tile--free${isSmall(layout.free.w, layout.free.h) ? ' ds-context-map__tile--small' : ''}`} style={box(layout.free)}>
                <span className="ds-context-map__name">{t.free}</span>
                <span className="ds-context-map__value">{tokens(layout.total - layout.used)}</span>
              </li>
            )}
          </ul>
          {tip && tipRect && (
            <div
              className="ds-context-map__tooltip"
              id={tipId}
              role="tooltip"
              style={{ '--tip-x': `${tipRect.x + tipRect.w - 23}px`, '--tip-y': `${tipRect.y + 29}px` } as CSSProperties}
            >
              <span className={`ds-context-map__tip-head ds-context-map__tip-head--${tip.kind}`}>
                {KIND_ICONS[tip.kind]}
                <span className="ds-context-map__tip-name">{tip.name}</span>
              </span>
              <dl className="ds-context-map__tip-rows">
                <div>
                  <dt>{t.tokens}</dt>
                  <dd>{t.share(tokens(tip.tokens), Math.round((tip.tokens / window) * 100))}</dd>
                </div>
                {tip.details?.map((line) => (
                  <div key={line.label}>
                    <dt>{line.label}</dt>
                    <dd>{line.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
        <div className="ds-context-map__legend">
          {KINDS.map((kind) => (
            <span key={kind} className="ds-context-map__key">
              <span className={`ds-context-map__swatch ds-context-map__swatch--${kind}`} />
              {t.kinds[kind]}
            </span>
          ))}
          {compacted === undefined && level !== 'full' && <span className="ds-context-map__threshold">{t.compactsAt(Math.round(compactAt * 100))}</span>}
        </div>
      </div>
    </section>
  );
}
