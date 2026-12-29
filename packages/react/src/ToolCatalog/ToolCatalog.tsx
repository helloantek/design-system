import { RiArrowDownSLine, RiArrowRightSLine, RiCheckLine, RiErrorWarningLine, RiToolsLine } from '@remixicon/react';
import { sameToolSettings, toolChangesData, toolMatches, type ToolGrant, type ToolScope, type ToolSettings } from '@helloantek/ds-core';
import { useId, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { Switch } from '../Switch';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-tool-catalog*); this component renders the catalog, searches it and
// keeps the changes until Save. Saving them is yours.

export type { ToolGrant, ToolScope, ToolSettings };

/** A tool the agent may use. */
export interface CatalogTool {
  id: string;
  name: string;
  /** What it does: "Open and search shared files". */
  description?: string;
  /** `read` says Read only, `write` says Writes, `both` offers Read or Read and write. */
  scope: ToolScope;
  /** What switching it on risks, said under it while it is on: "Deleted files stay in the trash for 30 days". */
  risk?: string;
}

/** A group of tools that folds: "Files". */
export interface CatalogGroup {
  id: string;
  name: string;
  /** A 16 px icon in `currentColor`. */
  icon?: ReactNode;
  tools: CatalogTool[];
}

export interface ToolCatalogLabels {
  title: string;
  search: string;
  /** "4 of 9 on", in the header and on each group. */
  on: (on: number, total: number) => string;
  matches: (count: number) => string;
  noMatches: (query: string) => string;
  readOnly: string;
  writes: string;
  read: string;
  readWrite: string;
  /** "2 tools can change data". */
  changes: (count: number) => string;
  unsaved: (changes: string) => string;
  savedNow: (changes: string) => string;
  discard: string;
  save: string;
  saved: string;
}

const LABELS: ToolCatalogLabels = {
  title: 'Tools',
  search: 'Search tools',
  on: (on, total) => `${on} of ${total} on`,
  matches: (count) => `${count} ${count === 1 ? 'match' : 'matches'}`,
  noMatches: (query) => `No tools match “${query}”`,
  readOnly: 'Read only',
  writes: 'Writes',
  read: 'Read',
  readWrite: 'Read and write',
  changes: (count) => `${count} ${count === 1 ? 'tool' : 'tools'} can change data`,
  unsaved: (changes) => `Unsaved: ${changes}`,
  savedNow: (changes) => `Saved just now · ${changes}`,
  discard: 'Discard',
  save: 'Save',
  saved: 'Saved',
};

export interface ToolCatalogProps {
  /** Whose tools: "Support agent". */
  agent?: string;
  groups: CatalogGroup[];
  /** The settings as saved; Discard goes back to them. */
  saved: ToolSettings;
  /** The settings as they are now, saved or not. */
  value?: ToolSettings;
  defaultValue?: ToolSettings;
  onValueChange?: (value: ToolSettings) => void;
  /** The ids of the open groups. */
  openGroups?: string[];
  defaultOpenGroups?: string[];
  onOpenGroupsChange?: (open: string[]) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Save, with the settings to keep; pass them back as `saved`. */
  onSave?: (value: ToolSettings) => void;
  /** Starts as just saved: Saved, and "Saved just now" in the footer. */
  defaultJustSaved?: boolean;
  labels?: Partial<ToolCatalogLabels>;
  className?: string;
}

/**
 * Figma pattern "Tool Catalog": which tools an agent may use before it goes live. A search on top, the tools in groups
 * that fold (each counts what is on), a switch per tool, and Read or Read and write where a tool can do both. A tool
 * that writes says so, and what it risks; the footer counts the tools that can change data, and Save keeps the changes.
 */
export function ToolCatalog({ agent, groups, saved, value: valueProp, defaultValue, onValueChange, openGroups: openProp, defaultOpenGroups, onOpenGroupsChange, query: queryProp, defaultQuery = '', onQueryChange, onSave, defaultJustSaved = false, labels, className }: ToolCatalogProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue ?? saved, onValueChange);
  const [open, setOpen] = useControlled(openProp, defaultOpenGroups ?? groups.map((g) => g.id), onOpenGroupsChange);
  const [query, setQuery] = useControlled(queryProp, defaultQuery, onQueryChange);
  const [justSaved, setJustSaved] = useState(defaultJustSaved);
  const rootRef = useRef<HTMLElement>(null);
  // Save and Discard go away (Saved takes no focus): the search keeps it.
  const keepFocus = () => rootRef.current?.querySelector<HTMLElement>('.ds-tool-catalog__body input')?.focus();

  const tools = groups.flatMap((g) => g.tools);
  const isOn = (tool: CatalogTool) => value.on.includes(tool.id);
  const access = (tool: CatalogTool): ToolGrant => value.access[tool.id] ?? 'write';
  const change = (next: ToolSettings) => {
    setJustSaved(false);
    setValue(next);
  };
  const flip = (tool: CatalogTool, on: boolean) => change({ ...value, on: on ? [...value.on, tool.id] : value.on.filter((x) => x !== tool.id) });
  const dirty = !sameToolSettings(value, saved, tools);
  const changes = t.changes(tools.filter((tool) => toolChangesData(tool, value)).length);
  const searching = query.trim() !== '';
  const shown = groups.map((g) => ({ group: g, tools: searching ? g.tools.filter((tool) => toolMatches(tool, query)) : g.tools })).filter((s) => !searching || s.tools.length > 0);

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-tool-catalog', className].filter(Boolean).join(' ')}>
      <div className="ds-tool-catalog__header">
        <RiToolsLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-tool-catalog__title">
          {t.title}
        </h3>
        {agent !== undefined && <span className="ds-tool-catalog__agent">{agent}</span>}
        <span className="ds-tool-catalog__count">{t.on(tools.filter(isOn).length, tools.length)}</span>
      </div>
      <div className="ds-tool-catalog__body">
        <Input aria-label={t.search} placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="ds-tool-catalog__groups">
          {shown.map(({ group, tools: list }) => {
            const expanded = searching || open.includes(group.id);
            const count = searching ? t.matches(list.length) : t.on(list.filter(isOn).length, list.length);
            const head = (
              <>
                {expanded ? <RiArrowDownSLine aria-hidden /> : <RiArrowRightSLine aria-hidden />}
                {group.icon !== undefined && (
                  <span className="ds-tool-catalog__group-icon" aria-hidden>
                    {group.icon}
                  </span>
                )}
                <span id={`${id}-${group.id}`} className="ds-tool-catalog__group-name">
                  {group.name}
                </span>
                <span className="ds-tool-catalog__count">{count}</span>
              </>
            );
            return (
              <div key={group.id} className="ds-tool-catalog__group">
                {searching ? (
                  <h4 className="ds-tool-catalog__group-head ds-tool-catalog__group-head--search">{head}</h4>
                ) : (
                  <h4 className="ds-tool-catalog__group-heading">
                    <button
                      type="button"
                      className="ds-tool-catalog__group-head"
                      aria-expanded={expanded}
                      aria-controls={`${id}-${group.id}-tools`}
                      onClick={() => setOpen(expanded ? open.filter((x) => x !== group.id) : [...open, group.id])}
                    >
                      {head}
                    </button>
                  </h4>
                )}
                {expanded && (
                  <ul id={`${id}-${group.id}-tools`} className="ds-tool-catalog__tools" aria-labelledby={`${id}-${group.id}`}>
                    {list.map((tool) => {
                      const on = isOn(tool);
                      const nameId = `${id}-tool-${tool.id}`;
                      return (
                        <li key={tool.id} className="ds-tool-catalog__tool">
                          <div className="ds-tool-catalog__row">
                            <div className="ds-tool-catalog__text">
                              <span id={nameId} className="ds-tool-catalog__name">
                                {tool.name}
                              </span>
                              {tool.description !== undefined && <span className="ds-tool-catalog__description">{tool.description}</span>}
                            </div>
                            {on && tool.scope === 'read' && (
                              <Badge border className="ds-tool-catalog__badge">
                                {t.readOnly}
                              </Badge>
                            )}
                            {on && tool.scope === 'write' && (
                              <Badge variant="tint" color="amber">
                                {t.writes}
                              </Badge>
                            )}
                            {on && tool.scope === 'both' && (
                              <ToggleGroup
                                type="single"
                                size="sm"
                                aria-labelledby={nameId}
                                value={access(tool)}
                                onValueChange={(v) => v && change({ ...value, access: { ...value.access, [tool.id]: v as ToolGrant } })}
                                className="ds-tool-catalog__access"
                              >
                                <ToggleGroupItem value="read">{t.read}</ToggleGroupItem>
                                <ToggleGroupItem value="write">{t.readWrite}</ToggleGroupItem>
                              </ToggleGroup>
                            )}
                            <Switch size="sm" aria-labelledby={nameId} checked={on} onCheckedChange={(checked) => flip(tool, checked)} />
                          </div>
                          {on && tool.risk !== undefined && (
                            <p className="ds-tool-catalog__risk">
                              <RiErrorWarningLine aria-hidden />
                              {tool.risk}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
          {searching && shown.length === 0 && <p className="ds-tool-catalog__empty">{t.noMatches(query.trim())}</p>}
        </div>
      </div>
      <div className="ds-tool-catalog__footer">
        <span className="ds-tool-catalog__note" role="status">
          {dirty ? t.unsaved(changes) : justSaved ? t.savedNow(changes) : changes}
        </span>
        {dirty ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setValue(saved);
                keepFocus();
              }}
            >
              {t.discard}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                onSave?.(value);
                setJustSaved(true);
                keepFocus();
              }}
            >
              {t.save}
            </Button>
          </>
        ) : justSaved ? (
          <Button variant="outline" size="sm" disabled leadingIcon={<RiCheckLine />}>
            {t.saved}
          </Button>
        ) : (
          <Button size="sm" disabled>
            {t.save}
          </Button>
        )}
      </div>
    </section>
  );
}
