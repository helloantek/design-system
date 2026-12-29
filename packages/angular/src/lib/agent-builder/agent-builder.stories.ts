import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAIChatComposer, DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { DsButton } from '../button/button';
import { riAddLineIcon, riArrowDownSLineTrail, riCalendarLine, riMailLine, riMoneyDollarCircleLine, riRobot2Line, riSearchLine, riSparkling2Fill, riUserLine } from '../internal/remix';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { DsAgentBuilder, DsAgentBuilderComposer, DsAgentBuilderIcon, type BuilderAvatar, type BuilderFile, type BuilderStep, type BuilderTest, type BuilderTool } from './agent-builder';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8297-17047';

// Figma's Agent Builder sample (8297:17047): Deal Desk, an agent that answers questions about discounts.
const AVATARS: BuilderAvatar[] = [
  { id: 'robot', label: 'Robot' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'money', label: 'Coin' },
  { id: 'mail', label: 'Envelope' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'search', label: 'Magnifier' },
];

const TOOLS: BuilderTool[] = [
  { id: 'hubspot', name: 'HubSpot', description: 'Look up contacts and deals' },
  { id: 'gmail', name: 'Gmail', description: 'Draft emails; never sends them' },
  { id: 'calendar', name: 'Google Calendar', description: 'Find a free slot for a call' },
];

const icon = (name: string, svg: string) => `<ng-template dsAgentBuilderIcon="${name}">${svg}</ng-template>`;
// Avatars and tools share the names: the Calendar avatar and the Google Calendar tool draw the same icon.
const ICONS = [
  icon('robot', riRobot2Line),
  icon('sparkles', riSparkling2Fill),
  icon('money', riMoneyDollarCircleLine),
  icon('mail', riMailLine),
  icon('calendar', riCalendarLine),
  icon('search', riSearchLine),
  icon('hubspot', riUserLine),
  icon('gmail', riMailLine),
].join('');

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

const plus = `<button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or tools">${riAddLineIcon}</button>`;
const model = `<button dsButton dsComposerModel variant="ghost" size="sm">Opus 5.5 High${riArrowDownSLineTrail}</button>`;

type AgentBuilderState = 'setup' | 'testing' | 'answered' | 'tool-off';

/** Figma's states of the builder. */
const dealDesk = (state: AgentBuilderState) => {
  const toolsOn = state === 'tool-off' ? ['hubspot'] : ['hubspot', 'gmail'];
  const files = state === 'setup' ? [PRICING, RULES] : [PRICING];
  return { toolsOn, files, test: state === 'setup' ? undefined : testAt(QUESTION, toolsOn, files, state === 'testing' ? 1 : 3) };
};
const builder = (s: string) => `
  <section dsAgentBuilder name="${NAME}" [avatars]="avatars" avatar="money" instructions="${INSTRUCTIONS}" [tools]="tools" [toolsOn]="${s}.toolsOn" [files]="${s}.files" addFileButton [test]="${s}.test">
    ${ICONS}
    <div dsAIChatComposer dsAgentBuilderComposer layout="column">${plus}${model}</div>
  </section>`;

/**
 * The builder live: the second file uploads, ask a question to watch the steps check off and the answer arrive; switch
 * Gmail off and ask again for another answer.
 */
@Component({
  selector: 'ds-live-agent-builder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAgentBuilder, DsAgentBuilderComposer, DsAgentBuilderIcon, DsAIChatComposer, DsButton, DsComposerLeading, DsComposerModel, DsIcon, DsTrailingIcon],
  styles: ':host { display: contents; }',
  template: `
    <section dsAgentBuilder name="${NAME}" [avatars]="avatars" avatar="money" instructions="${INSTRUCTIONS}" [tools]="tools" [(toolsOn)]="toolsOn" [files]="files()" addFileButton [test]="test()" (cancel)="run.set(null)">
      ${ICONS}
      <div dsAIChatComposer dsAgentBuilderComposer layout="column" placeholder="${QUESTION}" [(value)]="draft" (submit)="ask($event || question)" [submitDisabled]="false">${plus}${model}</div>
    </section>
  `,
})
class LiveAgentBuilder {
  protected readonly avatars = AVATARS;
  protected readonly tools = TOOLS;
  protected readonly question = QUESTION;
  protected readonly toolsOn = signal<string[] | undefined>(['hubspot', 'gmail']);
  protected readonly files = signal<BuilderFile[]>([PRICING, { ...RULES, progress: 20 }]);
  protected readonly run = signal<{ question: string; toolsOn: string[]; files: BuilderFile[]; done: number } | null>(null);
  protected readonly draft = signal('');
  protected readonly test = computed(() => {
    const run = this.run();
    return run ? testAt(run.question, run.toolsOn, run.files, run.done) : undefined;
  });

  constructor() {
    effect((onCleanup) => {
      const uploading = this.files().find((f) => f.status === 'uploading');
      if (!uploading) return;
      const timer = setTimeout(
        () => this.files.update((list) => list.map((f) => (f.id !== uploading.id ? f : (f.progress ?? 0) >= 90 ? { ...f, status: 'ready', progress: 100 } : { ...f, progress: (f.progress ?? 0) + 14 }))),
        600,
      );
      onCleanup(() => clearTimeout(timer));
    });
    effect((onCleanup) => {
      const run = this.run();
      if (!run || run.done >= plan(run.toolsOn, run.files).steps.length) return;
      const timer = setTimeout(() => this.run.set({ ...run, done: run.done + 1 }), 1000);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected ask(question: string) {
    if (!question.trim()) return;
    this.run.set({ question: question.trim(), toolsOn: this.toolsOn() ?? [], files: this.files(), done: 0 });
    this.draft.set('');
  }
}

const meta = {
  title: 'Patterns/Agent Builder',
  decorators: [moduleMetadata({ imports: [DsAgentBuilder, DsAgentBuilderComposer, DsAgentBuilderIcon, DsAIChatComposer, DsButton, DsComposerLeading, DsComposerModel, DsIcon, DsTrailingIcon, LiveAgentBuilder] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Builder** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentBuilder>\` with the same markup and \`ds-agent-builder\` classes as the React AgentBuilder. \`[(name)]\`, \`[avatars]\` with \`[(avatar)]\`, \`[(instructions)]\` (with \`instructionsLimit\`), \`[tools]\` with \`[(toolsOn)]\` and \`[files]\`; avatars' pictures and tools' icons are \`<ng-template dsAgentBuilderIcon="gmail">\`. \`addFileButton\` shows Add file (\`(addFile)\`). The test chat shows \`[test]\`; put the composer, marked \`dsAgentBuilderComposer\`, inside. Cancel and Create agent emit \`(cancel)\` and \`(create)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const props = (state: AgentBuilderState) => ({ avatars: AVATARS, tools: TOOLS, a: dealDesk(state) });
const story = (state: AgentBuilderState): StoryObj => ({
  render: () => ({ props: props(state), template: `<div style="width: 792px;">${builder('a')}</div>` }),
});

/** The second file uploads; send the question (or your own) to watch the steps, then switch Gmail off and ask again. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 792px;"><ds-live-agent-builder /></div>` }),
};

/** Figma's Setting up: a file uploads, the chat waits for a question. */
export const SettingUp = story('setup');

/** Figma's Testing: each step spins, then checks off. */
export const Testing = story('testing');

/** Figma's Answered: the steps, then the answer. */
export const Answered = story('answered');

/** Figma's A tool off: the chat says so in its next answer. */
export const ToolOff = story('tool-off');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 792px; gap: 40px;">${builder('a')}</div>`;
    return { props: props('answered'), template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
