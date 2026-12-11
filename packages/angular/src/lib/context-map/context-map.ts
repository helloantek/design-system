import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  afterNextRender,
  computed,
  contentChildren,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { contextLayout, contextLevel, formatCount } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import {
  riBookOpenLineHidden,
  riChat3LineHidden,
  riCheckLineHidden,
  riErrorWarningLineHidden,
  riFileTextLineHidden,
  riLayoutColumnLineHidden,
  riTerminalBoxLineHidden,
  riToolsLineHidden,
} from '../internal/remix';
import { DsSelect, type SelectOption } from '../select/select';

// Styles live in @helloantek/ds-css (classes ds-context-map*); this component renders ds-react's ContextMap markup.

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
  details?: { label: string; value: string }[];
}

export interface ContextMapAgent {
  id: string;
  name: string;
  /** Its logo: the name of an `<ng-template dsContextMapIcon>`. */
  icon?: string;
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

/** Tokens, with a whole thousand written without its .0 ("18k"). */
const tokens = (value: number) => formatCount(value).replace(/\.0(?=[kM])/, '');
const isSmall = (w: number, h: number) => w < 52 || h < 40;
const showsValue = (w: number, h: number) => h >= (isSmall(w, h) ? 49 : 47);

/** A logo, in `currentColor`: `<ng-template dsContextMapIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsContextMapIcon]' })
export class DsContextMapIcon {
  /** The name agents give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsContextMapIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Context Map" (`<section dsContextMap>`): what fills an agent's context window, as a map of tiles
 * sized by tokens, with the free space dashed. The header shows how full the window is; near the limit a note warns
 * and offers Compact now, after a compaction a green note offers Show before. A tile's tooltip tells what it is.
 *
 *     <section dsContextMap [agents]="agents" [(agent)]="agent" [parts]="parts" [window]="200000" (compact)="compact()">
 *       <ng-template dsContextMapIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsContextMap]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsSelect],
  host: {
    '[class]': "'ds-context-map ds-context-map--' + level()",
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.agents]': 'null',
    '[attr.agent]': 'null',
    '[attr.parts]': 'null',
    '[attr.window]': 'null',
    '[attr.compacted]': 'null',
    '[attr.hovered]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-context-map__header">
      ${riLayoutColumnLineHidden}
      <h3 class="ds-context-map__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (options().length > 0) {
        <span class="ds-context-map__agent"><ds-select size="sm" [options]="options()" [value]="agent() || agents()[0]?.id || ''" (valueChange)="agent.set($any($event))" [aria-label]="t().agent" /></span>
      }
      <span dsBadge variant="tint">{{ count(window()) }}</span>
      <span class="ds-context-map__used">
        <span class="ds-context-map__count">{{ count(layout().used) }}</span>
        <span>/ {{ count(window()) }}</span>
      </span>
      <span dsBadge variant="tint" [color]="level() === 'full' ? 'red' : level() === 'warn' ? 'amber' : 'green'">{{ percent() }}%</span>
    </header>
    @if (compacted() !== undefined) {
      <div class="ds-context-map__banner ds-context-map__banner--compacted" role="status">
        ${riCheckLineHidden}
        <p>{{ compacted() }}</p>
        <button dsButton variant="ghost" size="sm" (click)="showBefore.emit()">{{ t().showBefore }}</button>
      </div>
    } @else if (level() === 'full') {
      <div class="ds-context-map__banner ds-context-map__banner--full" role="status">
        ${riErrorWarningLineHidden}
        <p>{{ t().full }}</p>
        <button dsButton variant="outline" size="sm" (click)="compact.emit()">{{ t().compactNow }}</button>
      </div>
    }
    <div class="ds-context-map__body">
      <div class="ds-context-map__area">
        <ul class="ds-context-map__map" #map [attr.aria-label]="t().map">
          @for (part of parts(); track part.id) {
            @if (layout().tiles[part.id]; as r) {
              <li [attr.data-part]="part.id" [class]="tileClass(part, r)" [style.left.px]="r.x" [style.top.px]="r.y" [style.width.px]="r.w" [style.height.px]="r.h">
                <button
                  type="button"
                  class="ds-context-map__part"
                  [attr.aria-describedby]="hovered() === part.id ? tipId : null"
                  (pointerenter)="hovered.set(part.id)"
                  (pointerleave)="leave(part.id)"
                  (focus)="hovered.set(part.id)"
                  (blur)="leave(part.id)"
                  (keydown.escape)="leave(part.id)"
                >
                  <span class="ds-context-map__name">{{ part.name }}</span>
                  @if (showsValue(r)) {
                    <span class="ds-context-map__value">{{ value(part) }}</span>
                  }
                  <span class="ds-context-map__hidden">{{ kindLabel(part) }}</span>
                </button>
              </li>
            }
          }
          @if (layout().free; as r) {
            <li [class]="'ds-context-map__tile ds-context-map__tile--free' + (small(r) ? ' ds-context-map__tile--small' : '')" [style.left.px]="r.x" [style.top.px]="r.y" [style.width.px]="r.w" [style.height.px]="r.h">
              <span class="ds-context-map__name">{{ t().free }}</span>
              <span class="ds-context-map__value">{{ count(layout().total - layout().used) }}</span>
            </li>
          }
        </ul>
        @if (tip(); as tip) {
          <div class="ds-context-map__tooltip" [id]="tipId" role="tooltip" [style.--tip-x]="tip.x" [style.--tip-y]="tip.y">
            <span [class]="'ds-context-map__tip-head ds-context-map__tip-head--' + tip.part.kind">
              @switch (tip.part.kind) {
                @case ('instructions') {
                  ${riBookOpenLineHidden}
                }
                @case ('tools') {
                  ${riToolsLineHidden}
                }
                @case ('file') {
                  ${riFileTextLineHidden}
                }
                @case ('chat') {
                  ${riChat3LineHidden}
                }
                @default {
                  ${riTerminalBoxLineHidden}
                }
              }
              <span class="ds-context-map__tip-name">{{ tip.part.name }}</span>
            </span>
            <dl class="ds-context-map__tip-rows">
              <div>
                <dt>{{ t().tokens }}</dt>
                <dd>{{ tip.share }}</dd>
              </div>
              @for (line of tip.part.details; track line.label) {
                <div>
                  <dt>{{ line.label }}</dt>
                  <dd>{{ line.value }}</dd>
                </div>
              }
            </dl>
          </div>
        }
      </div>
      <div class="ds-context-map__legend">
        @for (kind of kinds; track kind) {
          <span class="ds-context-map__key"><span [class]="'ds-context-map__swatch ds-context-map__swatch--' + kind"></span>{{ t().kinds[kind] }}</span>
        }
        @if (compacted() === undefined && level() !== 'full') {
          <span class="ds-context-map__threshold">{{ t().compactsAt(round(compactAt() * 100)) }}</span>
        }
      </div>
    </div>
  `,
})
export class DsContextMap {
  /** The agents the switch offers; the map shows `agent`'s window. */
  readonly agents = input<ContextMapAgent[]>([]);
  /** Two-way: `[(agent)]`; the first agent by default. */
  readonly agent = model<string>('');
  readonly parts = input.required<ContextPart[]>();
  /** Tokens the window holds. */
  readonly window = input.required<number>();
  /** Share of the window at which the agent compacts (0–1). */
  readonly compactAt = input(0.95);
  /** After a compaction: what happened ("Compacted at 14:20: …"). Shows a green note with Show before. */
  readonly compacted = input<string>();
  /** The part whose tooltip shows. Two-way: `[(hovered)]`. */
  readonly hovered = model<string | null>(null);
  readonly labels = input<Partial<ContextMapLabels>>({});

  readonly compact = output<void>();
  readonly showBefore = output<void>();

  protected readonly id = uniqueId('ds-context-map');
  protected readonly tipId = `${this.id}-tip`;
  protected readonly kinds = KINDS;
  private readonly map = viewChild<ElementRef<HTMLElement>>('map');
  private readonly destroy = inject(DestroyRef);
  private readonly iconTemplates = contentChildren(DsContextMapIcon);
  private readonly size = signal({ w: 608, h: 232 });

  protected readonly t = computed<ContextMapLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, kinds: { ...LABELS.kinds, ...labels.kinds } };
  });
  protected readonly options = computed<SelectOption[]>(() => {
    const icons = new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template]));
    return this.agents().map((a) => ({ value: a.id, label: a.name, media: a.icon ? icons.get(a.icon) : undefined }));
  });
  protected readonly layout = computed(() => {
    const { w, h } = this.size();
    return contextLayout(
      this.parts().map((part) => ({ id: part.id, tokens: part.tokens, group: part.group ?? part.kind })),
      this.window(),
      w,
      h,
    );
  });
  protected readonly level = computed(() => contextLevel(this.layout().used, this.window(), this.compactAt()));
  protected readonly percent = computed(() => Math.round((this.layout().used / this.window()) * 100));
  protected readonly tip = computed(() => {
    const part = this.parts().find((p) => p.id === this.hovered());
    const r = part && this.layout().tiles[part.id];
    if (!part || !r) return undefined;
    return { part, x: `${r.x + r.w - 23}px`, y: `${r.y + 29}px`, share: this.t().share(tokens(part.tokens), Math.round((part.tokens / this.window()) * 100)) };
  });

  constructor() {
    afterNextRender(() => {
      const el = this.map()?.nativeElement;
      if (!el) return;
      const measure = () => {
        const now = this.size();
        if (now.w !== el.clientWidth || now.h !== el.clientHeight) this.size.set({ w: el.clientWidth, h: el.clientHeight });
      };
      measure();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      this.destroy.onDestroy(() => observer.disconnect());
    });
  }

  protected count(value: number) {
    return tokens(value);
  }

  protected round(value: number) {
    return Math.round(value);
  }

  protected small(r: { w: number; h: number }) {
    return isSmall(r.w, r.h);
  }

  protected showsValue(r: { w: number; h: number }) {
    return showsValue(r.w, r.h);
  }

  protected value(part: ContextPart) {
    return [tokens(part.tokens), part.note].filter(Boolean).join(' · ');
  }

  protected kindLabel(part: ContextPart) {
    return this.t().kinds[part.kind];
  }

  protected tileClass(part: ContextPart, r: { w: number; h: number }) {
    return `ds-context-map__tile ds-context-map__tile--${part.kind}${isSmall(r.w, r.h) ? ' ds-context-map__tile--small' : ''}${this.hovered() === part.id ? ' ds-context-map__tile--hovered' : ''}`;
  }

  protected leave(part: string) {
    if (this.hovered() === part) this.hovered.set(null);
  }
}
