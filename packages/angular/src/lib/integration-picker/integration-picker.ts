import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, afterRenderEffect, booleanAttribute, computed, contentChildren, inject, input, model, output, viewChild } from '@angular/core';
import { integrationGroups, integrationInFocus, integrationMove, revealInList } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownLine, riArrowLeftRightLine, riArrowLeftSLineIcon, riArrowRightSLineTrail, riArrowUpLine, riCheckLine, riCommandLine, riCornerDownLeftLine } from '../internal/remix';
import { DsKbd, DsKbdGroup } from '../kbd/kbd';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { DsSwitch } from '../switch/switch';

// Styles live in @helloantek/ds-css (classes ds-integration-picker*); this component renders ds-react's
// IntegrationPicker markup and behaviour. What a search finds, the order and where the keys go come from ds-core
// (integrations.ts).

export interface Integration {
  id: string;
  /** "Notion". Its logo: an `<ng-template dsIntegrationPickerIcon="notion">` (the `id`). */
  name: string;
  /** What it is for: "Docs & wiki". */
  category: string;
  /** Other words the search finds it by. */
  keywords?: string[];
  connected?: boolean;
  /** Its address: "notion.so". */
  site?: string;
  /** What connecting it does. */
  description?: string;
  features?: string[];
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

/** A service's logo, or your product's (`app`), in `currentColor`: `<ng-template dsIntegrationPickerIcon="notion"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsIntegrationPickerIcon]' })
export class DsIntegrationPickerIcon {
  /** The service's `id`, or `app`. */
  readonly name = input.required<string>({ alias: 'dsIntegrationPickerIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Integration Picker" on a native `<section>`: the integrations page of a command menu. A search on top
 * (`[(query)]`), connected services first and the rest under them, each with its logo and what it is for. The one in
 * focus (`[(active)]`) opens on the right with what it does and its switch, or Connect when it is not connected yet.
 * From the search, Up and Down move and Enter switches; ⌘/ goes back to the search. Connecting is yours:
 * `(connectedChange)` asks for it, and the service moves once its `connected` changes. `backButton`, `explorable` and
 * `requestable` show the buttons that emit `(back)`, `(explore)` and `(request)`.
 *
 *     <section dsIntegrationPicker [integrations]="services" appName="Acme" (connectedChange)="connect($event)">
 *       <ng-template dsIntegrationPickerIcon="app"><svg …></svg></ng-template>
 *       <ng-template dsIntegrationPickerIcon="notion"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsIntegrationPicker]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsIcon, DsKbd, DsKbdGroup, DsSwitch, DsTrailingIcon],
  host: {
    class: 'ds-integration-picker',
    '[attr.aria-label]': 't().integrations',
    '(keydown)': 'toSearch($event)',
    '[attr.integrations]': 'null',
    '[attr.appName]': 'null',
    '[attr.active]': 'null',
    '[attr.query]': 'null',
    '[attr.backButton]': 'null',
    '[attr.explorable]': 'null',
    '[attr.requestable]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-integration-picker__search">
      @if (backButton()) {
        <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().back" (click)="back.emit()">${riArrowLeftSLineIcon}</button>
      }
      <span dsBadge variant="tint" color="neutral">{{ t().integrations }}</span>
      <input
        #search
        class="ds-integration-picker__input"
        type="text"
        role="combobox"
        [attr.aria-label]="t().search"
        aria-autocomplete="list"
        [attr.aria-expanded]="rows().length > 0"
        [attr.aria-controls]="id + '-list'"
        [attr.aria-activedescendant]="focusRowId()"
        aria-keyshortcuts="Meta+/ Control+/"
        autocomplete="off"
        spellcheck="false"
        [attr.placeholder]="t().search"
        [value]="query()"
        (input)="query.set(search.value)"
        (keydown)="onKeyDown($event)"
      />
      <kbd dsKbdGroup aria-hidden="true"><kbd dsKbd size="sm" [label]="t().command">${riCommandLine}</kbd><kbd dsKbd size="sm">/</kbd></kbd>
    </div>
    <div class="ds-integration-picker__separator"></div>
    <div class="ds-integration-picker__body">
      @if (focus(); as service) {
        <div class="ds-integration-picker__list" role="listbox" [id]="id + '-list'" [attr.aria-label]="t().integrations">
          @for (part of parts; track part) {
            @if (groups()[part].length) {
              <div class="ds-integration-picker__group" role="group" [attr.aria-labelledby]="id + '-' + part">
                <div class="ds-command__heading" [id]="id + '-' + part">{{ t()[part] }}</div>
                @for (row of groups()[part]; track row.id) {
                  <div
                    [id]="rowId(row.id)"
                    class="ds-integration-picker__row"
                    role="option"
                    [attr.aria-selected]="row === service"
                    (mousedown)="$event.preventDefault()"
                    (click)="active.set(row.id); search.focus()"
                  >
                    <span class="ds-integration-picker__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(row.id) ?? null" /></span>
                    <span class="ds-integration-picker__text">
                      <span class="ds-integration-picker__name">{{ row.name }}</span>
                      <span class="ds-integration-picker__category">{{ row.category }}</span>
                    </span>
                  </div>
                }
              </div>
            }
          }
        </div>
        <div class="ds-integration-picker__detail" role="group" [attr.aria-labelledby]="id + '-title'">
          <div class="ds-integration-picker__hero" aria-hidden="true">
            <span class="ds-integration-picker__logo ds-integration-picker__logo--app"><ng-container [ngTemplateOutlet]="icons().get('app') ?? null" /></span>
            <span class="ds-integration-picker__link" [class.ds-integration-picker__link--connected]="service.connected">${riArrowLeftRightLine}</span>
            <span class="ds-integration-picker__logo"><ng-container [ngTemplateOutlet]="icons().get(service.id) ?? null" /></span>
          </div>
          <div class="ds-integration-picker__about">
            <div class="ds-integration-picker__heading">
              <h3 class="ds-integration-picker__title" [id]="id + '-title'">{{ t().pair(appName(), service.name) }}</h3>
              @if (service.connected) {
                <ds-switch [aria-labelledby]="id + '-title'" [checked]="true" (checkedChange)="change(service, $event)" />
              }
            </div>
            @if (service.site !== undefined || service.connected) {
              <div class="ds-integration-picker__meta">
                @if (service.site !== undefined) {
                  <span>{{ service.site }}</span>
                }
                @if (service.connected) {
                  <span dsBadge variant="tint" color="green">{{ t().connected }}</span>
                }
              </div>
            }
            @if (service.description !== undefined) {
              <p class="ds-integration-picker__description">{{ service.description }}</p>
            }
            @if (service.features?.length) {
              <ul class="ds-integration-picker__features">
                @for (feature of service.features; track $index) {
                  <li class="ds-integration-picker__feature"><span class="ds-integration-picker__check" aria-hidden="true">${riCheckLine}</span>{{ feature }}</li>
                }
              </ul>
            }
          </div>
          @if (!service.connected) {
            <div class="ds-integration-picker__actions">
              <button type="button" dsButton size="sm" (click)="change(service, true)">{{ t().connect(service.name) }}</button>
            </div>
          } @else if (explorable()) {
            <div class="ds-integration-picker__actions">
              <button type="button" dsButton variant="outline" size="sm" (click)="explore.emit(service.id)">{{ t().explore }}${riArrowRightSLineTrail}</button>
            </div>
          }
        </div>
      } @else {
        <div class="ds-integration-picker__list" [id]="id + '-list'">
          <div class="ds-integration-picker__empty">
            <p class="ds-integration-picker__empty-title" role="status">{{ t().noMatch(query().trim()) }}</p>
            <p class="ds-integration-picker__empty-text">{{ t().noMatchHint }}</p>
            @if (requestable()) {
              <button type="button" dsButton variant="outline" size="xs" (click)="request.emit(query().trim())">{{ t().request }}</button>
            }
          </div>
        </div>
        <div class="ds-integration-picker__detail"></div>
      }
    </div>
    <div class="ds-integration-picker__separator"></div>
    <div class="ds-integration-picker__footer">
      <span class="ds-integration-picker__dot" [class.ds-integration-picker__dot--none]="count() === 0" aria-hidden="true"></span>
      <span aria-live="polite">{{ t().count(count(), integrations().length) }}</span>
      <span class="ds-integration-picker__spacer"></span>
      <span class="ds-integration-picker__legend" aria-hidden="true">
        <kbd dsKbd size="sm" [label]="t().up">${riArrowUpLine}</kbd>
        <kbd dsKbd size="sm" [label]="t().down">${riArrowDownLine}</kbd>
        <span>{{ t().move }}</span>
        <kbd dsKbd size="sm" [label]="t().enter">${riCornerDownLeftLine}</kbd>
        <span>{{ t().switch }}</span>
      </span>
    </div>
  `,
})
export class DsIntegrationPicker {
  readonly integrations = input.required<Integration[]>();
  /** Your product's name ("Acme"), next to the service's in the details; its logo is `dsIntegrationPickerIcon="app"`. */
  readonly appName = input.required<string>();
  /** The service in focus, two-way with `[(active)]`; the first one listed without it. */
  readonly active = model<string | null>(null);
  /** The search, two-way with `[(query)]`. */
  readonly query = model('');
  /** Shows the back button: the picker is a page of a command menu. */
  readonly backButton = input(false, { transform: booleanAttribute });
  /** Shows Explore integration on a connected service. */
  readonly explorable = input(false, { transform: booleanAttribute });
  /** Shows Request an integration when nothing matches. */
  readonly requestable = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<IntegrationPickerLabels>>({});

  /** Connect, the switch or Enter: connect the service or disconnect it, then change its `connected`. */
  readonly connectedChange = output<{ id: string; connected: boolean }>();
  readonly back = output<void>();
  /** Explore integration, with the service's id. */
  readonly explore = output<string>();
  /** Request an integration, with the search. */
  readonly request = output<string>();

  protected readonly parts = ['connected', 'available'] as const;
  protected readonly t = computed<IntegrationPickerLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uniqueId('ds-integration-picker');
  private readonly iconTemplates = contentChildren(DsIntegrationPickerIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly groups = computed(() => integrationGroups(this.integrations(), this.query()));
  protected readonly rows = computed(() => [...this.groups().connected, ...this.groups().available]);
  protected readonly focus = computed(() => integrationInFocus(this.rows(), this.active()));
  protected readonly focusRowId = computed(() => {
    const focus = this.focus();
    return focus ? this.rowId(focus.id) : null;
  });
  protected readonly count = computed(() => this.integrations().filter((i) => i.connected).length);
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  // Connected or not, a service moves between the two parts of the list: keep the one in focus in view.
  private readonly place = computed(() => {
    const focus = this.focus();
    return focus ? `${focus.id}:${this.rows().indexOf(focus)}` : null;
  });

  constructor() {
    afterRenderEffect(() => {
      const id = this.focusRowId();
      if (this.place() !== null && id !== null) revealInList(document.getElementById(id));
    });
  }

  protected rowId(id: string) {
    return `${this.id}-row-${id}`;
  }

  // The control that was pressed goes away (Connect becomes a switch and back), so the search takes the focus.
  protected change(service: Integration, connected: boolean) {
    this.active.set(service.id);
    this.connectedChange.emit({ id: service.id, connected });
    this.search().nativeElement.focus();
  }

  protected toSearch(event: KeyboardEvent) {
    if (event.key === '/' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      this.search().nativeElement.focus();
    }
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.isComposing) return;
    const focus = this.focus();
    const next = integrationMove(this.rows(), focus?.id, event.key);
    if (next !== null) {
      event.preventDefault();
      this.active.set(next);
    } else if (event.key === 'Enter' && focus) {
      event.preventDefault();
      this.change(focus, !focus.connected);
    }
  }
}
