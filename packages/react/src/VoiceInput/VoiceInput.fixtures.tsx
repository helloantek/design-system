import { RiAddLine, RiArrowDownSLine, RiClaudeFill } from '@remixicon/react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../Button';
import { sampleVoice } from '../internal/sampleVoice';
import { VoiceInput, type VoiceInputProps, type VoiceInputState } from './VoiceInput';

// Figma's Voice Input sample (8474:19772): a reminder, spoken.

export const QUESTION = 'Sure. What should the reminder say, and when?';
export const ANSWER = 'Done. I’ll remind you on Thursday at 4:00 PM to send the Q1 plan to Maya.';
export const SPOKEN = 'Remind me on Thursday at 4 PM to send the Q1 plan to Maya';

const shell = {
  assistant: 'Claude',
  assistantIcon: <RiClaudeFill />,
  leading: <Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label="Add files or tools" />,
  model: (
    <Button variant="ghost" size="sm" trailingIcon={<RiArrowDownSLine />}>
      Sonnet 5.6
    </Button>
  ),
};

const MOMENTS: Record<VoiceInputState, Partial<VoiceInputProps>> = {
  idle: {},
  listening: { transcript: 'Remind me on Thursday at 4 PM to send', pending: ' the Q1 plan', seconds: 7 },
  muted: { transcript: 'Remind me on Thursday at 4 PM to send the Q1 plan', seconds: 5 },
  transcribing: { transcript: 'Remind me on Thursday at 4 PM to send the Q1 plan', pending: ' to Maya', seconds: 9 },
  speaking: { message: ANSWER, reading: { at: 4, total: 11 } },
  blocked: {},
};

/** Figma's six states, as they are drawn. */
export function Voice({ moment = 'idle' }: { moment?: VoiceInputState }) {
  return <VoiceInput {...shell} state={moment} message={QUESTION} {...MOMENTS[moment]} />;
}

const WORDS = SPOKEN.split(' ');
const TICK = 100;
/** A new word every 0.4 s; the last two are still settling. */
const heardAt = (ms: number) => Math.min(WORDS.length, Math.floor(ms / 400));

/** A pretend microphone: words arrive one by one, Stop reads the last ones, Send has the answer read aloud. */
export function LiveVoice() {
  const [state, setState] = useState<VoiceInputState>('idle');
  const [ms, setMs] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(64).fill(0));
  const [value, setValue] = useState('');
  const [message, setMessage] = useState(QUESTION);
  const tick = useRef(0);
  const words = heardAt(ms);

  useEffect(() => {
    if (state !== 'listening' && state !== 'speaking') return;
    const timer = setInterval(() => {
      const level = sampleVoice(tick.current++);
      setMs((t) => t + TICK);
      if (state === 'listening') setLevels((l) => [...l.slice(1), level]);
    }, TICK);
    return () => clearInterval(timer);
  }, [state]);
  useEffect(() => {
    if (state !== 'transcribing') return;
    const timer = setTimeout(() => {
      setValue(WORDS.slice(0, words).join(' '));
      setState('idle');
    }, 900);
    return () => clearTimeout(timer);
  }, [state, words]);
  useEffect(() => {
    if (state === 'speaking' && ms >= 11000) setState('idle');
  }, [state, ms]);

  const settled = state === 'muted' ? words : Math.max(0, words - 2);
  return (
    <VoiceInput
      {...shell}
      state={state}
      message={message}
      transcript={WORDS.slice(0, settled).join(' ')}
      pending={settled < words ? `${settled ? ' ' : ''}${WORDS.slice(settled, words).join(' ')}` : ''}
      seconds={Math.floor(ms / 1000)}
      reading={{ at: Math.floor(ms / 1000), total: 11 }}
      levels={levels}
      value={value}
      onValueChange={setValue}
      onStart={() => {
        setMs(0);
        setLevels(Array(64).fill(0));
        setState('listening');
      }}
      onMutedChange={(muted) => setState(muted ? 'muted' : 'listening')}
      onCancel={() => setState('idle')}
      onStop={() => setState('transcribing')}
      onSubmit={() => {
        setMessage(ANSWER);
        setMs(0);
        setState('speaking');
      }}
      onStopReading={() => setState('idle')}
    />
  );
}
