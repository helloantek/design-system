import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, Injector, afterNextRender, computed, contentChild, inject, input, linkedSignal, model, signal } from '@angular/core';
import { editPin, flyFrom, togglePin, unpin, type ContextPin, type PinFact } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { riPencilLineIcon, riPushpinFill, riPushpinFillIcon, riPushpinFillLead, riPushpinLine, riPushpinLineLead, riUnpinLineIcon } from '../internal/remix';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-pinned-context*); this component renders ds-react's PinnedContext
// markup and behaviour. Finding the facts in a message, and counting the replies that used a pin, is yours.

export type { ContextPin, PinFact };

export interface PinnedContextLabels {
  title: string;
  empty: string;
  /** "used 2×", "not used yet". */
  uses: (n: number) => string;
  edit: (text: string) => string;
  unpin: (text: string) => string;
  field: (text: string) => string;
  facts: string;
  used: string;
  /** Read out after a change. */
  pinnedStatus: (text: string) => string;
  unpinnedStatus: (text: string) => string;
}

const LABELS: PinnedContextLabels = {
  title: 'Pinned',
  empty: 'Nothing pinned yet. Pin a fact from a message and every reply keeps it in mind.',
  uses: (n) => (n === 0 ? 'not used yet' : `used ${n}×`),
  edit: (text) => `Edit ${text}`,
  unpin: (text) => `Unpin ${text}`,
  field: (text) => `Edit ${text}`,
  facts: 'Pin a fact',
  used: 'Used',
  pinnedStatus: (text) => `Pinned: ${text}`,
  unpinnedStatus: (text) => `Unpinned: ${text}`,
};

/** The assistant's 16 px logo: `<svg dsPinnedContextIcon …>`. */
@Directive({ selector: '[dsPinnedContextIcon]' })
export class DsPinnedContextIcon {}

/**
 * Figma pattern "Pinned Context" on a native `<section>`: key facts kept above the conversation so that every reply
 * takes them into account (`[(pins)]`, newest first). A message offers its `facts` as chips; pressing one pins it (it
 * flies up and is lit for a moment), pressing it again unpins. A pin shows how many replies used it and can be edited
 * in place (Enter saves, Esc cancels) or unpinned, which gives the fact back to its message. The answer lists the pins
 * it `used`.
 *
 *     <section dsPinnedContext [message]="message" [facts]="facts" [(pins)]="pins" [answer]="answer" assistant="Claude">
 *       <svg dsPinnedContextIcon …></svg>
 *     </section>
 */
@Component({
  selector: 'section[dsPinnedContext]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsInput, DsIcon, DsLeadingIcon],
  host: {
    class: 'ds-pinned-context',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.pins]': 'null',
    '[attr.message]': 'null',
    '[attr.facts]': 'null',
    '[attr.answer]': 'null',
    '[attr.assistant]': 'null',
    '[attr.used]': 'null',
    '[attr.lit]': 'null',
    '[attr.editing]': 'null',
    '[attr.draft]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-pinned-context__pinned">
      <div class="ds-pinned-context__heading">
        <span class="ds-pinned-context__icon" aria-hidden="true">${riPushpinLine}</span>
        <h2 [id]="id + '-title'" class="ds-pinned-context__title">{{ t().title }}</h2>
        @if (pins().length > 0) {
          <span class="ds-pinned-context__count">{{ pins().length }}</span>
        }
      </div>
      @if (pins().length === 0) {
        <p class="ds-pinned-context__empty">{{ t().empty }}</p>
      } @else {
        <ul class="ds-pinned-context__pins" [attr.aria-labelledby]="id + '-title'">
          @for (pin of pins(); track pin.id) {
            <li [attr.data-pin]="pin.id" class="ds-pinned-context__item">
              @if (editing() === pin.id) {
                <ds-input [aria-label]="t().field(pin.text)" [value]="field() ?? pin.text" (keydown)="fieldKey($event, pin)" (focusout)="editing() === pin.id && finish(pin, $any($event.target).value, false)" />
              } @else {
                <div class="ds-pinned-context__pin" [class.ds-pinned-context__pin--new]="lit() === pin.id">
                  <span class="ds-pinned-context__icon" aria-hidden="true">${riPushpinFill}</span>
                  <span class="ds-pinned-context__text">{{ pin.text }}</span>
                  <span class="ds-pinned-context__uses">{{ t().uses(pin.uses) }}</span>
                  <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().edit(pin.text)" class="ds-pinned-context__edit" (click)="startEdit(pin)">${riPencilLineIcon}</button>
                  <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().unpin(pin.text)" class="ds-pinned-context__unpin" (click)="unpinRow(pin)">${riUnpinLineIcon}</button>
                </div>
              }
            </li>
          }
        </ul>
      }
    </div>
    <div class="ds-pinned-context__messages">
      <div class="ds-pinned-context__message">
        <p class="ds-pinned-context__bubble">{{ message() }}</p>
        @if (facts().length > 0) {
          <div class="ds-pinned-context__facts" role="group" [attr.aria-label]="t().facts">
            @for (fact of facts(); track fact.id) {
              <button dsButton [variant]="isPinned(fact) ? 'secondary' : 'outline'" size="xs" [attr.aria-pressed]="isPinned(fact)" [attr.data-fact]="fact.id" class="ds-pinned-context__fact" (click)="toggle(fact)">
                @if (isPinned(fact)) {
                  ${riPushpinFillLead}
                } @else {
                  ${riPushpinLineLead}
                }
                {{ fact.label }}
              </button>
            }
          </div>
        }
      </div>
      @if (answer() !== undefined) {
        <div class="ds-pinned-context__answer">
          <div class="ds-pinned-context__assistant">
            @if (icon()) {
              <span class="ds-pinned-context__icon" aria-hidden="true"><ng-content select="[dsPinnedContextIcon]" /></span>
            }
            {{ assistant() }}
          </div>
          <div class="ds-pinned-context__reply">{{ answer() }}</div>
          @if (used().length > 0) {
            <div class="ds-pinned-context__used">
              {{ t().used }}
              @for (text of used(); track text) {
                <span dsBadge variant="tint">${riPushpinFillIcon}{{ text }}</span>
              }
            </div>
          }
        </div>
      }
    </div>
    <span class="ds-pinned-context__status" role="status">{{ status() }}</span>
  `,
})
export class DsPinnedContext {
  /** The pins, newest first. Two-way: `[(pins)]`. */
  readonly pins = model<ContextPin[]>([]);
  /** The message, whose `facts` are offered as chips. */
  readonly message = input.required<string>();
  readonly facts = input<PinFact[]>([]);
  readonly answer = input<string>();
  /** The assistant's name over the answer: "Claude". */
  readonly assistant = input.required<string>();
  /** The pins the answer used, as they read then: "Budget is €900". */
  readonly used = input<string[]>([]);
  /** The pin lit as just pinned. */
  readonly lit = model<string | null>(null);
  /** The pin that is a field. */
  readonly editing = model<string | null>(null);
  /** The text in that field when it opens, when it differs from the pin. */
  readonly draft = input<string>();
  readonly labels = input<Partial<PinnedContextLabels>>({});

  protected readonly id = uniqueId('ds-pinned-context');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly icon = contentChild(DsPinnedContextIcon);
  protected readonly field = linkedSignal(() => this.draft());
  protected readonly status = signal('');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  private at(selector: string) {
    return this.host.querySelector<HTMLElement>(selector);
  }

  private pinAt(pin: string) {
    return `[data-pin="${CSS.escape(pin)}"]`;
  }

  private factAt(fact: string) {
    return `[data-fact="${CSS.escape(fact)}"]`;
  }

  // Once the change is drawn: the fact travels from where it was, and focus goes with it.
  private refocus(selector: string) {
    afterNextRender(() => this.at(selector)?.focus(), { injector: this.injector });
  }

  private fly(from: string, to: string) {
    const box = this.at(from)?.getBoundingClientRect();
    if (box) afterNextRender(() => flyFrom(this.at(to), box), { injector: this.injector });
  }

  protected isPinned(fact: PinFact) {
    return this.pins().some((p) => p.id === fact.id);
  }

  private drop(pin: ContextPin) {
    this.fly(`${this.pinAt(pin.id)} .ds-pinned-context__pin`, this.factAt(pin.id));
    this.status.set(this.t().unpinnedStatus(pin.text));
    this.pins.set(unpin(this.pins(), pin.id));
  }

  protected toggle(fact: PinFact) {
    const pin = this.pins().find((p) => p.id === fact.id);
    if (pin) return this.drop(pin);
    this.fly(this.factAt(fact.id), `${this.pinAt(fact.id)} .ds-pinned-context__pin`);
    this.status.set(this.t().pinnedStatus(fact.text ?? fact.label));
    this.lit.set(fact.id);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.lit.set(null), 2000);
    this.pins.set(togglePin(this.pins(), fact));
  }

  protected unpinRow(pin: ContextPin) {
    const pins = this.pins();
    const i = pins.indexOf(pin);
    const next = pins[i + 1] ?? pins[i - 1];
    this.drop(pin);
    this.refocus(this.facts().some((f) => f.id === pin.id) ? this.factAt(pin.id) : next ? `${this.pinAt(next.id)} .ds-pinned-context__unpin` : '.ds-pinned-context__fact');
  }

  protected startEdit(pin: ContextPin) {
    this.editing.set(pin.id);
    this.refocus(`${this.pinAt(pin.id)} input`);
  }

  protected finish(pin: ContextPin, text: string | null, focus: boolean) {
    this.editing.set(null);
    this.field.set(undefined);
    if (focus) this.refocus(`${this.pinAt(pin.id)} .ds-pinned-context__edit`);
    const next = text === null ? this.pins() : editPin(this.pins(), pin.id, text);
    if (next !== this.pins()) this.pins.set(next);
  }

  protected fieldKey(event: KeyboardEvent, pin: ContextPin) {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      this.finish(pin, (event.target as HTMLInputElement).value, true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.finish(pin, null, true);
    }
  }
}
