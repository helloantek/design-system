import { formatClock } from '@helloantek/ds-core';
import { RiErrorWarningLine, RiMicFill, RiMicOffLine, RiRefreshLine, RiStopLine, RiVolumeUpLine } from '@remixicon/react';
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { AIChatComposer } from '../AIChatComposer';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-voice-input*); this component renders the composer as a talk bar. The
// microphone, the speech recognition and the voice are yours: pass the state, the words and the levels as they change.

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

export interface VoiceInputProps {
  state?: VoiceInputState;
  /** The words heard so far that will not change. */
  transcript?: string;
  /** The newest words, still settling: muted. */
  pending?: string;
  /** How long it has listened, in seconds. */
  seconds?: number;
  /** The waveform's levels, 0–1 (default: Figma's sample). */
  levels?: readonly number[];
  /** While speaking: how far the voice is, in seconds. */
  reading?: { at: number; total: number };
  /** The typed message; leave out for uncontrolled. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Start listening: the mic in the composer, or Try again. */
  onStart?: () => void;
  onMutedChange?: (muted: boolean) => void;
  /** Cancel (or Escape): drop what was heard. */
  onCancel?: () => void;
  /** Stop listening: read the last words, then put the transcript in the message. */
  onStop?: () => void;
  /** Send: the transcript while listening, else the typed message (the field then empties). */
  onSubmit?: (value: string) => void;
  /** Stop reading the answer aloud. */
  onStopReading?: () => void;
  /** The last answer, above the composer, and who gave it. */
  message?: ReactNode;
  assistant?: ReactNode;
  /** Its logo, 16 px. */
  assistantIcon?: ReactNode;
  /** The composer's leading button (`+`) and model picker. */
  leading?: ReactNode;
  model?: ReactNode;
  labels?: Partial<VoiceInputLabels>;
  className?: string;
}

/**
 * Figma pattern "Voice Input": speak a message instead of typing it. The composer turns into a talk bar with a live
 * waveform, a timer and the words as they are heard, the newest still muted. Cancel drops it, Stop puts it in the
 * message, Send passes it on; while the answer is read aloud, Stop ends it. Blocked says how to allow the microphone.
 */
export function VoiceInput({ state = 'idle', transcript = '', pending = '', seconds = 0, levels, reading, value: valueProp, defaultValue = '', onValueChange, onStart, onMutedChange, onCancel, onStop, onSubmit, onStopReading, message, assistant, assistantIcon, leading, model, labels, className }: VoiceInputProps) {
  const t = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const root = useRef<HTMLElement>(null);
  const before = useRef(state);
  // Focus follows the bar while it changes, from the first press of the mic until the message is back.
  const following = useRef(false);

  const hearing = state === 'listening' || state === 'muted';
  const voice = hearing || state === 'transcribing';
  const heard = transcript + pending;

  useEffect(() => {
    const was = before.current;
    before.current = state;
    if (was === state || !following.current) return;
    if (hearing && (was === 'listening' || was === 'muted')) return;
    root.current
      ?.querySelector<HTMLElement>(
        hearing ? '.ds-ai-composer__trailing .ds-button' : state === 'transcribing' ? '.ds-ai-composer__leading .ds-button' : state === 'blocked' ? '.ds-voice-input__retry' : '.ds-ai-composer__input',
      )
      ?.focus();
    if (!voice && state !== 'blocked') following.current = false;
  }, [state, hearing, voice]);

  const act = (callback?: () => void) => () => {
    following.current = true;
    callback?.();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !voice) return;
    event.preventDefault();
    act(onCancel)();
  };

  return (
    <section
      ref={root}
      className={['ds-voice-input', `ds-voice-input--${state}`, className].filter(Boolean).join(' ')}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) following.current = false;
      }}
    >
      {(message !== undefined || state === 'speaking') && (
        <div className="ds-voice-input__conversation">
          {assistant !== undefined && (
            <div className="ds-voice-input__assistant">
              {assistantIcon !== undefined && (
                <span className="ds-voice-input__assistant-icon" aria-hidden="true">
                  {assistantIcon}
                </span>
              )}
              {assistant}
            </div>
          )}
          {message !== undefined && <div className="ds-voice-input__message">{message}</div>}
          {state === 'speaking' && (
            <div className="ds-voice-input__speaking">
              <RiVolumeUpLine aria-hidden />
              <span className="ds-voice-input__speaking-text" role="status">
                {t.speaking}
              </span>
              {reading && (
                <span className="ds-voice-input__time">
                  {formatClock(reading.at)} / {formatClock(reading.total)}
                </span>
              )}
              <Button variant="outline" size="xs" leadingIcon={<RiStopLine />} onClick={act(onStopReading)}>
                {t.stopReading}
              </Button>
            </div>
          )}
        </div>
      )}
      {voice && (
        <div className="ds-voice-input__status">
          {hearing ? (
            <button type="button" className="ds-voice-input__mic" aria-label={state === 'muted' ? t.unmute : t.mute} onClick={() => onMutedChange?.(state !== 'muted')}>
              {state === 'muted' ? <RiMicOffLine aria-hidden /> : <RiMicFill aria-hidden />}
            </button>
          ) : (
            <Spinner decorative />
          )}
          <span className="ds-voice-input__label" role="status">
            {state === 'listening' ? t.listening : state === 'muted' ? t.muted : t.transcribing}
          </span>
          <span className="ds-voice-input__time">{formatClock(seconds)}</span>
        </div>
      )}
      {state === 'blocked' && (
        <div className="ds-voice-input__status">
          <RiErrorWarningLine aria-hidden className="ds-voice-input__warning" />
          <span className="ds-voice-input__label" role="alert">
            {t.blocked}
          </span>
          <Button variant="outline" size="xs" leadingIcon={<RiRefreshLine />} className="ds-voice-input__retry" onClick={act(onStart)}>
            {t.retry}
          </Button>
        </div>
      )}
      <AIChatComposer
        variant="docked"
        layout="column"
        state={hearing ? 'recording' : state === 'transcribing' ? 'transcribing' : 'default'}
        placeholder={t.placeholder}
        readOnly={voice}
        value={voice ? heard : value}
        onValueChange={setValue}
        tokens={voice ? [{ start: transcript.length, end: heard.length, tone: 'muted' }] : undefined}
        onSubmit={(text) => {
          following.current = true;
          onSubmit?.(text);
          if (!voice) setValue('');
        }}
        levels={levels}
        dictateLabel={t.talk}
        cancelRecordingLabel={t.cancel}
        stopRecordingLabel={t.stop}
        onDictate={act(onStart)}
        onCancelRecording={act(onCancel)}
        onStopRecording={act(onStop)}
        leading={leading}
        model={model}
      />
    </section>
  );
}
