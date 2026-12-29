import { useState } from 'react';
import { Button } from '../Button';
import { PromptVersions, type PromptVersion } from './PromptVersions';

// Figma's Prompt Versions sample (8138:16814): the support reply of a shop, from v11 to v14.

const VERSIONS: PromptVersion[] = [
  { id: 'v14', label: 'v14', note: 'Ask one question at a time', date: 'Dec 24', author: 'Ola', score: 91, text: 'You are a support agent for Sklep Antek. Answer in a short, friendly tone and ask one question at a time. Never promise a refund before checking the order in the shop panel.' },
  { id: 'v13', label: 'v13', note: 'Shorter answers', date: 'Dec 20', author: 'Marek', score: 85, text: 'You are a support agent for Sklep Antek. Answer in a short, friendly tone. Never promise a refund before checking the order.' },
  { id: 'v12', label: 'v12', note: 'List every option', date: 'Dec 12', author: 'Ola', score: 87, text: 'You are a support agent for Sklep Antek. Answer in a friendly tone and list every option the customer has. Never promise a refund before checking the order.' },
  { id: 'v11', label: 'v11', note: 'First version with examples', date: 'Dec 3', author: 'Ola', score: 83, text: 'You are a support agent for Sklep Antek. Answer in a friendly tone, as in the examples. Never promise a refund.' },
];
const SCORES = [78, 83, 87, 85, 91];

export type SupportReplyState = 'list' | 'picked' | 'compare' | 'restored';

/** Figma's states of the versions; each one can be used. */
export function SupportReply({ state = 'list' }: { state?: SupportReplyState }) {
  return <PromptVersions prompt="support-reply" versions={VERSIONS} scores={SCORES} defaultPicked={state === 'picked' || state === 'compare' ? ['v12', 'v14'] : []} defaultComparing={state === 'compare'} {...(state === 'restored' && { defaultLive: 'v12', defaultRestoredFrom: 'v14' })} />;
}

/** The versions live: Start over puts v14 back and clears the picks. */
export function LiveVersions() {
  const [round, setRound] = useState(0);
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <PromptVersions key={round} prompt="support-reply" versions={VERSIONS} scores={SCORES} />
      <div>
        <Button variant="ghost" size="sm" onClick={() => setRound(round + 1)}>
          Start over
        </Button>
      </div>
    </div>
  );
}
