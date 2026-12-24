import { policyBlockNext } from '@helloantek/ds-core';
import { RiMailLine } from '@remixicon/react';
import { useState } from 'react';
import { PolicyBlock, type PolicyBlockStatus } from './PolicyBlock';

// Figma's Policy Block sample (8092:15038): a bulk email stopped by Marketing's rule. One component drives every
// state, so the stories, the visual check and the Angular build show the same card.

export interface OutboundEmailBlockProps {
  /** Figma's state: stopped (also the one in chat), asked, approved for this run, or declined. */
  start?: PolicyBlockStatus;
}

/** The blocked email in every state: Ask for an exception asks, Cancel request takes the ask back. */
export function OutboundEmailBlock({ start = 'blocked' }: OutboundEmailBlockProps) {
  const [status, setStatus] = useState<PolicyBlockStatus>(start);
  return (
    <PolicyBlock
      action="Send “New pricing” to 2,400 trial users"
      actionIcon={<RiMailLine aria-hidden />}
      rule="Emails to more than 500 people need approval from Marketing."
      source="Outbound email, rule 3 · set by Dana Kim"
      status={status}
      approver={status === 'asked' ? 'Dana Kim (Marketing)' : 'Dana Kim'}
      time={status === 'asked' ? '4 min' : status === 'declined' ? '12 min' : undefined}
      reason="“Send it to the 180 beta users first, then we decide.” The agent will send to the beta list instead."
      proceedLabel={status === 'declined' ? 'Send to 180 beta users' : 'Send now'}
      onAsk={() => setStatus(policyBlockNext(status, 'ask'))}
      onCancel={() => setStatus(policyBlockNext(status, 'cancel'))}
    />
  );
}
