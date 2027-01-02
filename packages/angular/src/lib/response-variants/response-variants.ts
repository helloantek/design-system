import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, Injector, TemplateRef, afterNextRender, computed, contentChild, inject, input, model } from '@angular/core';
import { variantsReady, type VariantState } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsSpinner } from '../spinner/spinner';
import { DsLeadingIcon } from '../slots/slots';
import { riArrowGoBackLineLead } from '../internal/remix';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-response-variants*); this component renders ds-react's
// ResponseVariants markup and behaviour. Writing the answers is yours: pass each one's state as it changes.

export type { VariantState };

export interface ResponseVariant {
  id: string;
  /** What it is doing: thinking (no text yet), writing (text arrives) or done. */
  state: VariantState;
  /** The answer so far. */
  text?: string;
}

export interface ResponseVariantsLabels {
  question: string;
  hint: string;
  response: (n: number) => string;
  thinking: string;
  writing: string;
  prefer: string;
  kept: (kept: string, folded: string) => string;
  undo: string;
}

/** The kept answer's green check, as @remixicon/react renders it with a class. */
const CHECK = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" aria-hidden="true" class="remixicon ds-response-variants__check"><path d="M9.9997 15.1709L19.1921 5.97852L20.6063 7.39273L9.9997 17.9993L3.63574 11.6354L5.04996 10.2212L9.9997 15.1709Z"></path></svg>';

const LABELS: ResponseVariantsLabels = {
  question: 'Which response is better?',
  hint: 'Pick one to keep it in the chat.',
  response: (n) => `Response ${n}`,
  thinking: 'Thinking…',
  writing: 'Writing…',
  prefer: 'I prefer this',
  kept: (kept, folded) => `You kept ${kept}. ${folded} is folded away.`,
  undo: 'Undo',
};

/** The assistant's 16 px logo (shown by the question, then by the kept answer): `<ng-template dsResponseVariantsIcon><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsResponseVariantsIcon]' })
export class DsResponseVariantsIcon {
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Response Variants" on a native `<section>`: two answers to the same message side by side under
 * "Which response is better?". The pick waits until both are written; "I prefer this" keeps one in the chat and folds
 * the other away (`[(picked)]`), Undo brings both back. In a narrow container the answers stack.
 *
 *     <section dsResponseVariants message="How should we change our daily standup?" [variants]="variants" assistant="Claude" [(picked)]="kept">
 *       <ng-template dsResponseVariantsIcon><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsResponseVariants]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsSpinner, DsLeadingIcon, NgTemplateOutlet],
  host: {
    class: 'ds-response-variants',
    '[attr.aria-labelledby]': 'id + "-q"',
    '[attr.message]': 'null',
    '[attr.variants]': 'null',
    '[attr.picked]': 'null',
    '[attr.assistant]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-response-variants__message">
      <p class="ds-response-variants__bubble">{{ message() }}</p>
    </div>
    @if (kept(); as kept) {
      <div class="ds-response-variants__answer">
        <div [id]="id + '-q'" class="ds-response-variants__assistant">
          @if (icon(); as icon) {
            <span class="ds-response-variants__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon.template" /></span>
          }
          {{ assistant() }}
        </div>
        <div class="ds-response-variants__text">{{ kept.variant.text }}</div>
      </div>
      <div class="ds-response-variants__folded" role="status">
        ${CHECK}
        <span class="ds-response-variants__folded-text">{{ keptText() }}</span>
        <button dsButton variant="ghost" size="xs" class="ds-response-variants__undo" (click)="undo(kept.variant.id)">${riArrowGoBackLineLead}{{ t().undo }}</button>
      </div>
    } @else {
      <div class="ds-response-variants__question">
        @if (icon(); as icon) {
          <span class="ds-response-variants__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon.template" /></span>
        }
        <div class="ds-response-variants__question-text">
          <h3 [id]="id + '-q'" class="ds-response-variants__title">{{ t().question }}</h3>
          <p class="ds-response-variants__hint">{{ t().hint }}</p>
        </div>
      </div>
      <div class="ds-response-variants__variants">
        @for (v of variants(); track v.id; let i = $index) {
          <section [attr.data-variant]="v.id" [attr.aria-labelledby]="id + '-v' + i" [attr.aria-busy]="v.state !== 'done' || null" class="ds-response-variants__variant">
            <h4 [id]="id + '-v' + i" class="ds-response-variants__label">{{ t().response(i + 1) }}</h4>
            @if (v.state !== 'done') {
              <div class="ds-response-variants__state"><span dsSpinner decorative></span>{{ v.state === 'thinking' ? t().thinking : t().writing }}</div>
            }
            @if (v.state !== 'thinking' && v.text !== undefined) {
              <div class="ds-response-variants__text">{{ v.text }}</div>
            }
            <span class="ds-response-variants__push" aria-hidden="true"></span>
            <button dsButton variant="outline" size="xs" class="ds-response-variants__prefer" [disabled]="!ready()" (click)="pick(v.id)">{{ t().prefer }}</button>
          </section>
        }
      </div>
    }
  `,
})
export class DsResponseVariants {
  /** The message both answers reply to. */
  readonly message = input.required<string>();
  /** The answers, usually two. */
  readonly variants = input.required<ResponseVariant[]>();
  /** The kept answer; `null` is undecided. Two-way: `[(picked)]`. */
  readonly picked = model<string | null>(null);
  /** The assistant's name above the kept answer: "Claude". */
  readonly assistant = input.required<string>();
  readonly labels = input<Partial<ResponseVariantsLabels>>({});

  protected readonly id = uniqueId('ds-response-variants');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly icon = contentChild(DsResponseVariantsIcon);
  protected readonly ready = computed(() => variantsReady(this.variants().map((v) => v.state)));
  protected readonly kept = computed(() => {
    const picked = this.picked();
    const index = picked === null ? -1 : this.variants().findIndex((v) => v.id === picked);
    return index === -1 ? null : { index, variant: this.variants()[index] };
  });
  protected readonly keptText = computed(() => {
    const kept = this.kept();
    if (!kept) return '';
    const t = this.t();
    const folded = this.variants()
      .map((_, i) => t.response(i + 1))
      .filter((_, i) => i !== kept.index)
      .join(', ');
    return t.kept(t.response(kept.index + 1), folded);
  });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  private refocus(selector: string) {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }

  protected pick(variant: string) {
    this.picked.set(variant);
    this.refocus('.ds-response-variants__undo');
  }

  protected undo(variant: string) {
    this.picked.set(null);
    this.refocus(`[data-variant="${CSS.escape(variant)}"] .ds-response-variants__prefer`);
  }
}
