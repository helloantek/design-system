import { AIChatComposer, Button, CollaborationStream } from '@helloantek/ds-react';
import { RiAddLine, RiArrowDownSLine } from '@remixicon/react';
import { AGENTS, CONVERSATION, DETAILS, LIVE, QUESTION } from '../../../packages/react/src/CollaborationStream/CollaborationStream.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Collaboration Stream" (6362:4986) to code: Live, A question for you (answered in the
// composer), Filtered to Writer and Message details open, 600 px wide as drawn.
const composer = (value?: string) => (
  <AIChatComposer
    layout="row"
    placeholder="Message the agents, @ to name one"
    defaultValue={value}
    leading={<Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label="Add files or tools" />}
    model={
      <Button variant="ghost" size="sm" trailingIcon={<RiArrowDownSLine />}>
        Opus 5.5 High
      </Button>
    }
  />
);

export const renderCollaborationStream: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 600 }}>
      {p.State === 'Question' ? (
        <CollaborationStream agents={AGENTS} items={QUESTION} live defaultAnswering="which-price" composer={composer('Ship $12, keep $15 for annual billing.')} />
      ) : p.State === 'Filtered' ? (
        <CollaborationStream agents={AGENTS} items={CONVERSATION} live defaultFilter="writer" composer={composer('@Writer')} />
      ) : p.State === 'Details' ? (
        <CollaborationStream agents={AGENTS} items={DETAILS} live defaultOpenDetails={['prices']} composer={composer()} />
      ) : (
        <CollaborationStream agents={AGENTS} items={LIVE} live composer={composer()} />
      )}
    </div>
  </div>
);
