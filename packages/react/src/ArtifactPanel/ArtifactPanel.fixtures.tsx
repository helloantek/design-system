import { RiClaudeFill } from '@remixicon/react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '../Button';
import { ArtifactCard, ArtifactPanel, type ArtifactVersion } from './ArtifactPanel';

// Figma's Artifact Panel sample (8475:20070): release notes in three versions, a fourth being written, and a code file.

const notes = (intro: string, dock: string, fix: string, end = '') =>
  `# Release notes · v2.81\n\n${intro}\n\n## What’s new\n- Extracted Fields, AI Column and NL Filter\n- Browser Frame and Research Progress\n- ${dock}\n\n## Fixes\n- Select shows the picked option’s label\n- ${fix}\n${end}`;

export const NOTES: ArtifactVersion[] = [
  { text: notes('This release adds seven patterns.', 'Agent Dock and Bulk Generation', 'Date Picker fix'), time: '12 min ago', note: '1:58 PM' },
  { text: notes('This release adds seven patterns for agents.', 'Agent Dock and Bulk Generation', 'Date Picker fix'), time: '6 min ago', note: 'Says who they are for' },
  {
    text: notes('Agents can now work right inside your tools.', 'Agent Dock with the Live Pill, and Bulk Generation', 'Typed dates stay in the Angular Date Picker', '\nReleased 1 January 2027\n'),
    time: '2 min ago',
    note: 'A friendlier intro, the date added',
  },
];

export const FOURTH = notes(
  'Agents can now work right inside your tools, from a form filled in for you to a whole column written row by row.',
  'Agent Dock with the Live Pill, and Bulk Generation',
  'Typed dates stay in the Angular Date Picker',
  '\nReleased 1 January 2027\n',
);

const parse = (rejected: string, disabled: string) =>
  `export function parseTyped(input: string, day: Day) {\n  const parsed = parseDate(input);\n  if (!parsed) return ${rejected};\n  if (isDisabled(parsed)) {\n    return ${disabled};\n  }\n  return { day: parsed, text: format(parsed) };\n}\n`;

export const CODE: ArtifactVersion[] = [
  { text: parse("{ day, text: '' }", '{ day, text: input }'), time: '9 min ago', note: '2:01 PM' },
  { text: parse('{ day, text: input }', '{ day, text: format(day) }'), time: '2 min ago', note: 'Keep the typed day when it’s rejected' },
];

export type ArtifactMoment = 'latest' | 'earlier' | 'writing' | 'code' | 'copied' | 'chat';

/** Figma's card around the chat: the assistant, its words, and the artifact inside the answer. */
const CHAT: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  padding: 16,
  borderRadius: 12,
  background: 'var(--ds-card)',
  boxShadow: 'inset 0 0 0 1px var(--ds-border), var(--ds-surface-card)',
  color: 'var(--ds-foreground)',
  font: '14px/20px var(--ds-font-sans)',
  letterSpacing: '-0.005em',
};

export const InChat = ({ text = 'Here are the notes, in a friendlier tone and with the release date.', children }: { text?: string; children: ReactNode }) => (
  <div data-chat="" style={CHAT}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
      <RiClaudeFill aria-hidden size={16} />
      Claude
    </div>
    <div>{text}</div>
    {children}
  </div>
);

const nothing = () => {};

/** Figma's states, as they are drawn. */
export function Artifact({ moment = 'latest' }: { moment?: ArtifactMoment }) {
  if (moment === 'chat')
    return (
      <InChat>
        <ArtifactCard name="release-notes.md" meta="Document · v3 · 10 lines" />
      </InChat>
    );
  if (moment === 'code') return <ArtifactPanel name="dateParse.ts" kind="code" versions={CODE} onClose={nothing} />;
  if (moment === 'writing') return <ArtifactPanel name="release-notes.md" versions={[...NOTES, { text: FOURTH.slice(0, FOURTH.indexOf(' Progress')), time: 'now' }]} writing onClose={nothing} />;
  return <ArtifactPanel name="release-notes.md" versions={NOTES} defaultVersion={moment === 'earlier' ? 1 : 3} defaultCopied={moment === 'copied'} onClose={nothing} />;
}

/** The chat and the panel it opens; a new version streams in, and the panel follows it. */
export function LiveArtifact({ stepMs = 20 }: { stepMs?: number }) {
  const [open, setOpen] = useState(true);
  const [written, setWritten] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const back = useRef(false);
  const writing = written !== null && written < FOURTH.length;
  useEffect(() => {
    if (!writing) return;
    const next = setTimeout(() => setWritten((n) => Math.min(FOURTH.length, (n ?? 0) + 3)), stepMs);
    return () => clearTimeout(next);
  }, [writing, written, stepMs]);
  // Closing the panel takes its button away: focus goes back to Open.
  useEffect(() => {
    if (back.current) root.current?.querySelector<HTMLElement>('.ds-artifact-card button')?.focus();
    back.current = false;
  });
  const versions = written === null ? NOTES : [...NOTES, { text: FOURTH.slice(0, written), time: 'now', note: 'A longer intro' }];
  return (
    <div ref={root} style={{ display: 'grid', gap: 16 }}>
      <InChat text={written === null ? undefined : writing ? 'Writing a longer intro.' : 'The intro now says what agents can do.'}>
        <ArtifactCard name="release-notes.md" meta={`Document · v${versions.length}`} onOpen={() => setOpen(true)} />
        <div>
          <Button
            variant="outline"
            size="xs"
            disabled={written !== null}
            onClick={() => {
              setWritten(0);
              setOpen(true);
            }}
          >
            Ask for a longer intro
          </Button>
        </div>
      </InChat>
      {open && (
        <ArtifactPanel
          name="release-notes.md"
          versions={versions}
          writing={writing}
          onClose={() => {
            back.current = true;
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}
