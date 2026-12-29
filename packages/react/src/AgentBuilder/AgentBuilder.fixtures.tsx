import { RiAddLine, RiArrowDownSLine, RiCalendarLine, RiMailLine, RiMoneyDollarCircleLine, RiRobot2Line, RiSearchLine, RiSparkling2Fill, RiUserLine } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { AIChatComposer } from '../AIChatComposer';
import { Button } from '../Button';
import { AgentBuilder, type BuilderAvatar, type BuilderFile, type BuilderStep, type BuilderTest, type BuilderTool } from './AgentBuilder';

// Figma's Agent Builder sample (8297:17047): Deal Desk, an agent that answers questions about discounts.

export const BUILDER_AVATARS: BuilderAvatar[] = [
  { id: 'robot', label: 'Robot', icon: <RiRobot2Line /> },
  { id: 'sparkles', label: 'Sparkles', icon: <RiSparkling2Fill /> },
  { id: 'money', label: 'Coin', icon: <RiMoneyDollarCircleLine /> },
  { id: 'mail', label: 'Envelope', icon: <RiMailLine /> },
  { id: 'calendar', label: 'Calendar', icon: <RiCalendarLine /> },
  { id: 'search', label: 'Magnifier', icon: <RiSearchLine /> },
];

export const BUILDER_TOOLS: BuilderTool[] = [
  { id: 'hubspot', name: 'HubSpot', description: 'Look up contacts and deals', icon: <RiUserLine /> },
  { id: 'gmail', name: 'Gmail', description: 'Draft emails; never sends them', icon: <RiMailLine /> },
  { id: 'calendar', name: 'Google Calendar', description: 'Find a free slot for a call', icon: <RiCalendarLine /> },
];

const PRICING: BuilderFile = { id: 'pricing', name: 'Pricing 2026.pdf', size: 1.4 * 1024 * 1024, status: 'ready' };
const RULES: BuilderFile = { id: 'rules', name: 'Discount rules.pdf', size: 820 * 1024, status: 'uploading', progress: 62 };

const NAME = 'Deal Desk';
const INSTRUCTIONS = 'Answer questions about discounts for existing customers. Check the contact and the price list first. Never offer more than 15%.';
const QUESTION = 'Can Acme get 10% off the Team plan?';

const ANSWER_WITH_GMAIL = 'Yes. Acme has renewed twice, and the Team plan allows up to 15% on a renewal. The draft to Dana offers 10% and is waiting in Gmail.';
const ANSWER_WITHOUT_GMAIL = 'Yes, Acme can get 10%: it has renewed twice, and the Team plan allows up to 15% on a renewal. I can’t draft the email, because Gmail is off for this agent.';

/** The steps of the test with these tools on: what each says while it runs, and once it is done. */
function plan(toolsOn: string[], files: BuilderFile[]) {
  const steps: { running: string; done: string }[] = [];
  if (toolsOn.includes('hubspot')) steps.push({ running: 'Looking up Acme in HubSpot', done: 'Looked up Acme in HubSpot' });
  for (const file of files.filter((f) => f.status === 'ready')) steps.push({ running: `Reading ${file.name}`, done: `Read ${file.name}` });
  if (toolsOn.includes('gmail')) steps.push({ running: 'Drafting an email to Dana Lee', done: 'Drafted an email to Dana Lee' });
  return { steps, answer: toolsOn.includes('gmail') ? ANSWER_WITH_GMAIL : ANSWER_WITHOUT_GMAIL };
}

/** The test after `done` steps: the ones done, the one running, and the answer once all are done. */
function testAt(question: string, toolsOn: string[], files: BuilderFile[], done: number): BuilderTest {
  const { steps, answer } = plan(toolsOn, files);
  const shown: BuilderStep[] = steps.slice(0, done + 1).map((s, i) => (i < done ? { label: s.done, status: 'done' } : { label: s.running, status: 'running' }));
  return { question, steps: shown, answer: done >= steps.length ? answer : undefined };
}

const plus = <Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label="Add files or tools" />;
const model = (
  <Button variant="ghost" size="sm" trailingIcon={<RiArrowDownSLine />}>
    Opus 5.5 High
  </Button>
);
const noop = () => {};

export type AgentBuilderState = 'setup' | 'testing' | 'answered' | 'tool-off';

/** Figma's states of the builder. */
export function DealDesk({ state = 'setup' }: { state?: AgentBuilderState }) {
  const toolsOn = state === 'tool-off' ? ['hubspot'] : ['hubspot', 'gmail'];
  const files = state === 'setup' ? [PRICING, RULES] : [PRICING];
  const test = state === 'setup' ? undefined : testAt(QUESTION, toolsOn, files, state === 'testing' ? 1 : 3);
  return (
    <AgentBuilder
      defaultName={NAME}
      avatars={BUILDER_AVATARS}
      defaultAvatar="money"
      defaultInstructions={INSTRUCTIONS}
      tools={BUILDER_TOOLS}
      defaultToolsOn={toolsOn}
      files={files}
      onAddFile={noop}
      test={test}
      composer={<AIChatComposer layout="column" leading={plus} model={model} />}
      onCancel={noop}
      onCreate={noop}
    />
  );
}

/** How long each step of a test takes, in ms. */
const STEP_MS = 1000;

/**
 * The builder live: the second file uploads, ask a question to watch the steps check off and the answer arrive; switch
 * Gmail off and ask again for another answer.
 */
export function LiveAgentBuilder() {
  const [toolsOn, setToolsOn] = useState(['hubspot', 'gmail']);
  const [files, setFiles] = useState<BuilderFile[]>([PRICING, { ...RULES, progress: 20 }]);
  const [run, setRun] = useState<{ question: string; toolsOn: string[]; files: BuilderFile[]; done: number } | null>(null);
  const [draft, setDraft] = useState('');

  const uploading = files.find((f) => f.status === 'uploading');
  useEffect(() => {
    if (!uploading) return;
    const timer = setTimeout(() => setFiles((list) => list.map((f) => (f.id !== uploading.id ? f : (f.progress ?? 0) >= 90 ? { ...f, status: 'ready', progress: 100 } : { ...f, progress: (f.progress ?? 0) + 14 }))), 600);
    return () => clearTimeout(timer);
  }, [uploading]);

  const steps = run ? plan(run.toolsOn, run.files).steps.length : 0;
  useEffect(() => {
    if (!run || run.done >= steps) return;
    const timer = setTimeout(() => setRun({ ...run, done: run.done + 1 }), STEP_MS);
    return () => clearTimeout(timer);
  }, [run, steps]);

  const ask = (question: string) => {
    if (!question.trim()) return;
    setRun({ question: question.trim(), toolsOn, files, done: 0 });
    setDraft('');
  };

  return (
    <AgentBuilder
      defaultName={NAME}
      avatars={BUILDER_AVATARS}
      defaultAvatar="money"
      defaultInstructions={INSTRUCTIONS}
      tools={BUILDER_TOOLS}
      toolsOn={toolsOn}
      onToolsOnChange={setToolsOn}
      files={files}
      onAddFile={noop}
      test={run ? testAt(run.question, run.toolsOn, run.files, run.done) : undefined}
      composer={<AIChatComposer layout="column" placeholder={QUESTION} value={draft} onValueChange={setDraft} onSubmit={(text) => ask(text || QUESTION)} submitDisabled={false} leading={plus} model={model} />}
      onCancel={() => setRun(null)}
      onCreate={noop}
    />
  );
}
