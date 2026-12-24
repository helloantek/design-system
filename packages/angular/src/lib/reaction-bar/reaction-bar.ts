import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, booleanAttribute, computed, contentChildren, inject, input, output } from '@angular/core';
import { formatCount } from '@helloantek/ds-core';
import { riSendPlaneLine } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-reaction-bar*); this component renders ds-react's ReactionBar markup.

/** One reaction: a Toggle with its icon (a `dsReactionIcon` template) and how many gave it. */
export interface Reaction {
  id: string;
  /** What the reaction is, for screen readers: "Like". */
  label: string;
  count: number;
  /** You gave it. */
  pressed?: boolean;
}

export interface ReactionBarLabels {
  /** The name of a reaction with its count: "Like, 24". */
  reaction: (label: string, count: string) => string;
  share: string;
  bar: string;
}

const LABELS: ReactionBarLabels = {
  reaction: (label, count) => `${label}, ${count}`,
  share: 'Share',
  bar: 'Reactions',
};

/**
 * A reaction's 24 px icon in `currentColor` (drawn at 17 px); the template gets `pressed`, to fill the heart:
 * `<ng-template dsReactionIcon="like" let-pressed>…</ng-template>`.
 */
@Directive({ selector: 'ng-template[dsReactionIcon]' })
export class DsReactionIcon {
  /** The `id` of the reaction it belongs to. */
  readonly reaction = input.required<string>({ alias: 'dsReactionIcon' });
  readonly template = inject<TemplateRef<{ $implicit: boolean }>>(TemplateRef);
}

/**
 * Figma pattern "Reaction Bar" on a native `<div>`: the reactions under a post or message, each a small Toggle with
 * its count, pressed when you gave it (`(toggle)` with its id; `toggleReaction` from `@helloantek/ds-core` flips
 * it), and Share at the end (`shareable`, `(share)`). Counts are shortened (1200 → 1.2k); `compact` drops the
 * borders for a dense feed.
 *
 *     <div dsReactionBar [reactions]="reactions" (toggle)="toggle($event)" (share)="share()">
 *       <ng-template dsReactionIcon="like" let-pressed>…</ng-template>
 *     </div>
 */
@Component({
  selector: 'div[dsReactionBar]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: {
    role: 'group',
    class: 'ds-reaction-bar',
    '[class.ds-reaction-bar--compact]': 'compact()',
    '[attr.aria-label]': 't().bar',
    '[attr.reactions]': 'null',
    '[attr.shareable]': 'null',
    '[attr.compact]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @for (r of reactions(); track r.id) {
      <button
        type="button"
        [attr.aria-pressed]="!!r.pressed"
        [class]="toggleClass()"
        [attr.aria-label]="t().reaction(r.label, count(r.count))"
        (click)="toggle.emit(r.id)"
      >
        @if (icons().get(r.id); as icon) {
          <span class="ds-toggle__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon" [ngTemplateOutletContext]="{ $implicit: !!r.pressed }" /></span>
        }
        <span class="ds-toggle__label">{{ count(r.count) }}</span>
      </button>
    }
    @if (shareable()) {
      <button type="button" [class]="shareClass()" [attr.aria-label]="t().share" (click)="share.emit()">
        <span class="ds-toggle__icon" aria-hidden="true">${riSendPlaneLine}</span>
      </button>
    }
  `,
})
export class DsReactionBar {
  readonly reactions = input.required<Reaction[]>();
  /** Shows Share at the end of the bar; it emits `(share)`. */
  readonly shareable = input(true, { transform: booleanAttribute });
  /** Figma's Compact: borderless toggles close together, for a dense feed. */
  readonly compact = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<ReactionBarLabels>>({});

  /** A reaction was pressed: give it or take it back. */
  readonly toggle = output<string>();
  readonly share = output<void>();

  protected readonly t = computed<ReactionBarLabels>(() => ({ ...LABELS, ...this.labels() }));
  private readonly iconTemplates = contentChildren(DsReactionIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.reaction(), icon.template])));
  protected readonly toggleClass = computed(() => (this.compact() ? 'ds-toggle ds-toggle--size-sm' : 'ds-toggle ds-toggle--outline ds-toggle--size-sm'));
  protected readonly shareClass = computed(() => `${this.toggleClass()} ds-reaction-bar__share`);
  protected readonly count = formatCount;
}
