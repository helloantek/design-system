import { RiAddLine, RiArrowDownSLine, RiClaudeFill, RiFilePdf2Line } from '@remixicon/react';
import { useState, type CSSProperties } from 'react';
import { Button } from '../Button';
import { MentionMenu, type MentionItem } from './MentionMenu';

// Figma's Mention Menu sample (8473:19581): sharing a finished research from the composer.

export const ITEMS: MentionItem[] = [
  { id: 'maya', kind: 'person', name: 'Maya Chen', initials: 'MC', hint: 'Design · online' },
  { id: 'marek', kind: 'person', name: 'Marek Nowak', initials: 'MN', hint: 'Engineering' },
  { id: 'market', kind: 'agent', name: 'Market research', hint: 'Agent · reads the web' },
  { id: 'mail', kind: 'agent', name: 'Mail agent', hint: 'Agent · drafts and sends' },
  { id: 'q1', kind: 'file', name: 'Q1-research.pdf', icon: <RiFilePdf2Line />, hint: '2.4 MB · yesterday' },
  { id: 'summarize', kind: 'command', name: 'summarize', hint: 'Sum up this chat so far' },
  { id: 'share', kind: 'command', name: 'share', hint: 'Share the last answer' },
  { id: 'plan', kind: 'command', name: 'plan', hint: 'Turn the answer into steps' },
  { id: 'translate', kind: 'command', name: 'translate', hint: 'Translate the last answer' },
];

export const MESSAGE = 'The Q1 research is done: 34 sources, 6 findings. Want me to share it or turn it into a plan?';

const leading = <Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label="Add files or tools" />;
const model = (
  <Button variant="ghost" size="sm" trailingIcon={<RiArrowDownSLine />}>
    Sonnet 5.6
  </Button>
);

export type MentionMenuMoment = 'rest' | 'mention' | 'filtering' | 'commands' | 'empty' | 'picked';

/** The text of each state, and the height Figma gives the chat so the list fits inside the card. */
const MOMENTS: Record<MentionMenuMoment, { value: string; height?: number }> = {
  rest: { value: '' },
  mention: { value: 'Share it with @', height: 441 },
  filtering: { value: 'Share it with @ma', height: 379 },
  commands: { value: '/', height: 349 },
  empty: { value: 'Share it with @zoe', height: 245 },
  picked: { value: 'Share it with @Maya Chen and ask @Mail agent to send Q1-research.pdf' },
};

const tall = (height?: number): CSSProperties | undefined => (height ? { height } : undefined);

/** Figma's six states, as they are drawn. */
export function Mentions({ moment = 'rest' }: { moment?: MentionMenuMoment }) {
  const { value, height } = MOMENTS[moment];
  return <MentionMenu items={ITEMS} defaultValue={value} message={MESSAGE} assistant="Claude" assistantIcon={<RiClaudeFill />} leading={leading} model={model} style={tall(height)} />;
}

/** Type @ or /, pick, and send: the answer says who and what the message mentioned. */
export function LiveMentions() {
  const [message, setMessage] = useState(MESSAGE);
  return (
    <MentionMenu
      items={ITEMS}
      message={message}
      assistant="Claude"
      assistantIcon={<RiClaudeFill />}
      onSubmit={(_, mentions) => setMessage(mentions.length ? `On it, with ${mentions.map((m) => m.name).join(', ')}.` : 'On it.')}
      leading={leading}
      model={model}
      style={tall(441)}
    />
  );
}
