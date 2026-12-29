import { RiAddLine, RiCheckLine, RiFilePdf2Line, RiRobot2Line, RiToolsLine } from '@remixicon/react';
import { formatFileSize, textCount } from '@helloantek/ds-core';
import { useId, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { Spinner } from '../Spinner';
import { Switch } from '../Switch';
import { Textarea } from '../Textarea';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-agent-builder*); this component renders the form and the test chat.
// Running the test is yours: send its question, steps and answer back in `test`.

/** A picture the agent can have on its tile. */
export interface BuilderAvatar {
  id: string;
  /** Its accessible name: "Robot". */
  label: string;
  /** 16 px, `currentColor`. */
  icon: ReactNode;
}

/** A tool the agent may use, with a switch. */
export interface BuilderTool {
  id: string;
  name: string;
  /** What it may do with it: "Draft emails; never sends them". */
  description?: string;
  icon?: ReactNode;
}

/** A file the agent knows. */
export interface BuilderFile {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  status: 'ready' | 'uploading';
  /** While uploading, 0–100. */
  progress?: number;
}

/** A step of the test run: checked off, or going on now. */
export interface BuilderStep {
  label: string;
  status: 'done' | 'running';
}

/** The test in the chat: your question, the steps so far and, once there, the answer. */
export interface BuilderTest {
  question: string;
  steps: BuilderStep[];
  answer?: string;
}

export interface AgentBuilderLabels {
  title: string;
  subtitle: string;
  name: string;
  avatar: string;
  instructions: string;
  tools: string;
  toolsOn: (on: number, total: number) => string;
  knowledge: string;
  ready: string;
  uploading: (percent: number) => string;
  addFile: string;
  testChat: string;
  /** The badge over the chat: what the test can use. */
  summary: (tools: number, files: number) => string;
  empty: (name: string) => string;
  cancel: string;
  create: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const LABELS: AgentBuilderLabels = {
  title: 'New agent',
  subtitle: 'Try it in the chat before you create it',
  name: 'Name',
  avatar: 'Avatar',
  instructions: 'Instructions',
  tools: 'Tools',
  toolsOn: (on, total) => `${on} of ${total} on`,
  knowledge: 'Knowledge',
  ready: 'Ready',
  uploading: (percent) => `Uploading ${percent}%`,
  addFile: 'Add file',
  testChat: 'Test chat',
  summary: (tools, files) => `${plural(tools, 'tool', 'tools')} · ${plural(files, 'file', 'files')}`,
  empty: (name) => `Ask a question to try ${name || 'the agent'}. Its answer uses only the tools that are on and the files that are ready.`,
  cancel: 'Cancel',
  create: 'Create agent',
};

export interface AgentBuilderProps {
  name?: string;
  defaultName?: string;
  onNameChange?: (name: string) => void;
  avatars?: BuilderAvatar[];
  /** The picked avatar's id. */
  avatar?: string;
  defaultAvatar?: string;
  onAvatarChange?: (avatar: string) => void;
  instructions?: string;
  defaultInstructions?: string;
  onInstructionsChange?: (instructions: string) => void;
  /** Characters the instructions may take (default 1,000); past it the count turns red. */
  instructionsLimit?: number;
  tools?: BuilderTool[];
  /** The ids of the tools that are on. */
  toolsOn?: string[];
  defaultToolsOn?: string[];
  onToolsOnChange?: (on: string[]) => void;
  files?: BuilderFile[];
  /** Shows Add file. */
  onAddFile?: () => void;
  /** What the chat shows: nothing yet, or a test going on or answered. */
  test?: BuilderTest;
  /** The composer under the chat, usually `<AIChatComposer />`; its question starts a test. */
  composer?: ReactNode;
  onCancel?: () => void;
  onCreate?: () => void;
  labels?: Partial<AgentBuilderLabels>;
  className?: string;
}

/**
 * Figma pattern "Agent Builder": make an agent and try it in one place. A name and an avatar, its instructions with a
 * count, the tools it may use (each with a switch) and the files it knows; the test chat beside it says what is on,
 * shows each step spin and check off, then the answer. Switching a tool off changes the next answer.
 */
export function AgentBuilder({ name: nameProp, defaultName = '', onNameChange, avatars = [], avatar: avatarProp, defaultAvatar, onAvatarChange, instructions: instructionsProp, defaultInstructions = '', onInstructionsChange, instructionsLimit = 1000, tools = [], toolsOn: toolsOnProp, defaultToolsOn, onToolsOnChange, files = [], onAddFile, test, composer, onCancel, onCreate, labels, className }: AgentBuilderProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [name, setName] = useControlled(nameProp, defaultName, onNameChange);
  const [avatar, setAvatar] = useControlled(avatarProp, defaultAvatar ?? avatars[0]?.id ?? '', onAvatarChange);
  const [instructions, setInstructions] = useControlled(instructionsProp, defaultInstructions, onInstructionsChange);
  const [toolsOn, setToolsOn] = useControlled(toolsOnProp, defaultToolsOn ?? tools.map((tool) => tool.id), onToolsOnChange);
  const count = textCount(instructions.length, instructionsLimit);
  const on = tools.filter((tool) => toolsOn.includes(tool.id)).length;
  const ready = files.filter((f) => f.status === 'ready').length;
  const flip = (tool: string, checked: boolean) => setToolsOn(checked ? [...toolsOn, tool] : toolsOn.filter((x) => x !== tool));
  const answering = test !== undefined && test.answer === undefined;

  return (
    <section aria-labelledby={`${id}-title`} className={['ds-agent-builder', className].filter(Boolean).join(' ')}>
      <div className="ds-agent-builder__header">
        <RiRobot2Line aria-hidden />
        <h3 id={`${id}-title`} className="ds-agent-builder__title">
          {t.title}
        </h3>
        <span className="ds-agent-builder__subtitle">{t.subtitle}</span>
      </div>
      <div className="ds-agent-builder__main">
        <div className="ds-agent-builder__setup">
          <div className="ds-agent-builder__field">
            <label htmlFor={`${id}-name`} className="ds-agent-builder__label">
              {t.name}
            </label>
            <Input id={`${id}-name`} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          {avatars.length > 0 && (
            <div className="ds-agent-builder__field">
              <span id={`${id}-avatar`} className="ds-agent-builder__label">
                {t.avatar}
              </span>
              <ToggleGroup type="single" aria-labelledby={`${id}-avatar`} value={avatar} onValueChange={(v) => v && setAvatar(v)} className="ds-agent-builder__avatars">
                {avatars.map((a) => (
                  <ToggleGroupItem key={a.id} value={a.id} icon={a.icon} aria-label={a.label} />
                ))}
              </ToggleGroup>
            </div>
          )}
          <div className="ds-agent-builder__field">
            <div className="ds-agent-builder__label-row">
              <label htmlFor={`${id}-instructions`} className="ds-agent-builder__label">
                {t.instructions}
              </label>
              <span id={`${id}-count`} className={['ds-agent-builder__count', count.over && 'ds-agent-builder__count--over'].filter(Boolean).join(' ')}>
                {count.text}
              </span>
            </div>
            <Textarea id={`${id}-instructions`} rows={3} value={instructions} invalid={count.over} aria-describedby={`${id}-count`} onChange={(e) => setInstructions(e.target.value)} />
          </div>
          {tools.length > 0 && (
            <div className="ds-agent-builder__field">
              <div className="ds-agent-builder__label-row">
                <span id={`${id}-tools`} className="ds-agent-builder__label">
                  {t.tools}
                </span>
                <span className="ds-agent-builder__count">{t.toolsOn(on, tools.length)}</span>
              </div>
              <ul className="ds-agent-builder__tools" aria-labelledby={`${id}-tools`}>
                {tools.map((tool) => (
                  <li key={tool.id} className="ds-agent-builder__tool">
                    <span className="ds-agent-builder__tool-icon" aria-hidden>
                      {tool.icon}
                    </span>
                    <span className="ds-agent-builder__tool-text">
                      <span id={`${id}-tool-${tool.id}`} className="ds-agent-builder__tool-name">
                        {tool.name}
                      </span>
                      {tool.description !== undefined && <span className="ds-agent-builder__tool-description">{tool.description}</span>}
                    </span>
                    <Switch size="sm" aria-labelledby={`${id}-tool-${tool.id}`} checked={toolsOn.includes(tool.id)} onCheckedChange={(checked) => flip(tool.id, checked)} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="ds-agent-builder__field">
            <span id={`${id}-knowledge`} className="ds-agent-builder__label">
              {t.knowledge}
            </span>
            {files.length > 0 && (
              <ul className="ds-agent-builder__files" aria-labelledby={`${id}-knowledge`}>
                {files.map((file) => (
                  <li key={file.id} className="ds-agent-builder__file">
                    <span className="ds-agent-builder__file-row">
                      <RiFilePdf2Line aria-hidden />
                      <span className="ds-agent-builder__file-name">{file.name}</span>
                      <span className="ds-agent-builder__file-size">{formatFileSize(file.size)}</span>
                      {file.status === 'ready' ? (
                        <Badge variant="tint" color="green">
                          {t.ready}
                        </Badge>
                      ) : (
                        <span className="ds-agent-builder__file-progress">{t.uploading(Math.round(file.progress ?? 0))}</span>
                      )}
                    </span>
                    {file.status === 'uploading' && (
                      <span className="ds-agent-builder__bar" aria-hidden>
                        <span className="ds-agent-builder__bar-fill" style={{ '--progress': (file.progress ?? 0) / 100 } as CSSProperties} />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {onAddFile && (
              <Button variant="ghost" size="xs" leadingIcon={<RiAddLine />} className="ds-agent-builder__add" onClick={onAddFile}>
                {t.addFile}
              </Button>
            )}
          </div>
        </div>
        <div className="ds-agent-builder__chat">
          <div className="ds-agent-builder__chat-header">
            <h4 id={`${id}-chat`} className="ds-agent-builder__chat-title">
              {t.testChat}
            </h4>
            <Badge variant="tint" icon={<RiToolsLine />}>
              {t.summary(on, ready)}
            </Badge>
          </div>
          <div className="ds-agent-builder__messages" role="log" aria-labelledby={`${id}-chat`} aria-busy={answering || undefined}>
            {test === undefined ? (
              <p className="ds-agent-builder__empty">{t.empty(name)}</p>
            ) : (
              <>
                <p className="ds-agent-builder__question">{test.question}</p>
                <div className="ds-agent-builder__answer">
                  {test.steps.length > 0 && (
                    <ul className="ds-agent-builder__steps">
                      {test.steps.map((step, i) => (
                        <li key={i} className={`ds-agent-builder__step ds-agent-builder__step--${step.status}`}>
                          {step.status === 'done' ? (
                            <span className="ds-agent-builder__done" aria-hidden>
                              <RiCheckLine />
                            </span>
                          ) : (
                            <Spinner size="sm" decorative />
                          )}
                          {step.label}
                        </li>
                      ))}
                    </ul>
                  )}
                  {test.answer !== undefined && <p className="ds-agent-builder__reply">{test.answer}</p>}
                </div>
              </>
            )}
          </div>
          {composer !== undefined && <div className="ds-agent-builder__composer">{composer}</div>}
        </div>
      </div>
      <div className="ds-agent-builder__footer">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button size="sm" disabled={!name.trim() || count.over} onClick={onCreate}>
          {t.create}
        </Button>
      </div>
    </section>
  );
}
