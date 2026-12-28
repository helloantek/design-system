import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, input, model, output, signal } from '@angular/core';
import { agentTerminalState, type AgentTerminalState, type TerminalCommandStatus } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsCheckbox } from '../checkbox/checkbox';
import { DsKbd } from '../kbd/kbd';
import { riCheckLineHidden, riCloseLineHidden, riCornerDownLeftLine, riSparkling2FillHidden, riTerminalBoxLineHidden } from '../internal/remix';
import { uniqueId } from '../internal/ids';
import { DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-terminal*); this component renders ds-react's AgentTerminal markup.

export type { AgentTerminalState, TerminalCommandStatus };

/** A line of a command's output; `error` lines are red. */
export type TerminalOutputLine = string | { text: string; error?: boolean };

/** One command the agent runs, ran or wants to run. */
export interface TerminalCommand {
  id: string;
  /** The command as typed: "npm run migrate -- --env=production" (shown after "$ "). */
  command: string;
  status: TerminalCommandStatus;
  /** How long it took or runs: "0.8 s". */
  time?: string;
  /** What it printed. */
  output?: TerminalOutputLine[];
  /** Waiting only: why the agent wants to run it. */
  reason?: string;
  /** Failed only: its exit code. */
  exitCode?: number;
}

export interface AgentTerminalLabels {
  title: string;
  /** The header's state. */
  state: (state: AgentTerminalState, waiting: number) => string;
  run: string;
  deny: string;
  stop: string;
  allowAlways: string;
  deniedBy: string;
  exitCode: (code: number) => string;
  /** The marks' names for screen readers. */
  mark: Record<TerminalCommandStatus, string>;
}

const LABELS: AgentTerminalLabels = {
  title: 'Terminal',
  state: (state, waiting) => (state === 'waiting' ? `${waiting} waiting` : { running: 'Running', denied: 'Denied', failed: 'Failed', idle: 'Done' }[state]),
  run: 'Run',
  deny: 'Deny',
  stop: 'Stop',
  allowAlways: 'Don’t ask again for this command',
  deniedBy: 'Denied by you',
  exitCode: (code) => `Exit code ${code}`,
  mark: { done: 'Done', running: 'Running', waiting: 'Waiting for you', denied: 'Denied', failed: 'Failed' },
};

/**
 * Figma pattern "Agent Terminal" on a native `<section>`: the shell an agent works in, where every command waits
 * behind Run or Deny. Finished commands show their status, time and output; the waiting one stands in a well with
 * the agent's reason, Run (`(run)`, Enter), Deny (`(deny)`, Esc) and a box to stop asking for that exact command
 * (`[(allowAlways)]`). A running command has Stop (`(stop)`); a denied or failed one is followed by the agent's
 * `reply`. `agentTerminalState` from `@helloantek/ds-core` gives the header's state. Focus follows the decision.
 *
 *     <section dsAgentTerminal cwd="~/billing-api" [commands]="commands()" (run)="run($event)" (deny)="deny($event)"></section>
 */
@Component({
  selector: 'section[dsAgentTerminal]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsCheckbox, DsKbd, DsSpinner, DsTrailingIcon],
  host: {
    '[class]': '"ds-agent-terminal ds-agent-terminal--" + summary().state',
    '[attr.aria-labelledby]': 'id + "-title"',
    tabindex: '-1',
    '[attr.cwd]': 'null',
    '[attr.commands]': 'null',
    '[attr.reply]': 'null',
    '[attr.allowAlways]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-agent-terminal__header">
      ${riTerminalBoxLineHidden}
      <h3 class="ds-agent-terminal__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (cwd() !== undefined) {
        <span class="ds-agent-terminal__cwd">{{ cwd() }}</span>
      }
      <span class="ds-agent-terminal__state">{{ t().state(summary().state, summary().waiting) }}</span>
      @if (running(); as r) {
        <button dsButton variant="outline" size="xs" (click)="stop.emit(r.id)">{{ t().stop }}</button>
      }
    </div>
    <div class="ds-agent-terminal__commands">
      <ol class="ds-agent-terminal__list">
        @for (c of commands(); track c.id) {
          @if (c.status === 'waiting') {
            <li class="ds-agent-terminal__command ds-agent-terminal__command--waiting" tabindex="-1" (keydown)="key($event, c.id)">
              <div class="ds-agent-terminal__line">
                <span class="ds-agent-terminal__mark" role="img" [attr.aria-label]="t().mark.waiting">
                  <svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.25"></circle></svg>
                </span>
                <code class="ds-agent-terminal__text">$ {{ c.command }}</code>
              </div>
              @if (c.reason !== undefined) {
                <p class="ds-agent-terminal__why">
                  ${riSparkling2FillHidden}
                  <span>{{ c.reason }}</span>
                </p>
              }
              <div class="ds-agent-terminal__actions">
                <ds-checkbox [label]="t().allowAlways" [(checked)]="allowAlways" />
                <button dsButton variant="ghost" size="sm" aria-keyshortcuts="Escape" (click)="decide('deny', c.id)">{{ t().deny }}<kbd dsKbd dsTrailingIcon size="sm">Esc</kbd></button>
                <button dsButton size="sm" aria-keyshortcuts="Enter" (click)="decide('run', c.id)">{{ t().run }}<kbd dsKbd dsTrailingIcon size="sm" variant="inverted" label="Enter">${riCornerDownLeftLine}</kbd></button>
              </div>
            </li>
          } @else {
            <li [class]="'ds-agent-terminal__command ds-agent-terminal__command--' + c.status">
              <div class="ds-agent-terminal__line">
                @if (c.status === 'running') {
                  <span dsSpinner size="sm" [label]="t().mark.running"></span>
                } @else {
                  <span class="ds-agent-terminal__mark" role="img" [attr.aria-label]="t().mark[c.status]">
                    @if (c.status === 'done') {
                      ${riCheckLineHidden}
                    } @else if (c.status === 'failed') {
                      ${riCloseLineHidden}
                    }
                  </span>
                }
                <code class="ds-agent-terminal__text">$ {{ c.command }}</code>
                @if (c.status === 'denied') {
                  <span class="ds-agent-terminal__time">{{ t().deniedBy }}</span>
                } @else if (c.status === 'failed' && c.exitCode !== undefined) {
                  <span class="ds-agent-terminal__time">{{ t().exitCode(c.exitCode) }}</span>
                } @else if (c.time !== undefined) {
                  <span class="ds-agent-terminal__time">{{ c.time }}</span>
                }
              </div>
              @if (c.output?.length) {
                <samp class="ds-agent-terminal__output">
                  @for (line of c.output; track $index) {
                    <span [class]="isError(line) ? 'ds-agent-terminal__output-line ds-agent-terminal__output-line--error' : 'ds-agent-terminal__output-line'">{{ text(line) }}</span>
                  }
                </samp>
              }
            </li>
          }
        }
      </ol>
      @if (reply() !== undefined) {
        <p class="ds-agent-terminal__reply" role="status">
          ${riSparkling2FillHidden}
          <span>{{ reply() }}</span>
        </p>
      }
    </div>
  `,
})
export class DsAgentTerminal {
  /** Where it runs: "~/billing-api". */
  readonly cwd = input<string | undefined>(undefined);
  readonly commands = input.required<TerminalCommand[]>();
  /** The agent's reply after a denied or failed command. */
  readonly reply = input<string | undefined>(undefined);
  /** The waiting command's "Don't ask again" box. Two-way: `[(allowAlways)]`. */
  readonly allowAlways = model(false);
  readonly labels = input<Partial<AgentTerminalLabels>>({});

  /** Run (or Enter) on the waiting command, with its id. */
  readonly run = output<string>();
  /** Deny (or Esc) on the waiting command, with its id. */
  readonly deny = output<string>();
  /** Stop on the running command, with its id. */
  readonly stop = output<string>();

  protected readonly id = uniqueId('ds-agent-terminal');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = computed<AgentTerminalLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly summary = computed(() => agentTerminalState(this.commands()));
  protected readonly running = computed(() => this.commands().find((c) => c.status === 'running'));
  /** The command last run or denied, until it no longer waits. */
  private readonly decided = signal<string | null>(null);

  constructor() {
    // Focus follows the decision: to Stop once a command runs, else to the next waiting command's well, else to the
    // card, so the keyboard is never left on a button that is gone.
    afterRenderEffect(() => {
      const id = this.decided();
      if (id === null || this.commands().some((c) => c.id === id && c.status === 'waiting')) return;
      this.decided.set(null);
      (this.host.querySelector<HTMLElement>('.ds-agent-terminal__header .ds-button') ?? this.host.querySelector<HTMLElement>('.ds-agent-terminal__command--waiting') ?? this.host).focus();
    });
  }

  protected text(line: TerminalOutputLine) {
    return typeof line === 'string' ? line : line.text;
  }

  protected isError(line: TerminalOutputLine) {
    return typeof line !== 'string' && !!line.error;
  }

  protected decide(action: 'run' | 'deny', id: string) {
    this.decided.set(id);
    if (action === 'run') this.run.emit(id);
    else this.deny.emit(id);
  }

  /** Enter runs and Esc denies the waiting command while focus is in its well (Enter on a control is the control's). */
  protected key(event: KeyboardEvent, id: string) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.decide('deny', id);
    } else if (event.key === 'Enter' && !(event.target as HTMLElement).closest('button, input, a')) {
      event.preventDefault();
      this.decide('run', id);
    }
  }
}
