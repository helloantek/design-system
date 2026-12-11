import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { ContextMap } from './ContextMap';
import { AGENTS, COMPACTED, COMPACTED_NOTE, FILLING, NEAR_LIMIT, WINDOW } from './ContextMap.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6391-5931';

const meta = {
  title: 'Patterns/Context Map',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Context Map** ([open in Figma](${FIGMA_URL})): what fills an agent's context window, as a map of tiles sized by tokens. Each part (\`parts\`) has a \`kind\` (instructions, tool definitions, files, chat, tool results) that colours it and a \`group\` that picks its column; the free space is dashed. The header shows how full the \`window\` is; from \`compactAt\` a note warns and offers Compact now (\`onCompact\`), and after a compaction (\`compacted\`) a green note offers Show before. Hovering or focusing a tile shows what it is and when it came in (\`hovered\`). The switch shows another agent's window (\`agents\`, \`agent\`).

**When to use:** finding which instructions, files or tool results take up an agent's context, sized by tokens.
**When not to use:** a quick sense of how full the context is (use Context Window).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

function Live() {
  const [parts, setParts] = useState(NEAR_LIMIT);
  const compacted = parts === COMPACTED;
  return (
    <ContextMap
      agents={AGENTS}
      parts={parts}
      window={WINDOW}
      compacted={compacted ? COMPACTED_NOTE : undefined}
      onCompact={() => setParts(COMPACTED)}
      onShowBefore={() => setParts(NEAR_LIMIT)}
    />
  );
}

/** Hover or focus a tile; Compact now squeezes the window, Show before brings it back. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Filling. */
export const Filling: StoryObj = {
  render: () => box(<ContextMap agents={AGENTS} parts={FILLING} window={WINDOW} />),
};

/** Figma's Tile hovered. */
export const TileHovered: StoryObj = {
  render: () => box(<ContextMap agents={AGENTS} parts={FILLING} window={WINDOW} defaultHovered="receipt" />),
};

/** Figma's Near the limit. */
export const NearTheLimit: StoryObj = {
  render: () => box(<ContextMap agents={AGENTS} parts={NEAR_LIMIT} window={WINDOW} />),
};

/** Figma's Compacted. */
export const Compacted: StoryObj = {
  render: () => box(<ContextMap agents={AGENTS} parts={COMPACTED} window={WINDOW} compacted={COMPACTED_NOTE} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <ContextMap agents={AGENTS} parts={FILLING} window={WINDOW} defaultHovered="receipt" labels={{ title: `Context (${scheme})` }} />
          <ContextMap agents={AGENTS} parts={NEAR_LIMIT} window={WINDOW} labels={{ title: `Context (${scheme}, near the limit)` }} />
        </div>
      ))}
    </div>
  ),
};
