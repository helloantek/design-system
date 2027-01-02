import { RiClaudeFill } from '@remixicon/react';
import { useEffect, useRef, useState } from 'react';
import { BranchSwitcher, type BranchVersion } from './BranchSwitcher';

// Figma's Branch Switcher sample (8470:19357): a changelog summary asked three ways, each version with its answer.

const LATEST_ANSWER = 'Agents can now work right inside your tools: seven new patterns, from Extracted Fields to Bulk Generation.\nPlus two small fixes you asked for, in Select and the Angular Date Picker.';

export const VERSIONS: BranchVersion[] = [
  {
    id: 'v1',
    message: 'Summarize the v2.81 release.',
    time: '2:09 PM',
    answer: 'Version 2.81 adds the stage 12 patterns (Extracted Fields, AI Column, NL Filter, Browser Frame, Research Progress, Agent Dock and Bulk Generation), a Select that shows the picked option’s label, and a fix for typed dates in the Angular Date Picker.',
  },
  {
    id: 'v2',
    message: 'Summarize the v2.81 release for the changelog.',
    time: '2:11 PM',
    edited: true,
    answer: 'v2.81: seven stage 12 patterns for agents inside work tools, Select shows the picked label, and typed dates in the Angular Date Picker no longer stick.',
  },
  { id: 'v3', message: 'Write a two-line summary of the v2.81 release for the changelog, in a friendly tone.', time: '2:14 PM', edited: true, answer: LATEST_ANSWER },
];

const EDITED = 'Write a two-line summary of the v2.81 release for the changelog, in a friendly tone, and mention the Select fix first.';

export type BranchSwitcherMoment = 'latest' | 'earlier' | 'writing' | 'edit' | 'unchanged';

const withText = (v: BranchVersion): BranchVersion => ({ ...v, answerText: typeof v.answer === 'string' ? v.answer : undefined });

/** Figma's five states, as they are drawn. */
export function Exchange({ moment = 'latest' }: { moment?: BranchSwitcherMoment }) {
  const versions = moment === 'writing' ? [...VERSIONS.slice(0, 2), { ...VERSIONS[2], time: 'now', answer: undefined, writing: true }] : VERSIONS;
  return (
    <BranchSwitcher
      versions={versions.map(withText)}
      defaultCurrent={moment === 'earlier' ? 0 : undefined}
      assistant="Claude"
      assistantIcon={<RiClaudeFill />}
      defaultEditing={moment === 'edit' || moment === 'unchanged'}
      defaultDraft={moment === 'edit' ? EDITED : undefined}
      onRetry={() => {}}
    />
  );
}

/**
 * The exchange live: ‹ › step between the three versions; Edit the message and Send makes version 4, which writes its
 * answer for a moment; Retry asks again with the same message.
 */
export function LiveBranchSwitcher({ writeMs = 1400 }: { writeMs?: number }) {
  const [versions, setVersions] = useState(VERSIONS.map(withText));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const add = (message: string) => {
    const id = `v${Date.now().toString(36)}`;
    setVersions((v) => [...v, { id, message, time: 'now', edited: true, writing: true }]);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const answer = 'Select now shows the option you picked, and typed dates in the Angular Date Picker no longer stick.\nAgents also get seven new patterns that work right inside your tools.';
      setVersions((v) => v.map((x) => (x.id === id ? { ...x, writing: false, answer, answerText: answer } : x)));
    }, writeMs);
  };

  return <BranchSwitcher versions={versions} assistant="Claude" assistantIcon={<RiClaudeFill />} onSend={add} onRetry={(i) => add(versions[i].message)} />;
}
