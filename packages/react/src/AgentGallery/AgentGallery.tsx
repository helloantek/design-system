import { RiCheckLine, RiCloseLine, RiLayoutGridLine, RiRobot2Line } from '@remixicon/react';
import { formatTokenAmount, galleryShows, runStepStates } from '@helloantek/ds-core';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-agent-gallery*); this component renders the markup, filters the cards,
// opens the sheet and plays its sample run. Adding an agent is yours.

/** An app an agent touches, and what it may do there: "Gmail", "read, draft". */
export interface GalleryApp {
  id: string;
  name: string;
  /** A 16 px icon in `currentColor`. */
  icon?: ReactNode;
  access?: string;
}

/** A run that shows what the agent does with one input. */
export interface GallerySample {
  /** "“My order #4471 hasn’t arrived.”" */
  input: string;
  /** What it does, step by step: "Read the ticket". */
  steps: string[];
  /** What it gives back at the end. */
  output?: string;
}

export interface GalleryAgent {
  id: string;
  name: string;
  /** A category's id. */
  category: string;
  /** What it does, in a line or two. */
  description: string;
  /** 16 px, on its tile; a robot by default. */
  icon?: ReactNode;
  /** How often it has run, in all workspaces. */
  runs: number;
  apps: GalleryApp[];
  /** What it does, in order, for the sheet. */
  steps?: string[];
  sample?: GallerySample;
}

export interface GalleryCategory {
  id: string;
  label: string;
}

export interface AgentGalleryLabels {
  title: string;
  subtitle: string;
  count: (total: number, added: number) => string;
  all: string;
  categories: string;
  runs: (runs: string) => string;
  added: string;
  whatItDoes: string;
  toolsItUses: string;
  sampleRun: string;
  close: string;
  add: string;
  /** Read out when an agent is added. */
  announceAdded: (name: string) => string;
}

const LABELS: AgentGalleryLabels = {
  title: 'Agents',
  subtitle: 'Ready-made, add one to your workspace',
  count: (total, added) => `${total} ${total === 1 ? 'agent' : 'agents'}${added ? ` · ${added} added` : ''}`,
  all: 'All',
  categories: 'Category',
  runs: (runs) => `${runs} runs`,
  added: 'Added',
  whatItDoes: 'What it does',
  toolsItUses: 'Tools it uses',
  sampleRun: 'Sample run',
  close: 'Close',
  add: 'Add to workspace',
  announceAdded: (name) => `${name} added to your workspace`,
};

/** How long each step of the sample run takes, in ms. */
const STEP_MS = 900;

export interface AgentGalleryProps {
  agents: GalleryAgent[];
  categories?: GalleryCategory[];
  /** The category shown, or `all`. */
  category?: string;
  defaultCategory?: string;
  onCategoryChange?: (category: string) => void;
  /** The agents already in the workspace (ids). */
  added?: string[];
  /** Add to workspace, with the agent's id. */
  onAdd?: (id: string) => void;
  /** The agent whose sheet is open, or null. */
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (open: string | null) => void;
  /** How far the sample run has got (steps done); it plays by itself when left out. */
  sampleProgress?: number;
  labels?: Partial<AgentGalleryLabels>;
  className?: string;
}

/**
 * Figma pattern "Agent Gallery": ready-made agents to add to a workspace. Categories on top, a card per agent with what
 * it does, the apps it touches and how often it has run. A card opens a sheet with its steps, its tools and what each
 * may do, and a sample run that plays; Add to workspace, then Added on the sheet and on the card.
 */
export function AgentGallery({ agents, categories = [], category: categoryProp, defaultCategory = 'all', onCategoryChange, added = [], onAdd, open: openProp, defaultOpen = null, onOpenChange, sampleProgress, labels, className }: AgentGalleryProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [category, setCategory] = useControlled(categoryProp, defaultCategory, onCategoryChange);
  const [open, setOpen] = useControlled<string | null>(openProp, defaultOpen, onOpenChange);
  const agent = agents.find((a) => a.id === open);
  const shown = agents.filter((a) => galleryShows(a, category));
  const rootRef = useRef<HTMLElement>(null);
  const opener = useRef<string | null>(null);
  const [announce, setAnnounce] = useState('');

  // The sample run plays from the start each time a sheet opens.
  const [played, setPlayed] = useState(0);
  const total = agent?.sample?.steps.length ?? 0;
  const progress = sampleProgress ?? played;
  useEffect(() => setPlayed(0), [open]);
  useEffect(() => {
    if (sampleProgress !== undefined || !agent || played > total) return;
    const timer = setTimeout(() => setPlayed((n) => n + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [sampleProgress, agent, played, total]);

  // Opening moves focus into the sheet; closing gives it back to the card that opened it.
  useEffect(() => {
    const root = rootRef.current;
    if (open) root?.querySelector<HTMLElement>('.ds-agent-gallery__sheet .ds-agent-gallery__close')?.focus();
    else if (opener.current) {
      root?.querySelector<HTMLElement>(`[data-agent="${CSS.escape(opener.current)}"]`)?.focus();
      opener.current = null;
    }
  }, [open]);

  const categoryName = (cat: string) => categories.find((c) => c.id === cat)?.label ?? cat;
  const runs = (a: GalleryAgent) => t.runs(formatTokenAmount(a.runs));
  const add = (a: GalleryAgent) => {
    onAdd?.(a.id);
    setAnnounce(t.announceAdded(a.name));
    // Add turns into Added, which takes no focus: Close keeps it.
    rootRef.current?.querySelector<HTMLElement>('.ds-agent-gallery__sheet-footer .ds-button')?.focus();
  };
  const isAdded = agent ? added.includes(agent.id) : false;
  const states = runStepStates(total, progress);

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-agent-gallery', agent && 'ds-agent-gallery--open', className].filter(Boolean).join(' ')}>
      <div className="ds-agent-gallery__main" inert={agent ? true : undefined}>
        <div className="ds-agent-gallery__header">
          <RiLayoutGridLine aria-hidden />
          <h3 id={`${id}-title`} className="ds-agent-gallery__title">
            {t.title}
          </h3>
          <span className="ds-agent-gallery__subtitle">{t.subtitle}</span>
          <span className="ds-agent-gallery__count">{t.count(agents.length, agents.filter((a) => added.includes(a.id)).length)}</span>
        </div>
        <div className="ds-agent-gallery__body">
          {categories.length > 0 && (
            <ToggleGroup type="single" size="sm" aria-label={t.categories} value={category} onValueChange={(v) => v && setCategory(v)} className="ds-agent-gallery__categories">
              <ToggleGroupItem value="all">{t.all}</ToggleGroupItem>
              {categories.map((c) => (
                <ToggleGroupItem key={c.id} value={c.id}>
                  {c.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
          <ul className="ds-agent-gallery__grid">
            {shown.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  className="ds-agent-gallery__card"
                  data-agent={a.id}
                  aria-haspopup="dialog"
                  aria-expanded={open === a.id}
                  onClick={() => {
                    opener.current = a.id;
                    setOpen(a.id);
                  }}
                >
                  <span className="ds-agent-gallery__top">
                    <span className="ds-agent-gallery__tile" aria-hidden>
                      {a.icon ?? <RiRobot2Line />}
                    </span>
                    <span className="ds-agent-gallery__name">
                      <span className="ds-agent-gallery__agent">{a.name}</span>
                      <span className="ds-agent-gallery__category">{categoryName(a.category)}</span>
                    </span>
                    {added.includes(a.id) && (
                      <Badge variant="tint" color="green" icon={<RiCheckLine />}>
                        {t.added}
                      </Badge>
                    )}
                  </span>
                  <span className="ds-agent-gallery__description">{a.description}</span>
                  <span className="ds-agent-gallery__apps">
                    {a.apps.map((app) => (
                      <span key={app.id} className="ds-agent-gallery__app" title={app.name}>
                        {app.icon}
                        <span className="ds-agent-gallery__hidden">{app.name}</span>
                      </span>
                    ))}
                    <span className="ds-agent-gallery__runs">{runs(a)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {agent && (
        <>
          <div className="ds-agent-gallery__scrim" aria-hidden onClick={() => setOpen(null)} />
          <div
            role="dialog"
            aria-labelledby={`${id}-sheet`}
            className="ds-agent-gallery__sheet"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                setOpen(null);
              }
            }}
          >
            <div className="ds-agent-gallery__sheet-header">
              <span className="ds-agent-gallery__tile" aria-hidden>
                {agent.icon ?? <RiRobot2Line />}
              </span>
              <span className="ds-agent-gallery__name">
                <h4 id={`${id}-sheet`} className="ds-agent-gallery__agent">
                  {agent.name}
                </h4>
                <span className="ds-agent-gallery__category">
                  {categoryName(agent.category)} · {runs(agent)}
                </span>
              </span>
              <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.close} className="ds-agent-gallery__close" onClick={() => setOpen(null)} />
            </div>
            <div className="ds-agent-gallery__sheet-body">
              {agent.steps && agent.steps.length > 0 && (
                <div className="ds-agent-gallery__section">
                  <h5 className="ds-agent-gallery__label">{t.whatItDoes}</h5>
                  <ol className="ds-agent-gallery__steps">
                    {agent.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}
              <div className="ds-agent-gallery__section">
                <h5 className="ds-agent-gallery__label">{t.toolsItUses}</h5>
                <ul className="ds-agent-gallery__tools">
                  {agent.apps.map((app) => (
                    <li key={app.id}>
                      <span className="ds-agent-gallery__tool-icon" aria-hidden>
                        {app.icon}
                      </span>
                      <span className="ds-agent-gallery__tool">{app.name}</span>
                      {app.access !== undefined && <span className="ds-agent-gallery__access">{app.access}</span>}
                    </li>
                  ))}
                </ul>
              </div>
              {agent.sample && (
                <div className="ds-agent-gallery__section">
                  <h5 className="ds-agent-gallery__label">{t.sampleRun}</h5>
                  <div className="ds-agent-gallery__run">
                    <p className="ds-agent-gallery__input">{agent.sample.input}</p>
                    <ul className="ds-agent-gallery__run-steps">
                      {agent.sample.steps.map((step, i) =>
                        states[i] === 'waiting' ? null : (
                          <li key={step} className={`ds-agent-gallery__run-step ds-agent-gallery__run-step--${states[i]}`}>
                            {states[i] === 'done' ? (
                              <span className="ds-agent-gallery__done" aria-hidden>
                                <RiCheckLine />
                              </span>
                            ) : (
                              <Spinner size="sm" decorative />
                            )}
                            {step}
                          </li>
                        ),
                      )}
                    </ul>
                    {progress >= total && agent.sample.output !== undefined && <p className="ds-agent-gallery__output">{agent.sample.output}</p>}
                  </div>
                </div>
              )}
            </div>
            <div className="ds-agent-gallery__sheet-footer">
              <Button variant="ghost" size="sm" onClick={() => setOpen(null)}>
                {t.close}
              </Button>
              {isAdded ? (
                <Button variant="outline" size="sm" disabled leadingIcon={<RiCheckLine />}>
                  {t.added}
                </Button>
              ) : (
                <Button size="sm" onClick={() => add(agent)}>
                  {t.add}
                </Button>
              )}
            </div>
          </div>
        </>
      )}
      <span role="status" className="ds-agent-gallery__hidden">
        {announce}
      </span>
    </section>
  );
}
