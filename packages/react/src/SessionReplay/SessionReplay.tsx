import { replayClock, replayFraction, replayMinutes, replayStepAt, replayWait, replayWindow, sliderKeyTarget, type ReplayStepKind } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiHistoryLine, RiPauseLine, RiPlayLine, RiRestartLine, RiSkipBackLine, RiSkipForwardLine, RiTerminalBoxLine } from '@remixicon/react';
import { useEffect, useId, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-session-replay*); this component renders the markup and plays the
// steps. Give it a finished run; nothing is run again.

export type { ReplayStepKind };

/** One step of the finished run. */
export interface ReplayStep {
  id: string;
  /** An LLM call, a tool call, or the end of the run. */
  kind: ReplayStepKind;
  /** A tool's name ("send_email", in mono) or what the model did ("Draft the reminder email"). */
  name: string;
  /** When it started, in seconds from the start of the run. */
  at: number;
  failed?: boolean;
  /** What it returned or wrote, a paragraph each. */
  output?: ReactNode[];
}

export type ReplaySpeed = 1 | 2;

export interface SessionReplayLabels {
  title: string;
  summary: (steps: number, duration: string) => string;
  kind: Record<ReplayStepKind, string>;
  /** The legend's names. */
  legend: { llm: string; tool: string; failed: string };
  /** The marks' names for screen readers. */
  mark: { done: string; failed: string };
  steps: string;
  timeline: string;
  /** What a screen reader hears of the playhead. */
  position: (step: number, count: number, name: string, time: string, failed: boolean) => string;
  step: (step: number, count: number) => string;
  previous: string;
  next: string;
  play: string;
  pause: string;
  replay: string;
  speed: string;
  openLogs: string;
}

const LABELS: SessionReplayLabels = {
  title: 'Replay',
  summary: (steps, duration) => `${steps} steps · ${duration}`,
  kind: { llm: 'LLM', tool: 'Tool', done: 'End' },
  legend: { llm: 'LLM call', tool: 'Tool', failed: 'Failed' },
  mark: { done: 'Done', failed: 'Failed' },
  steps: 'Steps',
  timeline: 'Timeline',
  position: (step, count, name, time, failed) => `Step ${step} of ${count}, ${name}${failed ? ', failed' : ''}, ${time}`,
  step: (step, count) => `Step ${step} of ${count}`,
  previous: 'Previous step',
  next: 'Next step',
  play: 'Play',
  pause: 'Pause',
  replay: 'Replay',
  speed: 'Speed',
  openLogs: 'Open in logs',
};

export interface SessionReplayProps {
  /** The run: "invoice-agent · run 4790 · Dec 24". */
  run?: string;
  steps: ReplayStep[];
  /** How long the run took, in seconds. */
  duration: number;
  /** The step under the playhead, from 0. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  speed?: ReplaySpeed;
  defaultSpeed?: ReplaySpeed;
  onSpeedChange?: (speed: ReplaySpeed) => void;
  /** The longest a step stays while it plays, in seconds at 1× (default 2): long waits of the run are cut short. */
  maxWait?: number;
  /** Shows Open in logs on a failed step. */
  onOpenLogs?: (id: string) => void;
  labels?: Partial<SessionReplayLabels>;
  className?: string;
}

const toneOf = (step: ReplayStep) => (step.failed ? 'failed' : step.kind);

/**
 * A finished run played back step by step: the list of steps beside the output of the one under the playhead, and a
 * timeline with a block per step (LLM calls violet, tools cyan, failures red). Played blocks are thick, the ones to
 * come thin. The timeline is a slider: drag it, or use the arrow keys, Home and End; Space plays and pauses.
 */
export function SessionReplay({ run, steps, duration, step: stepProp, defaultStep = 0, onStepChange, playing: playingProp, defaultPlaying = false, onPlayingChange, speed: speedProp, defaultSpeed = 1, onSpeedChange, maxWait = 2, onOpenLogs, labels, className }: SessionReplayProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const count = steps.length;
  const last = count - 1;
  const [stepState, setStep] = useControlled(stepProp, defaultStep, onStepChange);
  const [playing, setPlaying] = useControlled(playingProp, defaultPlaying, onPlayingChange);
  const [speed, setSpeed] = useControlled<ReplaySpeed>(speedProp, defaultSpeed, onSpeedChange);
  const at = Math.min(last, Math.max(0, stepState));
  const current = steps[at];
  const ended = at === last;
  const from = replayWindow(count, at);
  const dragging = useRef(false);

  const go = (to: number) => {
    const next = Math.min(last, Math.max(0, to));
    if (next !== at) setStep(next);
  };
  const toggle = () => {
    if (!playing && ended) go(0);
    setPlaying(!playing);
  };

  // The latest callbacks, so that a parent's re-render does not start the step's wait again.
  const tick = useRef(() => {});
  useEffect(() => {
    tick.current = () => {
      go(at + 1);
      if (at + 1 >= last) setPlaying(false);
    };
  });
  // The wait depends on the step's times, not on the array: a parent that passes new, equal steps does not restart it.
  const wait = playing && !ended ? replayWait(steps, at, speed, maxWait) : undefined;
  useEffect(() => {
    if (wait === undefined) return;
    const timer = setTimeout(() => tick.current(), wait * 1000);
    return () => clearTimeout(timer);
  }, [wait, at]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      toggle();
      return;
    }
    const to = sliderKeyTarget(event.key, at, { min: 0, max: last, step: 1, rtl: getComputedStyle(event.currentTarget).direction === 'rtl' });
    if (to === undefined) return;
    event.preventDefault();
    go(to);
  };
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientX - box.left) / box.width;
    go(replayStepAt(getComputedStyle(event.currentTarget).direction === 'rtl' ? 1 - fraction : fraction, count));
  };

  return (
    <section aria-labelledby={`${id}-title`} className={['ds-session-replay', className].filter(Boolean).join(' ')}>
      <div className="ds-session-replay__header">
        <RiHistoryLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-session-replay__title">
          {t.title}
        </h3>
        {run !== undefined && <span className="ds-session-replay__run">{run}</span>}
        <span className="ds-session-replay__summary">{t.summary(count, replayMinutes(duration))}</span>
      </div>
      <div className="ds-session-replay__body">
        <div className="ds-session-replay__panes">
          <ol className="ds-session-replay__steps" aria-label={t.steps} start={from + 1}>
            {steps.slice(from, from + 6).map((s, i) => {
              const index = from + i;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-current={index === at ? 'step' : undefined}
                    className={['ds-session-replay__step', `ds-session-replay__step--${toneOf(s)}`, index > at && 'ds-session-replay__step--ahead'].filter(Boolean).join(' ')}
                    onClick={() => go(index)}
                  >
                    <span className="ds-session-replay__dot" aria-hidden />
                    <span className="ds-session-replay__number">{String(index + 1).padStart(2, '0')}</span>
                    <span className="ds-session-replay__name">{s.name}</span>
                    <span className="ds-session-replay__hidden">{s.failed ? t.legend.failed : t.kind[s.kind]}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {/* Read out when you move by hand, quiet while it plays. */}
          <div className={current.failed ? 'ds-session-replay__output ds-session-replay__output--failed' : 'ds-session-replay__output'} aria-live={playing ? 'off' : 'polite'}>
            <div className="ds-session-replay__output-title">
              <span className="ds-session-replay__mark" role="img" aria-label={current.failed ? t.mark.failed : t.mark.done}>
                {current.failed ? <RiCloseLine aria-hidden /> : <RiCheckLine aria-hidden />}
              </span>
              {current.kind !== 'done' && (
                <Badge variant="tint" color={current.kind === 'tool' ? 'cyan' : 'violet'}>
                  {t.kind[current.kind]}
                </Badge>
              )}
              <span className={current.kind === 'tool' ? 'ds-session-replay__what ds-session-replay__what--tool' : 'ds-session-replay__what'}>{current.name}</span>
              <span className="ds-session-replay__at">{replayClock(current.at, true)}</span>
            </div>
            {current.output?.map((text, i) => (
              <p key={i} className="ds-session-replay__text">
                {text}
              </p>
            ))}
          </div>
        </div>
        <div className="ds-session-replay__scrubber">
          <div
            role="slider"
            tabIndex={0}
            aria-label={t.timeline}
            aria-valuemin={1}
            aria-valuemax={count}
            aria-valuenow={at + 1}
            aria-valuetext={t.position(at + 1, count, current.name, replayClock(current.at), !!current.failed)}
            className="ds-session-replay__timeline"
            style={{ '--at': replayFraction(at, count) } as CSSProperties}
            onKeyDown={handleKeyDown}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              dragging.current = true;
              point(event);
            }}
            onPointerMove={(event) => dragging.current && point(event)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            {steps.map((s, i) => (
              <span key={s.id} className={['ds-session-replay__block', `ds-session-replay__block--${toneOf(s)}`, i > at && 'ds-session-replay__block--ahead'].filter(Boolean).join(' ')} />
            ))}
            <span className="ds-session-replay__playhead" />
          </div>
          <div className="ds-session-replay__times">
            <span className="ds-session-replay__now">{replayClock(current.at)}</span>
            {(['llm', 'tool', 'failed'] as const).map((kind) => (
              <span key={kind} className={`ds-session-replay__key ds-session-replay__key--${kind}`}>
                {t.legend[kind]}
              </span>
            ))}
            <span>{replayClock(duration)}</span>
          </div>
        </div>
      </div>
      <div className="ds-session-replay__controls">
        <Button variant="ghost" size="sm" icon={<RiSkipBackLine />} aria-label={t.previous} onClick={() => go(at - 1)} />
        {ended && !playing ? (
          <Button size="sm" leadingIcon={<RiRestartLine />} onClick={toggle}>
            {t.replay}
          </Button>
        ) : (
          <Button size="sm" icon={playing ? <RiPauseLine /> : <RiPlayLine />} aria-label={playing ? t.pause : t.play} onClick={toggle} />
        )}
        <Button variant="ghost" size="sm" icon={<RiSkipForwardLine />} aria-label={t.next} onClick={() => go(at + 1)} />
        <span className="ds-session-replay__position">{t.step(at + 1, count)}</span>
        {current.failed && onOpenLogs && (
          <Button variant="ghost" size="sm" leadingIcon={<RiTerminalBoxLine />} onClick={() => onOpenLogs(current.id)}>
            {t.openLogs}
          </Button>
        )}
        <ToggleGroup type="single" size="sm" aria-label={t.speed} value={String(speed)} onValueChange={(v) => v && setSpeed(Number(v) as ReplaySpeed)}>
          <ToggleGroupItem value="1">1×</ToggleGroupItem>
          <ToggleGroupItem value="2">2×</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </section>
  );
}
