import { RiAddLine, RiArrowDownSLine, RiCalendarLine, RiClaudeFill, RiCodeSSlashLine, RiFileTextLine, RiMailLine } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { Button } from '../Button';
import { WelcomeScreen, type WelcomeStarter } from './WelcomeScreen';

// Figma's Welcome Screen sample (8472:19465): a new chat in the evening.

export const STARTERS: WelcomeStarter[] = [
  { id: 'email', icon: <RiMailLine />, title: 'Reply to an email', description: 'Paste an email and say how you want to answer', prompt: 'Write a short, friendly reply to the email below. Say yes to the meeting, but ask to move it to Thursday afternoon.' },
  { id: 'week', icon: <RiCalendarLine />, title: 'Plan my week', description: 'Turn my calendar and to-dos into a plan', prompt: 'Look at my calendar and to-dos and plan my week: one big thing a day, meetings grouped together, Friday afternoon free.' },
  { id: 'document', icon: <RiFileTextLine />, title: 'Summarize a document', description: 'Drop a PDF and get the key points', prompt: 'Summarize the key points of the PDF I attach, in five bullets, and list any dates or numbers it mentions.' },
  { id: 'code', icon: <RiCodeSSlashLine />, title: 'Explain some code', description: 'Paste a snippet and ask what it does', prompt: 'Explain what the code below does, step by step, and point out anything that could break.' },
];

const EVENING = new Date(2027, 0, 1, 19, 0);

export const leading = (disabled = false) => <Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label="Add files or tools" disabled={disabled} />;
export const model = (disabled = false) => (
  <Button variant="ghost" size="sm" trailingIcon={<RiArrowDownSLine />} disabled={disabled}>
    Sonnet 5.6
  </Button>
);

export type WelcomeScreenMoment = 'empty' | 'picked' | 'ready' | 'paused';

/** Figma's four states, as they are drawn. */
export function Welcome({ moment = 'empty' }: { moment?: WelcomeScreenMoment }) {
  const off = moment === 'paused';
  return (
    <WelcomeScreen
      name="Tomek"
      icon={<RiClaudeFill />}
      now={EVENING}
      starters={STARTERS}
      defaultValue={moment === 'picked' ? 'Summarize the key points of the PDF I' : moment === 'ready' ? STARTERS[2].prompt : ''}
      defaultPicked={moment === 'picked' ? 'document' : null}
      typeMs={moment === 'picked' ? Infinity : undefined}
      paused={off ? 'You’ve used today’s messages. They come back at 6:00 PM.' : undefined}
      leading={leading(off)}
      model={model(off)}
    />
  );
}

/** Pick a card to see its prompt type itself in, then send it: the screen says what was sent and comes back. */
export function LiveWelcome() {
  const [sent, setSent] = useState<string | null>(null);
  const [value, setValue] = useState('');
  useEffect(() => {
    if (sent === null) return;
    const timer = setTimeout(() => setSent(null), 2500);
    return () => clearTimeout(timer);
  }, [sent]);
  return (
    <WelcomeScreen
      name="Tomek"
      icon={<RiClaudeFill />}
      now={EVENING}
      starters={STARTERS}
      value={value}
      onValueChange={setValue}
      onSubmit={(text) => {
        setSent(text);
        setValue('');
      }}
      labels={sent === null ? undefined : { subtitle: 'Sent. Your chat would start here.' }}
      leading={leading()}
      model={model()}
    />
  );
}
