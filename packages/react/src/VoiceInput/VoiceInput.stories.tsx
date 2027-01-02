import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveVoice, Voice } from './VoiceInput.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8474-19772';

const meta = {
  title: 'Patterns/Voice Input',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Voice Input** ([open in Figma](${FIGMA_URL})): speak a message instead of typing it.

Pass the \`state\` (\`idle\`, \`listening\`, \`muted\`, \`transcribing\`, \`speaking\`, \`blocked\`), the words heard (\`transcript\`) and the newest that may still change (\`pending\`, drawn muted), the \`seconds\` and the waveform's \`levels\`. The mic in the status line turns the microphone off and on (\`onMutedChange\`), Cancel or Escape drops what was heard, Stop reads the last words, Send passes the transcript on. While the answer is read aloud (\`reading\`), Stop ends it. The microphone, the speech recognition and the voice are yours. The composer is the AI Chat Composer with \`variant="docked"\`.

**When to use:** a chat that people use on the go or hands-free, or where speaking is faster than typing.
**When not to use:** live calls or meeting transcripts with several speakers.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, width = 500) => <div style={{ width: `min(${width}px, calc(100vw - 32px))` }}>{node}</div>;

/** A pretend microphone: tap the mic, watch the words arrive, then Stop, Cancel or Send. */
export const Playground: StoryObj = {
  render: () => box(<LiveVoice />),
};

/** Figma's Idle: the mic in the composer starts talking. */
export const Idle: StoryObj = {
  render: () => box(<Voice moment="idle" />),
};

/** Figma's Listening: waveform and timer, the newest words still settle. */
export const Listening: StoryObj = {
  render: () => box(<Voice moment="listening" />),
};

/** Figma's Muted: the mic is off, the words heard so far stay. */
export const Muted: StoryObj = {
  render: () => box(<Voice moment="muted" />),
};

/** Figma's Transcribing: the last words are read after Stop. */
export const Transcribing: StoryObj = {
  render: () => box(<Voice moment="transcribing" />),
};

/** Figma's Speaking: the answer is read aloud, Stop ends it. */
export const Speaking: StoryObj = {
  render: () => box(<Voice moment="speaking" />),
};

/** Figma's Blocked: no microphone access, a way to fix it. */
export const Blocked: StoryObj = {
  render: () => box(<Voice moment="blocked" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '500px 500px', gap: 40, alignItems: 'start' }}>
          <Voice moment="listening" />
          <Voice moment="blocked" />
        </div>
      ))}
    </div>
  ),
};
