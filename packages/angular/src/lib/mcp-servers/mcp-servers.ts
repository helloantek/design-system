import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, computed, contentChildren, inject, input, model, output, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsCheckbox } from '../checkbox/checkbox';
import { uniqueId } from '../internal/ids';
import { riAddLineLead, riArrowDownSLineHidden, riArrowRightSLineHidden, riServerLineHidden } from '../internal/remix';
import { DsInput } from '../input/input';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsSwitch } from '../switch/switch';

// Styles live in @helloantek/ds-css (classes ds-mcp-servers*); this component renders ds-react's McpServers.
// Connecting, signing in and retrying are yours: `connect`, `(signIn)` and `(retry)`; pass the servers back.

/** A tool a server offers; `readOnly` marks one that only reads. */
export interface McpTool {
  id: string;
  name: string;
  readOnly?: boolean;
}

export type McpServerStatus = 'connected' | 'signin' | 'error';

/** A server; its logo is `<ng-template dsMcpServerIcon="<its id>">`. */
export interface McpServer {
  id: string;
  name: string;
  status: McpServerStatus;
  /** Why it could not connect. */
  error?: string;
  tools?: McpTool[];
}

export interface McpServerDraft {
  name: string;
  url: string;
}

export interface McpAddState extends McpServerDraft {
  status?: 'connecting' | 'error';
  error?: string;
}

export interface McpServersLabels {
  title: string;
  subtitle: string;
  on: (on: number, total: number) => string;
  addServer: string;
  name: string;
  url: string;
  cancel: string;
  connect: string;
  connecting: string;
  tryAgain: string;
  tools: (count: number, off: number) => string;
  signInNeeded: string;
  signIn: string;
  retry: string;
  readOnly: string;
  toolsOf: (server: string) => string;
  announceAdded: (name: string) => string;
}

const LABELS: McpServersLabels = {
  title: 'MCP servers',
  subtitle: 'Tools the agent can use',
  on: (on, total) => `${on} of ${total} on`,
  addServer: 'Add server',
  name: 'Name',
  url: 'URL or command',
  cancel: 'Cancel',
  connect: 'Connect',
  connecting: 'Connecting…',
  tryAgain: 'Try again',
  tools: (count, off) => `${count} ${count === 1 ? 'tool' : 'tools'}${off ? ` · ${off} off` : ''}`,
  signInNeeded: 'Needs sign-in',
  signIn: 'Sign in',
  retry: 'Retry',
  readOnly: 'Read only',
  toolsOf: (server) => `${server} tools`,
  announceAdded: (name) => `${name} added`,
};

/** A server's logo, by the server's id, 16 px; `dsMcpServerIcon="*"` is the logo of any server without its own. */
@Directive({ selector: 'ng-template[dsMcpServerIcon]' })
export class DsMcpServerIcon {
  readonly name = input.required<string>({ alias: 'dsMcpServerIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "MCP Servers" on a native `<section>`: the servers an agent can reach and what it may do with them. A
 * row per server with its logo and state (connected with a tool count and a switch, needs sign-in, couldn’t connect);
 * a connected row opens its tools, each with a checkbox. Add server connects a new one through `connect`, and says why
 * it could not under the field when `connect` throws.
 *
 *     <section dsMcpServers [servers]="servers" [(on)]="on" [connect]="add" (signIn)="signIn($event)">
 *       <ng-template dsMcpServerIcon="github"><svg …/></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsMcpServers]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsCheckbox, DsInput, DsLeadingIcon, DsSpinner, DsSwitch, NgTemplateOutlet],
  host: {
    class: 'ds-mcp-servers',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.servers]': 'null',
    '[attr.toolsOff]': 'null',
    '[attr.open]': 'null',
    '[attr.connect]': 'null',
    '[attr.adding]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-mcp-servers__header">
      ${riServerLineHidden}
      <h3 [id]="id + '-title'" class="ds-mcp-servers__title">{{ t().title }}</h3>
      <span class="ds-mcp-servers__subtitle">{{ t().subtitle }}</span>
      <span dsBadge class="ds-mcp-servers__on">{{ t().on(onCount(), connected().length) }}</span>
      <button dsButton variant="outline" size="xs" [attr.aria-expanded]="adding() !== null" (click)="adding() ? closeAdding() : startAdding()">${riAddLineLead}{{ t().addServer }}</button>
    </div>
    @if (adding(); as form) {
      <form class="ds-mcp-servers__add" [attr.aria-label]="t().addServer" [attr.aria-busy]="form.status === 'connecting' || null" novalidate (submit)="submit($event)">
        <ds-input [label]="t().name" [value]="form.name" [disabled]="form.status === 'connecting'" (valueChange)="edit('name', $event)" />
        <ds-input [label]="t().url" [value]="form.url" [disabled]="form.status === 'connecting'" [error]="form.status === 'error' ? form.error : undefined" (valueChange)="edit('url', $event)" />
        <div class="ds-mcp-servers__actions">
          <button dsButton variant="ghost" size="sm" (click)="closeAdding()">{{ t().cancel }}</button>
          @if (form.status === 'connecting') {
            <button dsButton size="sm" disabled><span dsSpinner dsLeadingIcon size="sm" decorative></span>{{ t().connecting }}</button>
          } @else {
            <button dsButton type="submit" size="sm" [disabled]="!form.name.trim() || !form.url.trim()">{{ form.status === 'error' ? t().tryAgain : t().connect }}</button>
          }
        </div>
      </form>
    }
    <ul class="ds-mcp-servers__list">
      @for (server of servers(); track server.id) {
        <li class="ds-mcp-servers__server" [class.ds-mcp-servers__server--open]="isOpen(server)">
          <ng-template #head>
            <span class="ds-mcp-servers__tile" aria-hidden="true">
              @if (icons().get(server.id) ?? icons().get('*'); as icon) {
                <ng-container [ngTemplateOutlet]="icon" />
              }
            </span>
            <span class="ds-mcp-servers__text">
              <span [id]="id + '-' + server.id" class="ds-mcp-servers__name">{{ server.name }}</span>
              <span [class]="'ds-mcp-servers__status ds-mcp-servers__status--' + server.status">
                <span class="ds-mcp-servers__dot"></span>{{ server.status === 'connected' ? t().tools(server.tools?.length ?? 0, offCount(server)) : server.status === 'signin' ? t().signInNeeded : server.error }}
              </span>
            </span>
          </ng-template>
          <div class="ds-mcp-servers__row">
            @if (server.status === 'connected') {
              <button
                type="button"
                class="ds-mcp-servers__toggle"
                [attr.aria-expanded]="isOpen(server)"
                [attr.aria-controls]="id + '-' + server.id + '-tools'"
                [attr.aria-label]="t().toolsOf(server.name)"
                (click)="open.set(isOpen(server) ? null : server.id)"
              >
                <ng-container [ngTemplateOutlet]="head" />
                @if (isOpen(server)) {
                  ${riArrowDownSLineHidden}
                } @else {
                  ${riArrowRightSLineHidden}
                }
              </button>
              <ds-switch size="sm" [aria-labelledby]="id + '-' + server.id" [checked]="enabled().includes(server.id)" (checkedChange)="flip(server.id, $event)" />
            } @else {
              <span class="ds-mcp-servers__toggle"><ng-container [ngTemplateOutlet]="head" /></span>
              <button dsButton variant="outline" size="xs" [attr.aria-describedby]="id + '-' + server.id" (click)="server.status === 'signin' ? signIn.emit(server.id) : retry.emit(server.id)">{{ server.status === 'signin' ? t().signIn : t().retry }}</button>
            }
          </div>
          @if (isOpen(server)) {
            <ul [id]="id + '-' + server.id + '-tools'" class="ds-mcp-servers__tools" [attr.aria-labelledby]="id + '-' + server.id">
              @for (tool of server.tools ?? []; track tool.id) {
                <li class="ds-mcp-servers__tool" [class.ds-mcp-servers__tool--off]="isOff(server, tool)">
                  <ds-checkbox [id]="id + '-' + server.id + '-tool-' + tool.id" [aria-label]="tool.name" [checked]="!isOff(server, tool)" (checkedChange)="pick(server, tool, $event)" />
                  <label [for]="id + '-' + server.id + '-tool-' + tool.id" class="ds-mcp-servers__tool-name">{{ tool.name }}</label>
                  @if (tool.readOnly) {
                    <span class="ds-mcp-servers__read-only">{{ t().readOnly }}</span>
                  }
                </li>
              }
            </ul>
          }
        </li>
      }
    </ul>
    <span role="status" class="ds-mcp-servers__hidden">{{ announce() }}</span>
  `,
})
export class DsMcpServers {
  readonly servers = input<McpServer[]>([]);
  /** The ids of the connected servers that are switched on; all connected ones by default. */
  readonly on = model<string[]>();
  /** The tools switched off, by server id. */
  readonly toolsOff = model<Record<string, string[]>>({});
  /** The server whose tools are open, or null. */
  readonly open = model<string | null>(null);
  /** Add server: connect to it. Throw (or reject) with the reason to show it under the field. */
  readonly connect = input<(server: McpServerDraft) => void | Promise<void>>();
  /** The Add server form, as typed, or null when it is closed. */
  readonly adding = model<McpAddState | null>(null);
  readonly labels = input<Partial<McpServersLabels>>({});

  readonly signIn = output<string>();
  readonly retry = output<string>();

  protected readonly id = uniqueId('ds-mcp-servers');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly iconTemplates = contentChildren(DsMcpServerIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly t = computed<McpServersLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly connected = computed(() => this.servers().filter((s) => s.status === 'connected'));
  protected readonly enabled = computed(() => this.on() ?? this.connected().map((s) => s.id));
  protected readonly onCount = computed(() => this.connected().filter((s) => this.enabled().includes(s.id)).length);
  protected readonly announce = signal('');

  protected isOpen(server: McpServer) {
    return server.status === 'connected' && this.open() === server.id;
  }

  protected isOff(server: McpServer, tool: McpTool) {
    return (this.toolsOff()[server.id] ?? []).includes(tool.id);
  }

  protected offCount(server: McpServer) {
    return (server.tools ?? []).filter((tool) => this.isOff(server, tool)).length;
  }

  protected flip(server: string, checked: boolean) {
    const on = this.enabled();
    this.on.set(checked ? [...on, server] : on.filter((x) => x !== server));
  }

  protected pick(server: McpServer, tool: McpTool, checked: boolean) {
    const off = this.toolsOff();
    const here = off[server.id] ?? [];
    this.toolsOff.set({ ...off, [server.id]: checked ? here.filter((x) => x !== tool.id) : [...here, tool.id] });
  }

  private focus(selector: string) {
    requestAnimationFrame(() => this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus());
  }

  protected startAdding() {
    this.adding.set(this.adding() ?? { name: '', url: '' });
    this.focus('.ds-mcp-servers__add input');
  }

  protected closeAdding() {
    this.adding.set(null);
    this.focus('.ds-mcp-servers__header .ds-button');
  }

  // The error stays until the next try, so the field keeps saying what went wrong while it is being fixed.
  protected edit(field: keyof McpServerDraft, text: string) {
    const form = this.adding();
    if (form) this.adding.set({ ...form, [field]: text });
  }

  protected async submit(event: Event) {
    event.preventDefault();
    const form = this.adding();
    if (!form || form.status === 'connecting' || !form.name.trim() || !form.url.trim()) return;
    const draft = { name: form.name.trim(), url: form.url.trim() };
    this.adding.set({ ...draft, status: 'connecting' });
    try {
      await this.connect()?.(draft);
      this.adding.set(null);
      this.announce.set(this.t().announceAdded(draft.name));
      this.focus('.ds-mcp-servers__header .ds-button');
    } catch (error) {
      this.adding.set({ ...draft, status: 'error', error: error instanceof Error ? error.message : String(error) });
      this.focus('.ds-mcp-servers__add input[aria-invalid="true"]');
    }
  }
}
