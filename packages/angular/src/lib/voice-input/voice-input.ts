import { ChangeDetectionStrategy, Component, Directive, ElementRef, afterRenderEffect, computed, contentChildren, inject, input, model, numberAttribute, output } from '@angular/core';
import { COMPOSER_COMMANDS, formatClock, type ComposerTokens } from '@helloantek/ds-core';
import { DsAIChatComposer, DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { DsButton } from '../button/button';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { riMicFillHidden, riMicOffLineHidden, riRefreshLineLead, riStopLineLead, riVolumeUpLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-voice-input*); this component renders ds-react's VoiceInput markup and
// behaviour: the composer as a talk bar. The microphone, the speech recognition and the voice are yours: pass the
// state, the words and the levels as they change.

/** `idle`, `listening`, `muted` (the mic is off, the words stay), `transcribing` after Stop, `speaking` (the answer is read aloud), `blocked` (no microphone access). */
export type VoiceInputState = 'idle' | 'listening' | 'muted' | 'transcribing' | 'speaking' | 'blocked';

export interface VoiceInputLabels {
  placeholder: string;
  talk: string;
  listening: string;
  muted: string;
  mute: string;
  unmute: string;
  transcribing: string;
  speaking: string;
  stopReading: string;
  blocked: string;
  retry: string;
  cancel: string;
  stop: string;
}

/** The warning of Blocked, as @remixicon/react renders it with a class. */
const WARNING = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" aria-hidden="true" class="remixicon ds-voice-input__warning"><path d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM11 15H13V17H11V15ZM11 7H13V13H11V7Z"></path></svg>';

const LABELS: VoiceInputLabels = {
  placeholder: 'Message, or tap the mic to talk',
  talk: 'Talk',
  listening: 'Listening',
  muted: 'Mic is off',
  mute: 'Turn the mic off',
  unmute: 'Turn the mic on',
  transcribing: 'Transcribing',
  speaking: 'Reading the answer aloud',
  stopReading: 'Stop',
  blocked: 'Microphone blocked. Allow it in the browser’s site settings.',
  retry: 'Try again',
  cancel: 'Cancel recording',
  stop: 'Stop recording',
};

/** The assistant's logo above the answer, 16 px: `<svg dsVoiceInputIcon …></svg>`. */
@Directive({ selector: '[dsVoiceInputIcon]' })
export class DsVoiceInputIcon {}

/**
 * Figma pattern "Voice Input" on a native `<section>`: speak a message instead of typing it. The composer turns into a
 * talk bar with a live waveform, a timer and the words as they are heard, the newest still muted. Cancel drops it, Stop
 * puts it in the message, Send passes it on; while the answer is read aloud, Stop ends it. Blocked says how to allow
 * the microphone. The leading button and the model picker are content, as in the AI Chat Composer.
 *
 *     <section dsVoiceInput [state]="state()" [transcript]="heard()" [pending]="newest()" [seconds]="seconds()" [levels]="levels()"
 *              (start)="listen()" (mutedChange)="mute($event)" (cancel)="drop()" (stop)="finish()" (submit)="send($event)">
 *       <svg dsVoiceInputIcon …></svg><button dsButton dsComposerLeading …></button>
 *     </section>
 */
@Component({
  selector: 'section[dsVoiceInput]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAIChatComposer, DsComposerLeading, DsComposerModel, DsButton, DsLeadingIcon, DsSpinner],
  host: {
    '[class]': '"ds-voice-input ds-voice-input--" + state()',
    '(keydown)': 'onKeyDown($event)',
    '(focusout)': 'onFocusOut($event)',
    '[attr.state]': 'null',
    '[attr.transcript]': 'null',
    '[attr.pending]': 'null',
    '[attr.seconds]': 'null',
    '[attr.levels]': 'null',
    '[attr.reading]': 'null',
    '[attr.value]': 'null',
    '[attr.message]': 'null',
    '[attr.assistant]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (message() !== undefined || state() === 'speaking') {
      <div class="ds-voice-input__conversation">
        @if (assistant() !== undefined) {
          <div class="ds-voice-input__assistant">
            @if (icon().length) {
              <span class="ds-voice-input__assistant-icon" aria-hidden="true"><ng-content select="[dsVoiceInputIcon]" /></span>
            }
            {{ assistant() }}
          </div>
        }
        @if (message() !== undefined) {
          <div class="ds-voice-input__message">{{ message() }}</div>
        }
        @if (state() === 'speaking') {
          <div class="ds-voice-input__speaking">
            ${riVolumeUpLineHidden}
            <span class="ds-voice-input__speaking-text" role="status">{{ t().speaking }}</span>
            @if (reading(); as reading) {
              <span class="ds-voice-input__time">{{ clock(reading.at) }} / {{ clock(reading.total) }}</span>
            }
            <button dsButton variant="outline" size="xs" (click)="following = true; stopReading.emit()">${riStopLineLead}{{ t().stopReading }}</button>
          </div>
        }
      </div>
    }
    @if (voice()) {
      <div class="ds-voice-input__status">
        @if (hearing()) {
          <button type="button" class="ds-voice-input__mic" [attr.aria-label]="state() === 'muted' ? t().unmute : t().mute" (click)="mutedChange.emit(state() !== 'muted')">
            @if (state() === 'muted') {
              ${riMicOffLineHidden}
            } @else {
              ${riMicFillHidden}
            }
          </button>
        } @else {
          <span dsSpinner decorative></span>
        }
        <span class="ds-voice-input__label" role="status">{{ state() === 'listening' ? t().listening : state() === 'muted' ? t().muted : t().transcribing }}</span>
        <span class="ds-voice-input__time">{{ clock(seconds()) }}</span>
      </div>
    }
    @if (state() === 'blocked') {
      <div class="ds-voice-input__status">
        ${WARNING}
        <span class="ds-voice-input__label" role="alert">{{ t().blocked }}</span>
        <button dsButton variant="outline" size="xs" class="ds-voice-input__retry" (click)="following = true; start.emit()">${riRefreshLineLead}{{ t().retry }}</button>
      </div>
    }
    <div
      dsAIChatComposer
      variant="docked"
      layout="column"
      [state]="hearing() ? 'recording' : state() === 'transcribing' ? 'transcribing' : 'default'"
      [placeholder]="t().placeholder"
      [readOnly]="voice()"
      [value]="voice() ? heard() : value()"
      (valueChange)="value.set($event)"
      [tokens]="tokens()"
      [levels]="levels()"
      [labels]="{ dictate: t().talk, cancelRecording: t().cancel, stopRecording: t().stop }"
      (submit)="send($event)"
      (dictate)="following = true; start.emit()"
      (cancelRecording)="following = true; cancel.emit()"
      (stopRecording)="following = true; stop.emit()"
    >
      <ng-content select="[dsComposerLeading]" ngProjectAs="[dsComposerLeading]" />
      <ng-content select="[dsComposerModel]" ngProjectAs="[dsComposerModel]" />
    </div>
  `,
})
export class DsVoiceInput {
  readonly state = input<VoiceInputState>('idle');
  /** The words heard so far that will not change. */
  readonly transcript = input('');
  /** The newest words, still settling: muted. */
  readonly pending = input('');
  /** How long it has listened, in seconds. */
  readonly seconds = input(0, { transform: numberAttribute });
  /** The waveform's levels, 0–1 (default: Figma's sample). */
  readonly levels = input<readonly number[] | undefined>(undefined);
  /** While speaking: how far the voice is, in seconds. */
  readonly reading = input<{ at: number; total: number }>();
  /** The typed message. Two-way: `[(value)]`. */
  readonly value = model('');
  /** The last answer, above the composer, and who gave it. */
  readonly message = input<string>();
  readonly assistant = input<string>();
  readonly labels = input<Partial<VoiceInputLabels>>({});

  /** Start listening: the mic in the composer, or Try again. */
  readonly start = output<void>();
  readonly mutedChange = output<boolean>();
  /** Cancel (or Escape): drop what was heard. */
  readonly cancel = output<void>();
  /** Stop listening: read the last words, then put the transcript in the message. */
  readonly stop = output<void>();
  /** Send: the transcript while listening, else the typed message (the field then empties). */
  readonly submit = output<string>();
  /** Stop reading the answer aloud. */
  readonly stopReading = output<void>();

  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly icon = contentChildren(DsVoiceInputIcon);
  protected readonly hearing = computed(() => this.state() === 'listening' || this.state() === 'muted');
  protected readonly voice = computed(() => this.hearing() || this.state() === 'transcribing');
  protected readonly heard = computed(() => this.transcript() + this.pending());
  protected readonly tokens = computed<ComposerTokens>(() => (this.voice() ? [{ start: this.transcript().length, end: this.heard().length, tone: 'muted' }] : COMPOSER_COMMANDS));
  protected readonly clock = formatClock;
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  // Focus follows the bar while it changes, from the first press of the mic until the message is back.
  protected following = false;
  private before: VoiceInputState | null = null;

  constructor() {
    afterRenderEffect(() => {
      const state = this.state();
      const was = this.before;
      this.before = state;
      if (was === null || was === state || !this.following) return;
      const hearing = this.hearing();
      if (hearing && (was === 'listening' || was === 'muted')) return;
      this.host
        .querySelector<HTMLElement>(
          hearing ? '.ds-ai-composer__trailing .ds-button' : state === 'transcribing' ? '.ds-ai-composer__leading .ds-button' : state === 'blocked' ? '.ds-voice-input__retry' : '.ds-ai-composer__input',
        )
        ?.focus();
      if (!this.voice() && state !== 'blocked') this.following = false;
    });
  }

  protected send(text: string) {
    this.following = true;
    const voice = this.voice();
    this.submit.emit(text);
    if (!voice) this.value.set('');
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !this.voice()) return;
    event.preventDefault();
    this.following = true;
    this.cancel.emit();
  }

  protected onFocusOut(event: FocusEvent) {
    if (event.relatedTarget && !this.host.contains(event.relatedTarget as Node)) this.following = false;
  }
}
