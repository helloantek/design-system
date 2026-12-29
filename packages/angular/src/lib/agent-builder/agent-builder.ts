import { ChangeDetectionStrategy, Component, Directive, TemplateRef, booleanAttribute, computed, contentChild, contentChildren, inject, input, model, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { formatFileSize, textCount } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riAddLineLead, riCheckLine, riFilePdf2LineHidden, riRobot2LineHidden, riToolsLineIcon } from '../internal/remix';
import { DsInput } from '../input/input';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsSwitch } from '../switch/switch';
import { DsTextarea } from '../textarea/textarea';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-agent-builder*); this component renders ds-react's AgentBuilder form
// and test chat. Running the test is yours: send its question, steps and answer back in `test`.

/** A picture the agent can have on its tile; the picture is `<ng-template dsAgentBuilderIcon="<its id>">`. */
export interface BuilderAvatar {
  id: string;
  /** Its accessible name: "Robot". */
  label: string;
}

/** A tool the agent may use, with a switch; its icon is `<ng-template dsAgentBuilderIcon="<its id>">`. */
export interface BuilderTool {
  id: string;
  name: string;
  /** What it may do with it: "Draft emails; never sends them". */
  description?: string;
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

/** An avatar's picture or a tool's icon, by its id, 16 px in `currentColor`. */
@Directive({ selector: 'ng-template[dsAgentBuilderIcon]' })
export class DsAgentBuilderIcon {
  readonly name = input.required<string>({ alias: 'dsAgentBuilderIcon' });
  readonly template = inject(TemplateRef);
}

/** Marks the composer under the test chat, usually `<div dsAIChatComposer>`; its question starts a test. */
@Directive({ selector: '[dsAgentBuilderComposer]' })
export class DsAgentBuilderComposer {}

/**
 * Figma pattern "Agent Builder" on a native `<section>`: make an agent and try it in one place. A name and an avatar,
 * its instructions with a count, the tools it may use (each with a switch) and the files it knows; the test chat beside
 * it says what is on, shows each step spin and check off, then the answer. Switching a tool off changes the next answer.
 *
 *     <section dsAgentBuilder [(name)]="name" [tools]="tools" [(toolsOn)]="on" [files]="files" [test]="test" (create)="save()">
 *       <div dsAIChatComposer dsAgentBuilderComposer layout="column" (submit)="ask($event)"></div>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentBuilder]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsIcon, DsInput, DsLeadingIcon, DsSpinner, DsSwitch, DsTextarea, DsToggle, DsToggleGroup, NgTemplateOutlet],
  host: {
    class: 'ds-agent-builder',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.name]': 'null',
    '[attr.avatars]': 'null',
    '[attr.avatar]': 'null',
    '[attr.instructions]': 'null',
    '[attr.instructionsLimit]': 'null',
    '[attr.tools]': 'null',
    '[attr.toolsOn]': 'null',
    '[attr.files]': 'null',
    '[attr.addFileButton]': 'null',
    '[attr.test]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-agent-builder__header">
      ${riRobot2LineHidden}
      <h3 [id]="id + '-title'" class="ds-agent-builder__title">{{ t().title }}</h3>
      <span class="ds-agent-builder__subtitle">{{ t().subtitle }}</span>
    </div>
    <div class="ds-agent-builder__main">
      <div class="ds-agent-builder__setup">
        <div class="ds-agent-builder__field">
          <label [for]="id + '-name'" class="ds-agent-builder__label">{{ t().name }}</label>
          <ds-input [id]="id + '-name'" [(value)]="name" />
        </div>
        @if (avatars().length) {
          <div class="ds-agent-builder__field">
            <span [id]="id + '-avatar'" class="ds-agent-builder__label">{{ t().avatar }}</span>
            <div dsToggleGroup type="single" [attr.aria-labelledby]="id + '-avatar'" class="ds-agent-builder__avatars" [allowEmpty]="false" [value]="picked()" (valueChange)="pickAvatar($event)">
              @for (a of avatars(); track a.id) {
                <button dsToggle [value]="a.id" [attr.aria-label]="a.label"><ng-container dsIcon [ngTemplateOutlet]="icons().get(a.id) ?? null" /></button>
              }
            </div>
          </div>
        }
        <div class="ds-agent-builder__field">
          <div class="ds-agent-builder__label-row">
            <label [for]="id + '-instructions'" class="ds-agent-builder__label">{{ t().instructions }}</label>
            <span [id]="id + '-count'" class="ds-agent-builder__count" [class.ds-agent-builder__count--over]="count().over">{{ count().text }}</span>
          </div>
          <ds-textarea [id]="id + '-instructions'" [rows]="3" [(value)]="instructions" [invalid]="count().over" [aria-describedby]="id + '-count'" />
        </div>
        @if (tools().length) {
          <div class="ds-agent-builder__field">
            <div class="ds-agent-builder__label-row">
              <span [id]="id + '-tools'" class="ds-agent-builder__label">{{ t().tools }}</span>
              <span class="ds-agent-builder__count">{{ t().toolsOn(on(), tools().length) }}</span>
            </div>
            <ul class="ds-agent-builder__tools" [attr.aria-labelledby]="id + '-tools'">
              @for (tool of tools(); track tool.id) {
                <li class="ds-agent-builder__tool">
                  <span class="ds-agent-builder__tool-icon" aria-hidden="true">
                    @if (icons().get(tool.id); as icon) {
                      <ng-container [ngTemplateOutlet]="icon" />
                    }
                  </span>
                  <span class="ds-agent-builder__tool-text">
                    <span [id]="id + '-tool-' + tool.id" class="ds-agent-builder__tool-name">{{ tool.name }}</span>
                    @if (tool.description !== undefined) {
                      <span class="ds-agent-builder__tool-description">{{ tool.description }}</span>
                    }
                  </span>
                  <ds-switch size="sm" [aria-labelledby]="id + '-tool-' + tool.id" [checked]="enabled().includes(tool.id)" (checkedChange)="flip(tool.id, $event)" />
                </li>
              }
            </ul>
          </div>
        }
        <div class="ds-agent-builder__field">
          <span [id]="id + '-knowledge'" class="ds-agent-builder__label">{{ t().knowledge }}</span>
          @if (files().length) {
            <ul class="ds-agent-builder__files" [attr.aria-labelledby]="id + '-knowledge'">
              @for (file of files(); track file.id) {
                <li class="ds-agent-builder__file">
                  <span class="ds-agent-builder__file-row">
                    ${riFilePdf2LineHidden}
                    <span class="ds-agent-builder__file-name">{{ file.name }}</span>
                    <span class="ds-agent-builder__file-size">{{ size(file.size) }}</span>
                    @if (file.status === 'ready') {
                      <span dsBadge variant="tint" color="green">{{ t().ready }}</span>
                    } @else {
                      <span class="ds-agent-builder__file-progress">{{ t().uploading(percent(file)) }}</span>
                    }
                  </span>
                  @if (file.status === 'uploading') {
                    <span class="ds-agent-builder__bar" aria-hidden="true"><span class="ds-agent-builder__bar-fill" [style.--progress]="(file.progress ?? 0) / 100"></span></span>
                  }
                </li>
              }
            </ul>
          }
          @if (addFileButton()) {
            <button dsButton variant="ghost" size="xs" class="ds-agent-builder__add" (click)="addFile.emit()">${riAddLineLead}{{ t().addFile }}</button>
          }
        </div>
      </div>
      <div class="ds-agent-builder__chat">
        <div class="ds-agent-builder__chat-header">
          <h4 [id]="id + '-chat'" class="ds-agent-builder__chat-title">{{ t().testChat }}</h4>
          <span dsBadge variant="tint">${riToolsLineIcon}{{ t().summary(on(), ready()) }}</span>
        </div>
        <div class="ds-agent-builder__messages" role="log" [attr.aria-labelledby]="id + '-chat'" [attr.aria-busy]="answering() || null">
          @if (test(); as test) {
            <p class="ds-agent-builder__question">{{ test.question }}</p>
            <div class="ds-agent-builder__answer">
              @if (test.steps.length) {
                <ul class="ds-agent-builder__steps">
                  @for (step of test.steps; track $index) {
                    <li [class]="'ds-agent-builder__step ds-agent-builder__step--' + step.status">
                      @if (step.status === 'done') {
                        <span class="ds-agent-builder__done" aria-hidden="true">${riCheckLine}</span>
                      } @else {
                        <span dsSpinner size="sm" decorative></span>
                      }
                      {{ step.label }}
                    </li>
                  }
                </ul>
              }
              @if (test.answer !== undefined) {
                <p class="ds-agent-builder__reply">{{ test.answer }}</p>
              }
            </div>
          } @else {
            <p class="ds-agent-builder__empty">{{ t().empty(name()) }}</p>
          }
        </div>
        @if (composer()) {
          <div class="ds-agent-builder__composer"><ng-content select="[dsAgentBuilderComposer]" /></div>
        }
      </div>
    </div>
    <div class="ds-agent-builder__footer">
      <button dsButton variant="ghost" size="sm" (click)="cancel.emit()">{{ t().cancel }}</button>
      <button dsButton size="sm" [disabled]="!name().trim() || count().over" (click)="create.emit()">{{ t().create }}</button>
    </div>
  `,
})
export class DsAgentBuilder {
  readonly name = model('');
  readonly avatars = input<BuilderAvatar[]>([]);
  /** The picked avatar's id; the first one by default. */
  readonly avatar = model<string>();
  readonly instructions = model('');
  /** Characters the instructions may take (default 1,000); past it the count turns red. */
  readonly instructionsLimit = input(1000);
  readonly tools = input<BuilderTool[]>([]);
  /** The ids of the tools that are on; all of them by default. */
  readonly toolsOn = model<string[]>();
  readonly files = input<BuilderFile[]>([]);
  /** Shows Add file (`(addFile)`). */
  readonly addFileButton = input(false, { transform: booleanAttribute });
  /** What the chat shows: nothing yet, or a test going on or answered. */
  readonly test = input<BuilderTest>();
  readonly labels = input<Partial<AgentBuilderLabels>>({});

  readonly addFile = output<void>();
  readonly cancel = output<void>();
  readonly create = output<void>();

  protected readonly id = uniqueId('ds-agent-builder');
  private readonly iconTemplates = contentChildren(DsAgentBuilderIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly composer = contentChild(DsAgentBuilderComposer);
  protected readonly t = computed<AgentBuilderLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly picked = computed(() => this.avatar() ?? this.avatars()[0]?.id ?? '');
  protected readonly enabled = computed(() => this.toolsOn() ?? this.tools().map((tool) => tool.id));
  protected readonly count = computed(() => textCount(this.instructions().length, this.instructionsLimit()));
  protected readonly on = computed(() => this.tools().filter((tool) => this.enabled().includes(tool.id)).length);
  protected readonly ready = computed(() => this.files().filter((f) => f.status === 'ready').length);
  protected readonly answering = computed(() => {
    const test = this.test();
    return test !== undefined && test.answer === undefined;
  });

  protected pickAvatar(value: string | string[]) {
    if (typeof value === 'string' && value) this.avatar.set(value);
  }

  protected flip(tool: string, checked: boolean) {
    const on = this.enabled();
    this.toolsOn.set(checked ? [...on, tool] : on.filter((x) => x !== tool));
  }

  protected size(bytes: number) {
    return formatFileSize(bytes);
  }

  protected percent(file: BuilderFile) {
    return Math.round(file.progress ?? 0);
  }
}
