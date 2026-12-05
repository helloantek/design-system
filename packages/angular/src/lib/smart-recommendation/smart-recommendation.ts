import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, input, model, output } from '@angular/core';
import { markTerm, type SignalLevel } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsDropdownMenu, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { DsLeadingIcon } from '../slots/slots';
import { uniqueId } from '../internal/ids';
import { riArrowGoBackLineLead, riArrowUpDownLineLead, riCheckLineHidden, riSparkling2FillHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-smart-recommendation* and ds-signal*); this component renders
// ds-react's SmartRecommendation markup.

export type { SignalLevel };

/** One option the card can recommend, or switch to. */
export interface SmartRecommendationOption {
  value: string;
  /** Its name: "Team plan". Also on Accept and in the menu. */
  label: string;
  /** Why: "Acme used 9 to 11 seats every month this year – moving to Team plan saves about €96 a year." The first mention of `label` stands out. */
  reason: string;
  /** How sure the suggestion is. */
  signal: SignalLevel;
}

export interface SmartRecommendationLabels {
  title: string;
  alternatives: string;
  recommended: string;
  undo: string;
  accept: (label: string) => string;
  accepted: (label: string) => string;
  signal: Record<SignalLevel, string>;
}

const LABELS: SmartRecommendationLabels = {
  title: 'Smart recommendation',
  alternatives: 'Alternatives',
  recommended: 'Recommended',
  undo: 'Undo',
  accept: (label) => `Accept ${label}`,
  accepted: (label) => `${label} accepted`,
  signal: { strong: 'Strong signal', fair: 'Fair signal', weak: 'Weak signal' },
};

const BARS = '<span class="ds-signal__bar"></span><span class="ds-signal__bar"></span><span class="ds-signal__bar"></span>';

/**
 * Figma pattern "Smart Recommendation" on a native `<section>`: a suggestion card with a confidence signal,
 * alternatives to switch to and Accept with Undo. The reason names the option it recommends; the signal is written out
 * in words next to its bars; Alternatives opens a menu of radio items, each with its own signal; Accept turns into a
 * confirmation with Undo; the heading folds the card.
 *
 *     <section dsSmartRecommendation [options]="plans" (accept)="switchTo($event)" (undo)="switchBack($event)"></section>
 */
@Component({
  selector: 'section[dsSmartRecommendation]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsDropdownMenu, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownMenuTrigger, DsLeadingIcon],
  host: {
    '[class]': "'ds-smart-recommendation' + (open() ? '' : ' ds-smart-recommendation--folded')",
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.title]': 'null',
    '[attr.options]': 'null',
    '[attr.recommended]': 'null',
    '[attr.value]': 'null',
    '[attr.accepted]': 'null',
    '[attr.open]': 'null',
    '[attr.menuOpen]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <h3 class="ds-smart-recommendation__heading" [id]="id + '-title'">
      <button type="button" class="ds-smart-recommendation__toggle" [attr.aria-expanded]="open()" [attr.aria-controls]="id + '-body'" (click)="open.set(!open())">${riSparkling2FillHidden}{{ title() ?? t().title }}</button>
    </h3>
    @if (option(); as o) {
      <div class="ds-smart-recommendation__body" [id]="id + '-body'" [hidden]="!open()">
        <p class="ds-smart-recommendation__reason">{{ reason()[0] }}@if (reason()[1]) {<strong>{{ reason()[1] }}</strong>}{{ reason()[2] }}</p>
        <div class="ds-smart-recommendation__separator"></div>
        <div class="ds-smart-recommendation__footer">
          <span class="ds-smart-recommendation__signal"><span [class]="'ds-signal ds-signal--' + o.signal" aria-hidden="true">${BARS}</span>{{ t().signal[o.signal] }}</span>
          @if (accepted()) {
            <span class="ds-smart-recommendation__accepted" role="status">${riCheckLineHidden}{{ t().accepted(o.label) }}</span>
            <button dsButton variant="outline" size="sm" (click)="setAccepted(false)">${riArrowGoBackLineLead}{{ t().undo }}</button>
          } @else {
            <div dsDropdownMenu align="end" menuClass="ds-smart-recommendation__menu" [(open)]="menuOpen">
              <button dsButton dsDropdownMenuTrigger variant="outline" size="sm">${riArrowUpDownLineLead}{{ t().alternatives }}</button>
              <div dsDropdownMenuRadioGroup [value]="shown() ?? null" (valueChange)="pick($event)">
                @for (item of options(); track item.value) {
                  <div dsDropdownMenuRadioItem [value]="item.value" [attr.data-option]="item.value">
                    <span class="ds-smart-recommendation__option">{{ item.label }}</span>
                    @if (item.value === best()) {
                      <span dsBadge variant="tint" color="blue">{{ t().recommended }}</span>
                    }
                    <span [class]="'ds-signal ds-signal--' + item.signal + ' ds-signal--toned'" aria-hidden="true">${BARS}</span>
                    <span class="ds-smart-recommendation__hidden">{{ t().signal[item.signal] }}</span>
                  </div>
                }
              </div>
            </div>
            <button dsButton size="sm" (click)="setAccepted(true)">{{ t().accept(o.label) }}</button>
          }
        </div>
      </div>
    }
  `,
})
export class DsSmartRecommendation {
  /** Defaults to "Smart recommendation". */
  readonly title = input<string>();
  readonly options = input<SmartRecommendationOption[]>([]);
  /** The option recommended; by default the first. It carries the Recommended badge in the menu. */
  readonly recommended = input<string>();
  /** The option shown, picked from Alternatives (two-way with `[(value)]`); by default the recommended one. */
  readonly value = model<string>();
  /** Whether the option shown was accepted, two-way with `[(accepted)]`. */
  readonly accepted = model(false);
  /** Unfolded, two-way with `[(open)]`; the heading folds and unfolds the card. */
  readonly open = model(true);
  /** The Alternatives menu, open; two-way with `[(menuOpen)]`. */
  readonly menuOpen = model(false);
  readonly labels = input<Partial<SmartRecommendationLabels>>({});

  /** Accept and Undo, with the option's value. */
  readonly accept = output<string>();
  readonly undo = output<string>();

  protected readonly id = uniqueId('ds-smart-recommendation');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly t = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, signal: { ...LABELS.signal, ...labels.signal } };
  });
  protected readonly best = computed(() => this.recommended() ?? this.options()[0]?.value);
  protected readonly shown = computed(() => this.value() ?? this.best());
  protected readonly option = computed(() => this.options().find((o) => o.value === this.shown()) ?? this.options()[0]);
  protected readonly reason = computed(() => {
    const o = this.option();
    return o ? markTerm(o.reason, o.label) : (['', '', ''] as const);
  });

  protected pick(next: string | null) {
    if (next === null) return;
    this.value.set(next);
    this.menuOpen.set(false);
    this.focusAfterRender('.ds-smart-recommendation__footer .ds-dropdown > .ds-button');
  }

  protected setAccepted(next: boolean) {
    const o = this.option();
    if (!o) return;
    this.accepted.set(next);
    if (next) this.accept.emit(o.value);
    else this.undo.emit(o.value);
    // Accept and Undo take each other's place: focus follows to the one that appears.
    this.focusAfterRender('.ds-smart-recommendation__footer > .ds-button');
  }

  private focusAfterRender(selector: string) {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }
}
