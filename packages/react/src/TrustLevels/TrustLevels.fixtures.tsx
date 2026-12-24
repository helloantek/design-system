import { RiDatabase2Line, RiDeleteBinLine, RiGoogleFill, RiMailLine, RiNotionFill } from '@remixicon/react';
import { useState } from 'react';
import { Badge } from '../Badge';
import { TrustLevels, type TrustAction, type TrustLevel } from './TrustLevels';

// Figma's Trust Levels sample (8090:14550): a support agent's six actions. One component drives every state, so the
// stories, the visual check and the Angular build show the same card.

export const SUPPORT_ACTIONS: TrustAction[] = [
  { id: 'read', label: 'Read the help center', icon: <RiNotionFill /> },
  { id: 'tag', label: 'Tag and sort tickets', icon: <RiDatabase2Line /> },
  { id: 'draft', label: 'Draft replies', icon: <RiMailLine /> },
  { id: 'send', label: 'Send replies', icon: <RiMailLine />, risk: 'risky', warning: 'Replies go to customers without you seeing them. 212 were sent last week.' },
  {
    id: 'refund',
    label: 'Give refunds',
    icon: <RiGoogleFill />,
    risk: 'risky',
    riskyWhen: {
      rules: [
        <>
          The amount is over <Badge border>€50</Badge>
        </>,
        <>
          The customer joined less than <Badge border>30 days ago</Badge>
        </>,
      ],
      otherwise: 'Otherwise it gives the refund and tells you after.',
    },
    warning: 'Refunds go out without you seeing them.',
  },
  { id: 'delete', label: 'Delete customer data', icon: <RiDeleteBinLine />, risk: 'destructive', locked: true },
];

export const SUPPORT_SAVED: Record<string, TrustLevel> = { read: 'auto', tag: 'auto', draft: 'auto', send: 'risky', refund: 'risky', delete: 'ask' };

export interface SupportTrustLevelsProps {
  /** Figma's state: as saved, Give refunds' rules open, or Send replies changed to Just do it. */
  start?: 'saved' | 'risky' | 'changed';
}

/** The support agent's levels: pick a level, open Give refunds' rules, Save or Discard. */
export function SupportTrustLevels({ start = 'saved' }: SupportTrustLevelsProps) {
  const [saved, setSaved] = useState(SUPPORT_SAVED);
  const [levels, setLevels] = useState<Record<string, TrustLevel>>(start === 'changed' ? { ...SUPPORT_SAVED, send: 'auto' } : SUPPORT_SAVED);
  return (
    <TrustLevels
      agent="Support agent"
      actions={SUPPORT_ACTIONS}
      saved={saved}
      value={levels}
      onValueChange={setLevels}
      defaultOpen={start === 'risky' ? 'refund' : null}
      onSave={(next) => setSaved(next)}
      // Figma leaves the note out while the rules are open, to keep the card short.
      note={start === 'risky' ? undefined : 'Delete customer data is locked by your admin: it always asks first.'}
    />
  );
}
