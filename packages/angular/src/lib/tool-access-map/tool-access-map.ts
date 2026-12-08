import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  contentChildren,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { measureToolAccessLinks, sameToolAccessLinks, toolAccessSides, toolAccessTotals, type ToolAccessLinks } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCloseLineHidden, riLockLineHidden, riRefreshLineLead, riToolsLineHidden } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-tool-access-map*); this component renders ds-react's ToolAccessMap
// markup.

export type ToolAccessKind = 'granted' | 'available' | 'denied';
export type ToolAccessAgentStatus = 'running' | 'done' | 'failed' | 'idle';

/** One call to a tool. */
export interface ToolAccessCall {
  id: string;
  /** What it called, as code: `commit 4 files`. */
  text: string;
  /** How long it took, already formatted ("3.8s"). */
  time: string;
  failed?: boolean;
}

/** A tool the agent can reach, may reach or cannot. */
export interface ToolAccessTool {
  id: string;
  name: string;
  /** Its 14 px icon: the name of an `<ng-template dsToolAccessMapIcon>`. */
  icon?: string;
  /** `granted` (left): given to the agent for its task; `available` (right): it may use it; `denied` (right, dashed). */
  access: ToolAccessKind;
  /** How many times the agent called it. */
  calls?: number;
  /** How long ago it last called it, already formatted ("10s"). */
  lastCall?: string;
  /** It is being called right now, or its last call failed (`error` says why). */
  state?: 'calling' | 'failed';
  error?: string;
  /** Its calls, newest last: an opened tool lists them and can replay the last one. */
  log?: ToolAccessCall[];
}

export interface ToolAccessAgent {
  id: string;
  name: string;
  model?: string;
  /** Its 16 px logo: the name of an `<ng-template dsToolAccessMapIcon>`. */
  icon?: string;
  task: string;
  status: ToolAccessAgentStatus;
  tools: ToolAccessTool[];
}

export interface ToolAccessMapLabels {
  title: string;
  agents: string;
  tools: (reachable: number, total: number) => string;
  calls: (n: number) => string;
  calling: (n: number) => string;
  failed: (n: number) => string;
  count: (n: number) => string;
  callingNow: string;
  lastCall: (ago: string) => string;
  notUsed: string;
  noAccess: string;
  replay: string;
  status: Record<ToolAccessAgentStatus, string>;
  callFailed: string;
  given: string;
  other: string;
}

const LABELS: ToolAccessMapLabels = {
  title: 'Tool access',
  agents: 'Agents',
  tools: (reachable, total) => `${reachable} of ${total} tools`,
  calls: (n) => (n === 1 ? '1 call' : `${n} calls`),
  calling: (n) => `${n} calling now`,
  failed: (n) => `${n} failed`,
  count: (n) => `${n}×`,
  callingNow: 'Calling now',
  lastCall: (ago) => `Last call ${ago}`,
  notUsed: 'Not used yet',
  noAccess: 'No access',
  replay: 'Replay last call',
  status: { running: 'Running', done: 'Done', failed: 'Failed', idle: 'Not started' },
  callFailed: 'Failed',
  given: 'Tools it was given',
  other: 'Other tools',
};

/** An icon or logo, in `currentColor`: `<ng-template dsToolAccessMapIcon="github"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsToolAccessMapIcon]' })
export class DsToolAccessMapIcon {
  /** The name agents and tools give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsToolAccessMapIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Tool Access Map" (`<section dsToolAccessMap>`): one agent in the middle with every tool it can reach
 * around it. Tools it was given sit on the left with their call count and last call, the one it calls right now
 * pulses; tools it may use but has not, and tools it has no access to, sit on the right, the last behind dashed links.
 * Opening a tool lists its calls, and the last one can be replayed. Switch agents at the top.
 *
 *     <section dsToolAccessMap [agents]="agents" [(agent)]="agent" (replay)="replay($event)">
 *       <ng-template dsToolAccessMapIcon="github"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsToolAccessMap]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton, DsLeadingIcon, DsSpinner, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-tool-access-map',
    '[attr.aria-label]': 't().title',
    '[attr.agents]': 'null',
    '[attr.agent]': 'null',
    '[attr.openTool]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #toolTemplate let-item>
      <li [class]="toolClass(item)" [attr.data-tool]="item.id">
        <ng-template #content>
          <span class="ds-tool-access-map__head"
            ><ng-container [ngTemplateOutlet]="icons().get(item.icon ?? '') ?? null" /><span class="ds-tool-access-map__name">{{ item.name }}</span>
            @if (item.state === 'calling') {
              <span dsSpinner size="sm" decorative></span>
            } @else if (item.access === 'denied') {
              ${riLockLineHidden}
            } @else if (item.calls) {
              <span class="ds-tool-access-map__count">{{ t().count(item.calls) }}</span>
            }
          </span>
          <span class="ds-tool-access-map__note">{{ note(item) }}</span>
        </ng-template>
        @if (canOpen(item)) {
          <button
            type="button"
            class="ds-tool-access-map__toggle"
            [attr.aria-expanded]="isOpen(item)"
            [attr.aria-controls]="isOpen(item) ? detailId(item.id) : null"
            (click)="openTool.set(isOpen(item) ? null : item.id)"
          >
            <ng-container [ngTemplateOutlet]="content" />
          </button>
        } @else {
          <div class="ds-tool-access-map__static"><ng-container [ngTemplateOutlet]="content" /></div>
        }
        @if (isOpen(item)) {
          <div class="ds-tool-access-map__detail" [id]="detailId(item.id)">
            <ol class="ds-tool-access-map__calls">
              @for (call of item.log; track call.id) {
                <li class="ds-tool-access-map__call">
                  <span
                    [class]="'ds-tool-access-map__mark ds-tool-access-map__mark--' + (call.failed ? 'failed' : 'done')"
                    role="img"
                    [attr.aria-label]="call.failed ? t().callFailed : t().status.done"
                    >@if (call.failed) {${riCloseLineHidden}} @else {${riCheckLineHidden}}</span
                  >
                  <code>{{ call.text }}</code>
                  <span>{{ call.time }}</span>
                </li>
              }
            </ol>
            <div class="ds-tool-access-map__replay">
              <button dsButton variant="outline" size="sm" (click)="replayLast(item)">${riRefreshLineLead}{{ t().replay }}</button>
            </div>
          </div>
        }
      </li>
    </ng-template>

    <div class="ds-tool-access-map__header">
      ${riToolsLineHidden}
      <span class="ds-tool-access-map__title">{{ t().title }}</span>
      <span class="ds-tool-access-map__counts">
        <span>{{ t().tools(totals().reachable, totals().total) }}</span>
        <span>{{ t().calls(totals().calls) }}</span>
        @if (totals().calling > 0) {
          <span class="ds-tool-access-map__calling">{{ t().calling(totals().calling) }}</span>
        }
        @if (totals().failed > 0) {
          <span class="ds-tool-access-map__failed">{{ t().failed(totals().failed) }}</span>
        }
      </span>
    </div>
    <div class="ds-tool-access-map__agents">
      <div dsToggleGroup type="single" size="sm" [spacing]="1" [attr.aria-label]="t().agents" [value]="current()?.id ?? ''" (valueChange)="setAgent($event)">
        @for (a of agents(); track a.id) {
          <button dsToggle [value]="a.id">{{ a.name }}</button>
        }
      </div>
    </div>
    @if (current(); as agent) {
      <div class="ds-tool-access-map__map">
        <ul class="ds-tool-access-map__used" [attr.aria-label]="t().given">
          @for (item of sides().used; track item.id) {
            <ng-container [ngTemplateOutlet]="toolTemplate" [ngTemplateOutletContext]="{ $implicit: item }" />
          }
        </ul>
        <div class="ds-tool-access-map__links" data-side="used" aria-hidden="true">
          @if (links()?.used; as used) {
            <svg>
              <path [attr.d]="used.d" />
              @for (overlay of overlays(); track overlay.id) {
                <path [attr.class]="overlay.className" [attr.d]="overlay.d" />
              }
              @for (overlay of overlays(); track overlay.id) {
                @if (overlay.dot; as dot) {
                  <circle [attr.cx]="dot[0]" [attr.cy]="dot[1]" r="3.5" />
                }
              }
            </svg>
          }
        </div>
        <div class="ds-tool-access-map__agent">
          <div class="ds-tool-access-map__agent-head">
            <span class="ds-tool-access-map__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(agent.icon ?? '') ?? null" /></span>
            <span class="ds-tool-access-map__who">
              <span class="ds-tool-access-map__agent-name">{{ agent.name }}</span>
              @if (agent.model) {
                <span>{{ agent.model }}</span>
              }
            </span>
            @if (agent.status === 'running') {
              <span dsSpinner [label]="t().status.running"></span>
            } @else {
              <span [class]="'ds-tool-access-map__status ds-tool-access-map__status--' + agent.status" role="img" [attr.aria-label]="t().status[agent.status]"
                >@if (agent.status === 'done') {${riCheckLineHidden}} @else if (agent.status === 'failed') {${riCloseLineHidden}}</span
              >
            }
          </div>
          <p class="ds-tool-access-map__task">{{ agent.task }}</p>
        </div>
        <div class="ds-tool-access-map__links" data-side="unused" aria-hidden="true">
          @if (links()?.unused; as unused) {
            <svg>
              <path [attr.d]="unused.d" />
              @if (unused.dashed) {
                <path class="ds-tool-access-map__dashed" [attr.d]="unused.dashed" />
              }
            </svg>
          }
        </div>
        <ul class="ds-tool-access-map__unused" [attr.aria-label]="t().other">
          @for (item of sides().unused; track item.id) {
            <ng-container [ngTemplateOutlet]="toolTemplate" [ngTemplateOutletContext]="{ $implicit: item }" />
          }
        </ul>
      </div>
    }
  `,
})
export class DsToolAccessMap {
  /** The agents to switch between, each with its tools. */
  readonly agents = input<ToolAccessAgent[]>([]);
  /** The agent shown (an id; the first by default). Two-way: `[(agent)]`. */
  readonly agent = model<string | null>(null);
  /** The tool opened to its calls (an id), or null. Two-way: `[(openTool)]`. */
  readonly openTool = model<string | null>(null);
  readonly labels = input<Partial<ToolAccessMapLabels>>({});

  /** Replay last call, with the agent, the tool and the call. */
  readonly replay = output<{ agent: string; tool: string; call: string }>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroy = inject(DestroyRef);
  private readonly id = uniqueId('ds-tool-access-map');
  private readonly iconTemplates = contentChildren(DsToolAccessMapIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<ToolAccessMapLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, status: { ...LABELS.status, ...labels.status } };
  });
  protected readonly current = computed(() => this.agents().find((a) => a.id === this.agent()) ?? this.agents()[0] ?? null);
  private readonly tools = computed(() => this.current()?.tools ?? []);
  protected readonly sides = computed(() => toolAccessSides(this.tools()));
  protected readonly totals = computed(() => toolAccessTotals(this.tools()));

  protected readonly links = signal<ToolAccessLinks | null>(null);
  protected readonly overlays = computed(() => {
    const used = this.links()?.used;
    if (!used) return [];
    return this.sides().used.flatMap((item, i) => {
      const at = used.at[i];
      if (!item.state || !at) return [];
      return [
        {
          id: item.id,
          className: item.state === 'calling' ? 'ds-tool-access-map__live' : 'ds-tool-access-map__broken',
          d: `M${at[0]} ${at[1]}H${at[0] + 22}`,
          dot: item.state === 'calling' ? ([at[0] + 11, at[1]] as const) : null,
        },
      ];
    });
  });

  constructor() {
    // The links follow the cards' sizes, the agent shown and the opened tool.
    afterRenderEffect(() => {
      this.agents();
      this.agent();
      this.openTool();
      this.measure();
    });
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(this.host);
      this.destroy.onDestroy(() => observer.disconnect());
    });
  }

  private measure() {
    const map = this.host.querySelector('.ds-tool-access-map__map');
    if (!map) {
      if (this.links() !== null) this.links.set(null);
      return;
    }
    const card = (tool: string) => map.querySelector(`[data-tool="${CSS.escape(tool)}"]`);
    const sides = this.sides();
    const next = measureToolAccessLinks(
      { used: map.querySelector('[data-side="used"]'), unused: map.querySelector('[data-side="unused"]') },
      map.querySelector('.ds-tool-access-map__agent'),
      sides.used.map((tool) => card(tool.id)).filter((x): x is Element => x !== null),
      sides.unused.flatMap((tool) => {
        const found = card(tool.id);
        return found ? [{ el: found, denied: tool.access === 'denied' }] : [];
      }),
    );
    if (!sameToolAccessLinks(this.links(), next)) this.links.set(next);
  }

  protected setAgent(value: string | string[]) {
    if (typeof value === 'string' && value) this.agent.set(value);
  }

  protected canOpen(item: ToolAccessTool) {
    return item.access !== 'denied' && (item.log?.length ?? 0) > 0;
  }

  protected isOpen(item: ToolAccessTool) {
    return this.canOpen(item) && this.openTool() === item.id;
  }

  protected toolClass(item: ToolAccessTool) {
    return ['ds-tool-access-map__tool', item.state && `ds-tool-access-map__tool--${item.state}`, item.access === 'denied' && 'ds-tool-access-map__tool--denied', this.isOpen(item) && 'ds-tool-access-map__tool--open']
      .filter(Boolean)
      .join(' ');
  }

  protected note(item: ToolAccessTool) {
    const t = this.t();
    if (item.access === 'denied') return t.noAccess;
    if (item.state === 'calling') return t.callingNow;
    if (item.state === 'failed' && item.error) return item.error;
    if (item.calls && item.lastCall) return t.lastCall(item.lastCall);
    return t.notUsed;
  }

  protected detailId(tool: string) {
    return `${this.id}-calls-${tool}`;
  }

  protected replayLast(item: ToolAccessTool) {
    const agent = this.current();
    const last = item.log?.[item.log.length - 1];
    if (agent && last) this.replay.emit({ agent: agent.id, tool: item.id, call: last.id });
  }
}
