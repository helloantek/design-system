import { RiDriveFill, RiFigmaFill, RiGithubFill, RiNotionFill, RiPlugLine, RiSlackFill } from '@remixicon/react';
import { useState } from 'react';
import { McpServers, type McpAddState, type McpServer, type McpServerDraft } from './McpServers';

// Figma's MCP Servers sample (8299:17522): three connected servers, one that needs a sign-in, one that is not answering.

const GITHUB_TOOLS = [
  { id: 'search-issues', name: 'Search issues', readOnly: true },
  { id: 'read-files', name: 'Read files', readOnly: true },
  { id: 'create-issues', name: 'Create issues' },
  { id: 'open-prs', name: 'Open pull requests' },
];

export const MCP_SERVERS: McpServer[] = [
  { id: 'github', name: 'GitHub', icon: <RiGithubFill />, status: 'connected', tools: GITHUB_TOOLS },
  {
    id: 'notion',
    name: 'Notion',
    icon: <RiNotionFill />,
    status: 'connected',
    tools: [
      { id: 'search-pages', name: 'Search pages', readOnly: true },
      { id: 'read-pages', name: 'Read pages', readOnly: true },
      { id: 'edit-pages', name: 'Edit pages' },
    ],
  },
  {
    id: 'drive',
    name: 'Google Drive',
    icon: <RiDriveFill />,
    status: 'connected',
    tools: [
      { id: 'find-files', name: 'Find files', readOnly: true },
      { id: 'upload-files', name: 'Upload files' },
    ],
  },
  { id: 'slack', name: 'Slack', icon: <RiSlackFill />, status: 'signin' },
  { id: 'figma', name: 'Figma', icon: <RiFigmaFill />, status: 'error', error: 'Couldn’t connect: no answer in 10 s' },
];

export const MCP_ON = ['github', 'notion'];

const SENTRY = { name: 'Sentry', url: 'https://mcp.sentry.dev/sse' };

export type McpServersState = 'list' | 'open' | 'add' | 'error';

/** Figma's four states, as they are drawn. */
export function TeamServers({ state = 'list' }: { state?: McpServersState }) {
  const adding: McpAddState | undefined = state === 'add' ? { ...SENTRY, status: 'connecting' } : state === 'error' ? { ...SENTRY, status: 'error', error: 'Sentry answered 401: sign in to Sentry first, or check the URL.' } : undefined;
  return <McpServers servers={MCP_SERVERS} defaultOn={MCP_ON} defaultOpen={state === 'open' ? 'github' : null} defaultToolsOff={state === 'open' ? { github: ['open-prs'] } : {}} defaultAdding={adding} />;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Everything works: Sign in connects Slack, Retry reaches Figma, and Add server connects after a moment. A server's
 * first try fails with a 401, as in Figma; Try again connects it.
 */
export function LiveMcpServers({ delay = 1200 }: { delay?: number }) {
  const [servers, setServers] = useState(MCP_SERVERS);
  const [on, setOn] = useState(MCP_ON);
  const [tried, setTried] = useState<string[]>([]);
  const connect = (id: string, tools: McpServer['tools']) => {
    setServers((list) => list.map((s) => (s.id === id ? { ...s, status: 'connected', error: undefined, tools } : s)));
    setOn((ids) => [...ids, id]);
  };
  const add = async ({ name }: McpServerDraft) => {
    await wait(delay);
    const id = name.toLowerCase().replace(/\W+/g, '-');
    if (!tried.includes(id)) {
      setTried([...tried, id]);
      throw new Error(`${name} answered 401: sign in to ${name} first, or check the URL.`);
    }
    setServers((list) => [...list, { id, name, icon: <RiPlugLine />, status: 'connected', tools: [{ id: 'search', name: `Search ${name}`, readOnly: true }, { id: 'update', name: `Update ${name}` }] }]);
    setOn((ids) => [...ids, id]);
  };
  return (
    <McpServers
      servers={servers}
      on={on}
      onOnChange={setOn}
      onSignIn={(id) => connect(id, [{ id: 'read-channels', name: 'Read channels', readOnly: true }, { id: 'post-messages', name: 'Post messages' }])}
      onRetry={(id) => connect(id, [{ id: 'read-files', name: 'Read design files', readOnly: true }, { id: 'comment', name: 'Leave comments' }])}
      onAdd={add}
    />
  );
}
