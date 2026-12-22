import { ChangeDetectionStrategy, Component, Directive, ElementRef, booleanAttribute, computed, inject, input, output, viewChild } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { DsSwitch } from '../switch/switch';

// Styles live in @helloantek/ds-css (classes ds-integration-settings*); this component renders ds-react's
// IntegrationSettings markup and behaviour.

export interface IntegrationSettingsLabels {
  unsaved: string;
  discard: string;
  save: string;
}

const LABELS: IntegrationSettingsLabels = { unsaved: 'Unsaved changes', discard: 'Discard', save: 'Save' };

/** One setting of the card, past a line: `<div dsIntegrationSettingsSection><div dsField …>…</div></div>`. */
@Directive({ selector: 'div[dsIntegrationSettingsSection]', host: { class: 'ds-integration-settings__section' } })
export class DsIntegrationSettingsSection {}

/** Figma "Token": a key in a read-only `<ds-input>` with its button (Regenerate) next to it. Goes in a Field. */
@Directive({ selector: 'div[dsIntegrationSettingsKey]', host: { class: 'ds-integration-settings__key' } })
export class DsIntegrationSettingsKey {}

/**
 * Figma pattern "Integration Settings" on a native `<form>`: the settings card of one connected service. Its logo
 * (`dsIcon`), name and when it was connected, with a switch that pauses it, and a section per setting. A change
 * (`changed`) brings up a save bar with Discard and Save, a wrong value (`problem`) holds Save back, and a paused
 * service keeps its settings but greys them out (pass `disabled` to the Fields).
 *
 *     <form dsIntegrationSettings heading="Slack workspace" badge="128 channels" status="Connected on March 4, 2026"
 *       [paused]="paused()" (pausedChange)="paused.set($event)" [changed]="changed()" (save)="save()" (discard)="discard()">
 *       <svg dsIcon …></svg>
 *       <div dsIntegrationSettingsSection><div dsField label="Time zone"><ds-select … /></div></div>
 *     </form>
 */
@Component({
  selector: 'form[dsIntegrationSettings]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsSwitch],
  host: {
    class: 'ds-integration-settings',
    '[class.ds-integration-settings--paused]': 'paused()',
    '[attr.aria-labelledby]': 'titleId',
    tabindex: '-1',
    novalidate: '',
    '(submit)': 'submit($event)',
    '[attr.heading]': 'null',
    '[attr.badge]': 'null',
    '[attr.status]': 'null',
    '[attr.paused]': 'null',
    '[attr.changed]': 'null',
    '[attr.problem]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-integration-settings__header">
      <span class="ds-integration-settings__tile" aria-hidden="true"><ng-content select="[dsIcon]" /></span>
      <div class="ds-integration-settings__name">
        <div class="ds-integration-settings__heading">
          <h3 class="ds-integration-settings__title" [id]="titleId">{{ heading() }}</h3>
          @if (badge() !== undefined) {
            <span dsBadge variant="tint" color="neutral">{{ badge() }}</span>
          }
        </div>
        <p class="ds-integration-settings__status">{{ status() }}</p>
      </div>
      <ds-switch [aria-labelledby]="titleId" [checked]="!paused()" (checkedChange)="pausedChange.emit(!$event)" />
    </div>
    <ng-content />
    @if (changed()) {
      <div class="ds-integration-settings__save" #bar>
        <p class="ds-integration-settings__message" role="status">{{ problem() || t().unsaved }}</p>
        <button type="button" dsButton variant="ghost" size="sm" (click)="leaveBar(); discard.emit()">{{ t().discard }}</button>
        <button type="submit" dsButton size="sm" [disabled]="!!problem()">{{ t().save }}</button>
      </div>
    }
  `,
})
export class DsIntegrationSettings {
  /** "Slack workspace" (React's `title`). */
  readonly heading = input.required<string>();
  /** A fact about it, in a Badge: "128 channels". */
  readonly badge = input<string>();
  /** "Connected on March 4, 2026 at 09:12"; paused, what that means ("Paused – nothing is sent to Slack"). */
  readonly status = input.required<string>();
  /** The switch is off. Pass `disabled` to the Fields too: the settings stay, greyed out. */
  readonly paused = input(false, { transform: booleanAttribute });
  /** Something differs from what is saved: shows the save bar. */
  readonly changed = input(false, { transform: booleanAttribute });
  /** A value is wrong: what to do about it ("Fix the address to save"); Save waits. */
  readonly problem = input<string>();
  readonly labels = input<Partial<IntegrationSettingsLabels>>({});

  readonly pausedChange = output<boolean>();
  readonly save = output<void>();
  readonly discard = output<void>();

  protected readonly t = computed<IntegrationSettingsLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly titleId = `${uniqueId('ds-integration-settings')}-title`;
  private readonly host = inject<ElementRef<HTMLFormElement>>(ElementRef);
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');

  // The save bar goes away with its buttons: the focus stays on the card.
  protected leaveBar() {
    if (this.bar()?.nativeElement.contains(document.activeElement)) this.host.nativeElement.focus({ preventScroll: true });
  }

  protected submit(event: Event) {
    event.preventDefault();
    if (!this.changed() || this.problem()) return;
    this.leaveBar();
    this.save.emit();
  }
}
