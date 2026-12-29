import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { formatTokenAmount, galleryShows, runStepStates } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLine, riCheckLineIcon, riCheckLineLead, riCloseLineIcon, riLayoutGridLineHidden, riRobot2Line } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';
import { DsBadge } from '../badge/badge';
import { DsIcon, DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-agent-gallery*); this component renders ds-react's AgentGallery markup
// and behaviour: it filters the cards, opens the sheet and plays its sample run. Adding an agent is yours.

/** An app an agent touches, and what it may do there: "Gmail", "read, draft". Its logo is `<ng-template dsAgentGalleryIcon="gmail">`. */
export interface GalleryApp {
  id: string;
  name: string;
  access?: string;
}

/** A run that shows what the agent does with one input. */
export interface GallerySample {
  input: string;
  /** What it does, step by step: "Read the ticket". */
  steps: string[];
  /** What it gives back at the end. */
  output?: string;
}

/** A ready-made agent; its tile is `<ng-template dsAgentGalleryIcon="<its id>">`, a robot by default. */
export interface GalleryAgent {
  id: string;
  name: string;
  /** A category's id. */
  category: string;
  description: string;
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

/** An agent's tile (by the agent's id) or an app's logo (by the app's id), 16 px in `currentColor`. */
@Directive({ selector: 'ng-template[dsAgentGalleryIcon]' })
export class DsAgentGalleryIcon {
  readonly name = input.required<string>({ alias: 'dsAgentGalleryIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Gallery" on a native `<section>`: ready-made agents to add to a workspace. Categories on top, a
 * card per agent with what it does, the apps it touches and how often it has run. A card opens a sheet with its steps,
 * its tools and what each may do, and a sample run that plays; Add to workspace (`(add)`), then Added on the sheet and
 * on the card.
 *
 *     <section dsAgentGallery [agents]="agents" [categories]="categories" [added]="added" (add)="added = [...added, $event]"></section>
 */
@Component({
  selector: 'section[dsAgentGallery]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsIcon, DsLeadingIcon, DsSpinner, DsToggle, DsToggleGroup, NgTemplateOutlet],
  host: {
    '[class]': 'classes()',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.agents]': 'null',
    '[attr.categories]': 'null',
    '[attr.category]': 'null',
    '[attr.added]': 'null',
    '[attr.open]': 'null',
    '[attr.sampleProgress]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-agent-gallery__main" [attr.inert]="agent() ? '' : null">
      <div class="ds-agent-gallery__header">
        ${riLayoutGridLineHidden}
        <h3 [id]="id + '-title'" class="ds-agent-gallery__title">{{ t().title }}</h3>
        <span class="ds-agent-gallery__subtitle">{{ t().subtitle }}</span>
        <span class="ds-agent-gallery__count">{{ t().count(agents().length, addedCount()) }}</span>
      </div>
      <div class="ds-agent-gallery__body">
        @if (categories().length) {
          <div dsToggleGroup type="single" size="sm" [attr.aria-label]="t().categories" class="ds-agent-gallery__categories" [allowEmpty]="false" [value]="category()" (valueChange)="pick($event)">
            <button dsToggle value="all">{{ t().all }}</button>
            @for (c of categories(); track c.id) {
              <button dsToggle [value]="c.id">{{ c.label }}</button>
            }
          </div>
        }
        <ul class="ds-agent-gallery__grid">
          @for (a of shown(); track a.id) {
            <li>
              <button type="button" class="ds-agent-gallery__card" [attr.data-agent]="a.id" aria-haspopup="dialog" [attr.aria-expanded]="open() === a.id" (click)="show(a.id)">
                <span class="ds-agent-gallery__top">
                  <span class="ds-agent-gallery__tile" aria-hidden="true">
                    @if (icons().get(a.id); as icon) {
                      <ng-container [ngTemplateOutlet]="icon" />
                    } @else {
                      ${riRobot2Line}
                    }
                  </span>
                  <span class="ds-agent-gallery__name">
                    <span class="ds-agent-gallery__agent">{{ a.name }}</span>
                    <span class="ds-agent-gallery__category">{{ categoryName(a.category) }}</span>
                  </span>
                  @if (added().includes(a.id)) {
                    <span dsBadge variant="tint" color="green">${riCheckLineIcon}{{ t().added }}</span>
                  }
                </span>
                <span class="ds-agent-gallery__description">{{ a.description }}</span>
                <span class="ds-agent-gallery__apps">
                  @for (app of a.apps; track app.id) {
                    <span class="ds-agent-gallery__app" [title]="app.name">
                      @if (icons().get(app.id); as icon) {
                        <ng-container [ngTemplateOutlet]="icon" />
                      }
                      <span class="ds-agent-gallery__hidden">{{ app.name }}</span>
                    </span>
                  }
                  <span class="ds-agent-gallery__runs">{{ runs(a) }}</span>
                </span>
              </button>
            </li>
          }
        </ul>
      </div>
    </div>
    @if (agent(); as agent) {
      <div class="ds-agent-gallery__scrim" aria-hidden="true" (click)="open.set(null)"></div>
      <div role="dialog" [attr.aria-labelledby]="id + '-sheet'" class="ds-agent-gallery__sheet" (keydown)="keydown($event)">
        <div class="ds-agent-gallery__sheet-header">
          <span class="ds-agent-gallery__tile" aria-hidden="true">
            @if (icons().get(agent.id); as icon) {
              <ng-container [ngTemplateOutlet]="icon" />
            } @else {
              ${riRobot2Line}
            }
          </span>
          <span class="ds-agent-gallery__name">
            <h4 [id]="id + '-sheet'" class="ds-agent-gallery__agent">{{ agent.name }}</h4>
            <span class="ds-agent-gallery__category">{{ categoryName(agent.category) }} · {{ runs(agent) }}</span>
          </span>
          <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().close" class="ds-agent-gallery__close" (click)="open.set(null)">${riCloseLineIcon}</button>
        </div>
        <div class="ds-agent-gallery__sheet-body">
          @if (agent.steps?.length) {
            <div class="ds-agent-gallery__section">
              <h5 class="ds-agent-gallery__label">{{ t().whatItDoes }}</h5>
              <ol class="ds-agent-gallery__steps">
                @for (step of agent.steps; track step) {
                  <li>{{ step }}</li>
                }
              </ol>
            </div>
          }
          <div class="ds-agent-gallery__section">
            <h5 class="ds-agent-gallery__label">{{ t().toolsItUses }}</h5>
            <ul class="ds-agent-gallery__tools">
              @for (app of agent.apps; track app.id) {
                <li>
                  <span class="ds-agent-gallery__tool-icon" aria-hidden="true">
                    @if (icons().get(app.id); as icon) {
                      <ng-container [ngTemplateOutlet]="icon" />
                    }
                  </span>
                  <span class="ds-agent-gallery__tool">{{ app.name }}</span>
                  @if (app.access !== undefined) {
                    <span class="ds-agent-gallery__access">{{ app.access }}</span>
                  }
                </li>
              }
            </ul>
          </div>
          @if (agent.sample; as sample) {
            <div class="ds-agent-gallery__section">
              <h5 class="ds-agent-gallery__label">{{ t().sampleRun }}</h5>
              <div class="ds-agent-gallery__run">
                <p class="ds-agent-gallery__input">{{ sample.input }}</p>
                <ul class="ds-agent-gallery__run-steps">
                  @for (step of sample.steps; track step; let i = $index) {
                    @if (states()[i] !== 'waiting') {
                      <li [class]="'ds-agent-gallery__run-step ds-agent-gallery__run-step--' + states()[i]">
                        @if (states()[i] === 'done') {
                          <span class="ds-agent-gallery__done" aria-hidden="true">${riCheckLine}</span>
                        } @else {
                          <span dsSpinner size="sm" decorative></span>
                        }
                        {{ step }}
                      </li>
                    }
                  }
                </ul>
                @if (progress() >= total() && sample.output !== undefined) {
                  <p class="ds-agent-gallery__output">{{ sample.output }}</p>
                }
              </div>
            </div>
          }
        </div>
        <div class="ds-agent-gallery__sheet-footer">
          <button dsButton variant="ghost" size="sm" (click)="open.set(null)">{{ t().close }}</button>
          @if (added().includes(agent.id)) {
            <button dsButton variant="outline" size="sm" disabled>${riCheckLineLead}{{ t().added }}</button>
          } @else {
            <button dsButton size="sm" (click)="addAgent(agent)">{{ t().add }}</button>
          }
        </div>
      </div>
    }
    <span role="status" class="ds-agent-gallery__hidden">{{ announce() }}</span>
  `,
})
export class DsAgentGallery {
  readonly agents = input.required<GalleryAgent[]>();
  readonly categories = input<GalleryCategory[]>([]);
  /** The category shown, or `all`. */
  readonly category = model('all');
  /** The agents already in the workspace (ids). */
  readonly added = input<string[]>([]);
  /** The agent whose sheet is open, or null. */
  readonly open = model<string | null>(null);
  /** How far the sample run has got (steps done); it plays by itself when left out. */
  readonly sampleProgress = input<number>();
  readonly labels = input<Partial<AgentGalleryLabels>>({});

  /** Add to workspace, with the agent's id. */
  readonly add = output<string>();

  protected readonly id = uniqueId('ds-agent-gallery');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly iconTemplates = contentChildren(DsAgentGalleryIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly t = computed<AgentGalleryLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly agent = computed(() => this.agents().find((a) => a.id === this.open()));
  protected readonly shown = computed(() => this.agents().filter((a) => galleryShows(a, this.category())));
  protected readonly addedCount = computed(() => this.agents().filter((a) => this.added().includes(a.id)).length);
  protected readonly classes = computed(() => ['ds-agent-gallery', this.agent() && 'ds-agent-gallery--open'].filter(Boolean).join(' '));
  protected readonly announce = signal('');

  // The sample run plays from the start each time a sheet opens.
  private readonly played = linkedSignal({ source: this.open, computation: () => 0 });
  protected readonly total = computed(() => this.agent()?.sample?.steps.length ?? 0);
  protected readonly progress = computed(() => this.sampleProgress() ?? this.played());
  protected readonly states = computed(() => runStepStates(this.total(), this.progress()));
  private opener: string | null = null;

  constructor() {
    effect((onCleanup) => {
      const played = this.played();
      if (this.sampleProgress() !== undefined || !this.agent() || played > this.total()) return;
      const timer = setTimeout(() => this.played.set(played + 1), STEP_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  // Opening moves focus into the sheet; closing gives it back to the card that opened it.
  protected readonly moveFocus = afterRenderEffect(() => {
    const open = this.open();
    untracked(() => {
      const root = this.host.nativeElement;
      if (open) root.querySelector<HTMLElement>('.ds-agent-gallery__sheet .ds-agent-gallery__close')?.focus();
      else if (this.opener) {
        root.querySelector<HTMLElement>(`[data-agent="${CSS.escape(this.opener)}"]`)?.focus();
        this.opener = null;
      }
    });
  });

  protected categoryName(category: string) {
    return this.categories().find((c) => c.id === category)?.label ?? category;
  }

  protected runs(agent: GalleryAgent) {
    return this.t().runs(formatTokenAmount(agent.runs));
  }

  protected pick(value: string | string[]) {
    if (typeof value === 'string' && value) this.category.set(value);
  }

  protected show(id: string) {
    this.opener = id;
    this.open.set(id);
  }

  protected keydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    this.open.set(null);
  }

  protected addAgent(agent: GalleryAgent) {
    this.add.emit(agent.id);
    this.announce.set(this.t().announceAdded(agent.name));
    // Add turns into Added, which takes no focus: Close keeps it.
    this.host.nativeElement.querySelector<HTMLElement>('.ds-agent-gallery__sheet-footer .ds-button')?.focus();
  }
}
