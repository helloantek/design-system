import { integrationGroups, integrationInFocus, integrationMove, revealInList } from '@helloantek/ds-core';
import { RiArrowDownLine, RiArrowLeftRightLine, RiArrowLeftSLine, RiArrowRightSLine, RiArrowUpLine, RiCheckLine, RiCommandLine, RiCornerDownLeftLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Kbd, KbdGroup } from '../Kbd/Kbd';
import { Switch } from '../Switch/Switch';

// Styles live in @helloantek/ds-css (classes ds-integration-picker*); this component renders the markup. What a search
// finds, the order and where the keys go come from ds-core (integrations.ts), shared with the Angular adapter.
// Connecting is yours: `onConnectedChange` asks for it, and the service moves once its `connected` changes.

export interface Integration {
  id: string;
  /** "Notion". */
  name: string;
  /** Its logo, in `currentColor` (Remix has the common ones). */
  icon: ReactNode;
  /** What it is for: "Docs & wiki". */
  category: string;
  /** Other words the search finds it by. */
  keywords?: string[];
  connected?: boolean;
  /** Its address: "notion.so". */
  site?: ReactNode;
  /** What connecting it does. */
  description?: ReactNode;
  features?: ReactNode[];
}

export interface IntegrationPickerLabels {
  /** The badge in front of the search, and the list's name. */
  integrations: string;
  search: string;
  back: string;
  connected: string;
  available: string;
  /** Over the details: "Acme + Notion". */
  pair: (app: string, name: string) => string;
  explore: string;
  connect: (name: string) => string;
  noMatch: (query: string) => string;
  noMatchHint: string;
  request: string;
  count: (connected: number, total: number) => string;
  up: string;
  down: string;
  enter: string;
  command: string;
  move: string;
  switch: string;
}

const LABELS: IntegrationPickerLabels = {
  integrations: 'Integrations',
  search: 'Search integrations',
  back: 'Back',
  connected: 'Connected',
  available: 'Available',
  pair: (app, name) => `${app} + ${name}`,
  explore: 'Explore integration',
  connect: (name) => `Connect ${name}`,
  noMatch: (query) => `No integrations match “${query}”`,
  noMatchHint: 'Try another name, or ask for one.',
  request: 'Request an integration',
  count: (connected, total) => `${connected} of ${total} connected`,
  up: 'Up',
  down: 'Down',
  enter: 'Enter',
  command: 'Command',
  move: 'to move',
  switch: 'to switch',
};

export interface IntegrationPickerProps {
  integrations: Integration[];
  /** Your product's name ("Acme") and logo, next to the service's in the details. */
  appName: string;
  appIcon: ReactNode;
  /** Connect, the switch or Enter: connect the service (`true`) or disconnect it, then change its `connected`. */
  onConnectedChange?: (id: string, connected: boolean) => void;
  /** The service in focus; leave out for uncontrolled (the first one listed). */
  active?: string | null;
  defaultActive?: string;
  onActiveChange?: (id: string) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Shows the back button: the picker is a page of a command menu. */
  onBack?: () => void;
  /** Shows Explore integration on a connected service. */
  onExplore?: (id: string) => void;
  /** Shows Request an integration when nothing matches; gets the search. */
  onRequest?: (query: string) => void;
  labels?: Partial<IntegrationPickerLabels>;
  className?: string;
}

/**
 * The integrations page of a command menu: a search on top, connected services first and the rest under them, each
 * with its logo and what it is for. The one in focus opens on the right with what it does and its switch, or Connect
 * when it is not connected yet. From the search, Up and Down move and Enter switches; ⌘/ goes back to the search.
 */
export function IntegrationPicker({
  integrations,
  appName,
  appIcon,
  onConnectedChange,
  active: activeProp,
  defaultActive,
  onActiveChange,
  query: queryProp,
  defaultQuery = '',
  onQueryChange,
  onBack,
  onExplore,
  onRequest,
  labels = {},
  className,
}: IntegrationPickerProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [ownQuery, setOwnQuery] = useState(defaultQuery);
  const query = queryProp ?? ownQuery;
  const [ownActive, setOwnActive] = useState<string | null>(defaultActive ?? null);
  const groups = integrationGroups(integrations, query);
  const rows = [...groups.connected, ...groups.available];
  const focus = integrationInFocus(rows, activeProp !== undefined ? activeProp : ownActive);
  const count = integrations.filter((i) => i.connected).length;
  const rowId = (row: string) => `${id}-row-${row}`;

  // Connected or not, a service moves between the two parts of the list: keep the one in focus in view.
  const place = focus ? `${focus.id}:${rows.indexOf(focus)}` : null;
  const focusRowId = focus ? rowId(focus.id) : null;
  useEffect(() => {
    if (place !== null && focusRowId !== null) revealInList(document.getElementById(focusRowId));
  }, [place, focusRowId]);

  const setActive = (next: string) => {
    if (activeProp === undefined) setOwnActive(next);
    if (next !== focus?.id) onActiveChange?.(next);
  };
  // The control that was pressed goes away (Connect becomes a switch and back), so the search takes the focus.
  const change = (service: Integration, connected: boolean) => {
    setActive(service.id);
    onConnectedChange?.(service.id, connected);
    inputRef.current?.focus();
  };

  const onInputKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    const next = integrationMove(rows, focus?.id, event.key);
    if (next !== null) {
      event.preventDefault();
      setActive(next);
    } else if (event.key === 'Enter' && focus) {
      event.preventDefault();
      change(focus, !focus.connected);
    }
  };

  const group = (name: 'connected' | 'available') =>
    groups[name].length > 0 && (
      <div className="ds-integration-picker__group" role="group" aria-labelledby={`${id}-${name}`}>
        <div className="ds-command__heading" id={`${id}-${name}`}>
          {t[name]}
        </div>
        {groups[name].map((service) => (
          <div
            key={service.id}
            id={rowId(service.id)}
            className="ds-integration-picker__row"
            role="option"
            aria-selected={service === focus}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setActive(service.id);
              inputRef.current?.focus();
            }}
          >
            <span className="ds-integration-picker__tile" aria-hidden>
              {service.icon}
            </span>
            <span className="ds-integration-picker__text">
              <span className="ds-integration-picker__name">{service.name}</span>
              <span className="ds-integration-picker__category">{service.category}</span>
            </span>
          </div>
        ))}
      </div>
    );

  return (
    <section
      className={['ds-integration-picker', className].filter(Boolean).join(' ')}
      aria-label={t.integrations}
      onKeyDown={(e) => {
        if (e.key === '/' && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          inputRef.current?.focus();
        }
      }}
    >
      <div className="ds-integration-picker__search">
        {onBack && <Button type="button" variant="ghost" size="xs" icon={<RiArrowLeftSLine />} aria-label={t.back} onClick={onBack} />}
        <Badge variant="tint" color="neutral">
          {t.integrations}
        </Badge>
        <input
          ref={inputRef}
          className="ds-integration-picker__input"
          type="text"
          role="combobox"
          aria-label={t.search}
          aria-autocomplete="list"
          aria-expanded={rows.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={focusRowId ?? undefined}
          aria-keyshortcuts="Meta+/ Control+/"
          autoComplete="off"
          spellCheck={false}
          placeholder={t.search}
          value={query}
          onChange={(e) => {
            if (queryProp === undefined) setOwnQuery(e.currentTarget.value);
            onQueryChange?.(e.currentTarget.value);
          }}
          onKeyDown={onInputKeyDown}
        />
        <KbdGroup aria-hidden>
          <Kbd size="sm" icon={<RiCommandLine />} label={t.command} />
          <Kbd size="sm">/</Kbd>
        </KbdGroup>
      </div>
      <div className="ds-integration-picker__separator" />
      <div className="ds-integration-picker__body">
        {focus ? (
          <div className="ds-integration-picker__list" role="listbox" id={`${id}-list`} aria-label={t.integrations}>
            {group('connected')}
            {group('available')}
          </div>
        ) : (
          <div className="ds-integration-picker__list" id={`${id}-list`}>
            <div className="ds-integration-picker__empty">
              <p className="ds-integration-picker__empty-title" role="status">
                {t.noMatch(query.trim())}
              </p>
              <p className="ds-integration-picker__empty-text">{t.noMatchHint}</p>
              {onRequest && (
                <Button type="button" variant="outline" size="xs" onClick={() => onRequest(query.trim())}>
                  {t.request}
                </Button>
              )}
            </div>
          </div>
        )}
        {focus ? (
          <div className="ds-integration-picker__detail" role="group" aria-labelledby={`${id}-title`}>
            <div className="ds-integration-picker__hero" aria-hidden>
              <span className="ds-integration-picker__logo ds-integration-picker__logo--app">{appIcon}</span>
              <span className={focus.connected ? 'ds-integration-picker__link ds-integration-picker__link--connected' : 'ds-integration-picker__link'}>
                <RiArrowLeftRightLine />
              </span>
              <span className="ds-integration-picker__logo">{focus.icon}</span>
            </div>
            <div className="ds-integration-picker__about">
              <div className="ds-integration-picker__heading">
                <h3 className="ds-integration-picker__title" id={`${id}-title`}>
                  {t.pair(appName, focus.name)}
                </h3>
                {focus.connected && <Switch aria-labelledby={`${id}-title`} checked onCheckedChange={(on) => change(focus, on)} />}
              </div>
              {(focus.site !== undefined || focus.connected) && (
                <div className="ds-integration-picker__meta">
                  {focus.site !== undefined && <span>{focus.site}</span>}
                  {focus.connected && (
                    <Badge variant="tint" color="green">
                      {t.connected}
                    </Badge>
                  )}
                </div>
              )}
              {focus.description !== undefined && <p className="ds-integration-picker__description">{focus.description}</p>}
              {focus.features !== undefined && focus.features.length > 0 && (
                <ul className="ds-integration-picker__features">
                  {focus.features.map((feature, i) => (
                    <li key={i} className="ds-integration-picker__feature">
                      <span className="ds-integration-picker__check" aria-hidden>
                        <RiCheckLine />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {focus.connected ? (
              onExplore && (
                <div className="ds-integration-picker__actions">
                  <Button type="button" variant="outline" size="sm" trailingIcon={<RiArrowRightSLine />} onClick={() => onExplore(focus.id)}>
                    {t.explore}
                  </Button>
                </div>
              )
            ) : (
              <div className="ds-integration-picker__actions">
                <Button type="button" size="sm" onClick={() => change(focus, true)}>
                  {t.connect(focus.name)}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="ds-integration-picker__detail" />
        )}
      </div>
      <div className="ds-integration-picker__separator" />
      <div className="ds-integration-picker__footer">
        <span className={count ? 'ds-integration-picker__dot' : 'ds-integration-picker__dot ds-integration-picker__dot--none'} aria-hidden />
        <span aria-live="polite">
          {t.count(count, integrations.length)}
        </span>
        <span className="ds-integration-picker__spacer" />
        <span className="ds-integration-picker__legend" aria-hidden>
          <Kbd size="sm" icon={<RiArrowUpLine />} label={t.up} />
          <Kbd size="sm" icon={<RiArrowDownLine />} label={t.down} />
          <span>{t.move}</span>
          <Kbd size="sm" icon={<RiCornerDownLeftLine />} label={t.enter} />
          <span>{t.switch}</span>
        </span>
      </div>
    </section>
  );
}
