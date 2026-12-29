import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, computed, contentChildren, inject, input, linkedSignal, model, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { sameToolSettings, toolChangesData, toolMatches, type ToolGrant, type ToolScope, type ToolSettings } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineHidden, riArrowRightSLineHidden, riCheckLineLead, riErrorWarningLineHidden, riToolsLineHidden } from '../internal/remix';
import { DsInput } from '../input/input';
import { DsLeadingIcon } from '../slots/slots';
import { DsSwitch } from '../switch/switch';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-tool-catalog*); this component renders ds-react's ToolCatalog. Saving
// is yours: `(save)` gives the settings to keep; pass them back as `saved`.

export type { ToolGrant, ToolScope, ToolSettings };

/** A tool the agent may use. */
export interface CatalogTool {
  id: string;
  name: string;
  /** What it does: "Open and search shared files". */
  description?: string;
  /** `read` says Read only, `write` says Writes, `both` offers Read or Read and write. */
  scope: ToolScope;
  /** What switching it on risks, said under it while it is on. */
  risk?: string;
}

/** A group of tools that folds; its icon is `<ng-template dsToolCatalogIcon="<its id>">`. */
export interface CatalogGroup {
  id: string;
  name: string;
  tools: CatalogTool[];
}

export interface ToolCatalogLabels {
  title: string;
  search: string;
  on: (on: number, total: number) => string;
  matches: (count: number) => string;
  noMatches: (query: string) => string;
  readOnly: string;
  writes: string;
  read: string;
  readWrite: string;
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

/** A group's icon, by the group's id, 16 px in `currentColor`. */
@Directive({ selector: 'ng-template[dsToolCatalogIcon]' })
export class DsToolCatalogIcon {
  readonly name = input.required<string>({ alias: 'dsToolCatalogIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Tool Catalog" on a native `<section>`: which tools an agent may use before it goes live. A search on
 * top, the tools in groups that fold (each counts what is on), a switch per tool, and Read or Read and write where a
 * tool can do both. A tool that writes says so, and what it risks; the footer counts the tools that can change data.
 *
 *     <section dsToolCatalog agent="Support agent" [groups]="groups" [saved]="saved" (save)="saved = $event">
 *       <ng-template dsToolCatalogIcon="files"><svg …/></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsToolCatalog]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsInput, DsLeadingIcon, DsSwitch, DsToggle, DsToggleGroup, NgTemplateOutlet],
  host: {
    class: 'ds-tool-catalog',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.agent]': 'null',
    '[attr.groups]': 'null',
    '[attr.saved]': 'null',
    '[attr.value]': 'null',
    '[attr.openGroups]': 'null',
    '[attr.query]': 'null',
    '[attr.justSaved]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-tool-catalog__header">
      ${riToolsLineHidden}
      <h3 [id]="id + '-title'" class="ds-tool-catalog__title">{{ t().title }}</h3>
      @if (agent() !== undefined) {
        <span class="ds-tool-catalog__agent">{{ agent() }}</span>
      }
      <span class="ds-tool-catalog__count">{{ t().on(onCount(), tools().length) }}</span>
    </div>
    <div class="ds-tool-catalog__body">
      <ds-input [aria-label]="t().search" [placeholder]="t().search" [(value)]="query" />
      <div class="ds-tool-catalog__groups">
        @for (s of shown(); track s.group.id) {
          <div class="ds-tool-catalog__group">
            <ng-template #head>
              @if (searching() || opened().includes(s.group.id)) {
                ${riArrowDownSLineHidden}
              } @else {
                ${riArrowRightSLineHidden}
              }
              @if (icons().get(s.group.id); as icon) {
                <span class="ds-tool-catalog__group-icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon" /></span>
              }
              <span [id]="id + '-' + s.group.id" class="ds-tool-catalog__group-name">{{ s.group.name }}</span>
              <span class="ds-tool-catalog__count">{{ searching() ? t().matches(s.tools.length) : t().on(countOn(s.tools), s.tools.length) }}</span>
            </ng-template>
            @if (searching()) {
              <h4 class="ds-tool-catalog__group-head ds-tool-catalog__group-head--search"><ng-container [ngTemplateOutlet]="head" /></h4>
            } @else {
              <h4 class="ds-tool-catalog__group-heading">
                <button
                  type="button"
                  class="ds-tool-catalog__group-head"
                  [attr.aria-expanded]="opened().includes(s.group.id)"
                  [attr.aria-controls]="id + '-' + s.group.id + '-tools'"
                  (click)="fold(s.group.id)"
                >
                  <ng-container [ngTemplateOutlet]="head" />
                </button>
              </h4>
            }
            @if (searching() || opened().includes(s.group.id)) {
              <ul [id]="id + '-' + s.group.id + '-tools'" class="ds-tool-catalog__tools" [attr.aria-labelledby]="id + '-' + s.group.id">
                @for (tool of s.tools; track tool.id) {
                  <li class="ds-tool-catalog__tool">
                    <div class="ds-tool-catalog__row">
                      <div class="ds-tool-catalog__text">
                        <span [id]="id + '-tool-' + tool.id" class="ds-tool-catalog__name">{{ tool.name }}</span>
                        @if (tool.description !== undefined) {
                          <span class="ds-tool-catalog__description">{{ tool.description }}</span>
                        }
                      </div>
                      @if (isOn(tool)) {
                        @if (tool.scope === 'read') {
                          <span dsBadge border class="ds-tool-catalog__badge">{{ t().readOnly }}</span>
                        } @else if (tool.scope === 'write') {
                          <span dsBadge variant="tint" color="amber">{{ t().writes }}</span>
                        } @else {
                          <div
                            dsToggleGroup
                            type="single"
                            size="sm"
                            [attr.aria-labelledby]="id + '-tool-' + tool.id"
                            class="ds-tool-catalog__access"
                            [allowEmpty]="false"
                            [value]="grant(tool)"
                            (valueChange)="setGrant(tool, $event)"
                          >
                            <button dsToggle value="read">{{ t().read }}</button>
                            <button dsToggle value="write">{{ t().readWrite }}</button>
                          </div>
                        }
                      }
                      <ds-switch size="sm" [aria-labelledby]="id + '-tool-' + tool.id" [checked]="isOn(tool)" (checkedChange)="flip(tool, $event)" />
                    </div>
                    @if (isOn(tool) && tool.risk !== undefined) {
                      <p class="ds-tool-catalog__risk">${riErrorWarningLineHidden}{{ tool.risk }}</p>
                    }
                  </li>
                }
              </ul>
            }
          </div>
        }
        @if (searching() && shown().length === 0) {
          <p class="ds-tool-catalog__empty">{{ t().noMatches(query().trim()) }}</p>
        }
      </div>
    </div>
    <div class="ds-tool-catalog__footer">
      <span class="ds-tool-catalog__note" role="status">{{ dirty() ? t().unsaved(changes()) : justSaved() ? t().savedNow(changes()) : changes() }}</span>
      @if (dirty()) {
        <button dsButton variant="ghost" size="sm" (click)="discard()">{{ t().discard }}</button>
        <button dsButton size="sm" (click)="keep()">{{ t().save }}</button>
      } @else if (justSaved()) {
        <button dsButton variant="outline" size="sm" disabled>${riCheckLineLead}{{ t().saved }}</button>
      } @else {
        <button dsButton size="sm" disabled>{{ t().save }}</button>
      }
    </div>
  `,
})
export class DsToolCatalog {
  /** Whose tools: "Support agent". */
  readonly agent = input<string>();
  readonly groups = input<CatalogGroup[]>([]);
  /** The settings as saved; Discard goes back to them. */
  readonly saved = input.required<ToolSettings>();
  /** The settings as they are now, saved or not; `saved` until changed. */
  readonly value = model<ToolSettings>();
  /** The ids of the open groups; all of them by default. */
  readonly openGroups = model<string[]>();
  readonly query = model('');
  /** Starts as just saved: Saved, and "Saved just now" in the footer. */
  readonly justSaved = model(false);
  readonly labels = input<Partial<ToolCatalogLabels>>({});

  /** Save, with the settings to keep; pass them back as `saved`. */
  readonly save = output<ToolSettings>();

  protected readonly id = uniqueId('ds-tool-catalog');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly iconTemplates = contentChildren(DsToolCatalogIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly t = computed<ToolCatalogLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly current = linkedSignal(() => this.value() ?? this.saved());
  protected readonly opened = computed(() => this.openGroups() ?? this.groups().map((g) => g.id));
  protected readonly tools = computed(() => this.groups().flatMap((g) => g.tools));
  protected readonly onCount = computed(() => this.countOn(this.tools()));
  protected readonly dirty = computed(() => !sameToolSettings(this.current(), this.saved(), this.tools()));
  protected readonly changes = computed(() => this.t().changes(this.tools().filter((tool) => toolChangesData(tool, this.current())).length));
  protected readonly searching = computed(() => this.query().trim() !== '');
  protected readonly shown = computed(() => {
    const query = this.query();
    const searching = this.searching();
    return this.groups()
      .map((group) => ({ group, tools: searching ? group.tools.filter((tool) => toolMatches(tool, query)) : group.tools }))
      .filter((s) => !searching || s.tools.length > 0);
  });

  protected isOn(tool: CatalogTool) {
    return this.current().on.includes(tool.id);
  }

  protected countOn(tools: CatalogTool[]) {
    return tools.filter((tool) => this.isOn(tool)).length;
  }

  protected grant(tool: CatalogTool): ToolGrant {
    return this.current().access[tool.id] ?? 'write';
  }

  private change(next: ToolSettings) {
    this.justSaved.set(false);
    this.current.set(next);
    this.value.set(next);
  }

  protected flip(tool: CatalogTool, on: boolean) {
    const value = this.current();
    this.change({ ...value, on: on ? [...value.on, tool.id] : value.on.filter((x) => x !== tool.id) });
  }

  protected setGrant(tool: CatalogTool, grant: string | string[]) {
    if (typeof grant === 'string' && grant) this.change({ ...this.current(), access: { ...this.current().access, [tool.id]: grant as ToolGrant } });
  }

  protected fold(group: string) {
    const open = this.opened();
    this.openGroups.set(open.includes(group) ? open.filter((x) => x !== group) : [...open, group]);
  }

  protected discard() {
    this.current.set(this.saved());
    this.value.set(this.saved());
    this.keepFocus();
  }

  protected keep() {
    this.save.emit(this.current());
    this.justSaved.set(true);
    this.keepFocus();
  }

  // The pressed button goes away; focus stays in the catalog, on the search.
  private keepFocus() {
    this.host.nativeElement.querySelector<HTMLElement>('.ds-tool-catalog__body input')?.focus();
  }
}
