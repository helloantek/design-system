import { TeamServers } from '../../../packages/react/src/McpServers/McpServers.fixtures';
import type { Renderer } from './types';

const STATE = { Servers: 'list', 'Open server': 'open', Connecting: 'add', 'Couldn’t add': 'error' } as const;

// Maps the Sort UI 2.0 pattern "MCP Servers" (8299:17522) to code: the four state cards, 500 px wide.
export const renderMcpServers: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <TeamServers state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
