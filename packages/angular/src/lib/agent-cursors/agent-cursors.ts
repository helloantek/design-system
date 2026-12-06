import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { docPending, docSuggestions } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCursorFill, riFileTextLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-cursors*); this component renders ds-react's AgentCursors markup.

/** An agent's colour: its pointer, its name tag, and its selection when it resizes an image. */
export type AgentCursorColor = 'red' | 'orange' | 'amber' | 'lime' | 'green' | 'teal' | 'cyan' | 'blue' | 'violet' | 'fuchsia' | 'pink';

/** An agent in the document. */
export interface CursorAgent {
  id: string;
  name: string;
  /** Its 12 px logo: the name of an `<ng-template dsAgentCursorsIcon>`. */
  icon?: string;
  color: AgentCursorColor;
}

/** A suggested edit: words to strike (`remove`), words to add (`add`), or both. */
export interface DocSuggestion {
  kind: 'suggestion';
  id: string;
  /** The agent suggesting it. */
  agent: string;
  remove?: string;
  add?: string;
  /** Why, shown when it is open. */
  reason?: string;
  /** What it cost: "$0.02". */
  cost?: string;
  /** Still being typed, letter by letter: it cannot be opened yet. */
  typing?: boolean;
}

/** Text with suggestions in it. */
export type DocRun = string | DocSuggestion;

export type DocBlock =
  | { kind: 'title' | 'paragraph' | 'heading'; id: string; text: DocRun[] }
  /** An image `width` × `height` px, with `text` beside it. `icon`: a template name. `resizing`: the agent resizing it now. */
  | { kind: 'image'; id: string; alt: string; icon?: string; width: number; height: number; resizing?: string; text?: DocRun[] }
  | { kind: 'code'; id: string; lines: DocRun[][] };

/** Where an agent's pointer is, in px from the top left of the page. */
export interface DocCursor {
  agent: string;
  x: number;
  y: number;
}

/** A comment an agent leaves beside a block. */
export interface DocComment {
  id: string;
  agent: string;
  /** The block it is about. */
  block: string;
  text: string;
  /** It waits for your answer (tagged Needs you; the block is outlined). */
  needsYou?: boolean;
  /** Answers, as buttons, before Reply. */
  answers?: string[];
}

export interface AgentCursorsLabels {
  title: string;
  path: string;
  agents: string;
  pending: (suggestions: number, comments: number) => string;
  acceptAll: string;
  done: string;
  removed: string;
  added: string;
  suggestedBy: (name: string) => string;
  typing: (name: string) => string;
  suggestionOf: (name: string) => string;
  accept: string;
  reject: string;
  resizing: (name: string, width: number, height: number) => string;
  size: (width: number, height: number) => string;
  commentFrom: (name: string) => string;
  needsYou: string;
  reply: string;
}

const LABELS: AgentCursorsLabels = {
  title: 'Shared document',
  path: 'Document',
  agents: 'In this document',
  pending: docPending,
  acceptAll: 'Accept all',
  done: 'Agents left · all suggestions accepted',
  removed: 'removed',
  added: 'added',
  suggestedBy: (name) => `suggested by ${name}`,
  typing: (name) => `${name} is typing`,
  suggestionOf: (name) => `${name}’s suggestion`,
  accept: 'Accept',
  reject: 'Reject',
  resizing: (name, width, height) => `${name} is resizing it to ${width} × ${height}`,
  size: (width, height) => `${width} × ${height}`,
  commentFrom: (name) => `Comment from ${name}`,
  needsYou: 'Needs you',
  reply: 'Reply',
};

/** What an answer to a comment emits: the comment's id and the answer. */
export interface CursorCommentEvent {
  comment: string;
  value: string;
}

/** An icon or logo, in `currentColor`: `<ng-template dsAgentCursorsIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentCursorsIcon]' })
export class DsAgentCursorsIcon {
  /** The name agents and images give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentCursorsIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Cursors" (`<section dsAgentCursors>`): agents working in a document like multiplayer teammates.
 * Live pointers with names, suggestions typed in place (struck words in red, new words in green) that open a card with
 * Accept and Reject, an image resized in place, code fixed in place and comments beside the page. The bar says who is
 * in, what waits for you and what it cost, with Accept all. Logos are named templates.
 *
 *     <section dsAgentCursors [path]="path" [agents]="agents" [blocks]="blocks" [cursors]="cursors" cost="$1.00"
 *       [(openSuggestion)]="open" (accept)="accept($event)" (reject)="reject($event)" (acceptAll)="acceptAll()">
 *       <ng-template dsAgentCursorsIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentCursors]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton],
  host: {
    class: 'ds-agent-cursors',
    '[attr.aria-label]': 't().title',
    '[attr.path]': 'null',
    '[attr.agents]': 'null',
    '[attr.blocks]': 'null',
    '[attr.cursors]': 'null',
    '[attr.comments]': 'null',
    '[attr.cost]': 'null',
    '[attr.done]': 'null',
    '[attr.openSuggestion]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #iconOf let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <ng-template #runs let-text>
      @for (part of text; track $index) {
        @if (asSuggestion(part); as s) {
          @if (s.typing) {
            <span class="ds-agent-cursors__suggestion ds-agent-cursors__suggestion--typing" [attr.data-suggestion]="s.id"
              >@if (s.remove) {<del><span class="ds-agent-cursors__sr">{{ t().removed }} </span>{{ s.remove }}</del>}@if (s.add) {<ins><span class="ds-agent-cursors__sr"> {{ t().added }} </span>{{ s.add }}</ins>}<span class="ds-agent-cursors__sr"> ({{ t().typing(nameOf(s.agent)) }})</span></span
            >
          } @else {
            <span class="ds-agent-cursors__suggestion" [attr.data-suggestion]="s.id"
              ><button
                type="button"
                [id]="toggleId(s.id)"
                class="ds-agent-cursors__suggestion-toggle"
                [attr.aria-expanded]="openSuggestion() === s.id"
                [attr.aria-controls]="openSuggestion() === s.id ? id + '-popover-' + s.id : null"
                (click)="openSuggestion.set(openSuggestion() === s.id ? null : s.id)"
                (keydown.escape)="close($event, s.id)"
              >@if (s.remove) {<del><span class="ds-agent-cursors__sr">{{ t().removed }} </span>{{ s.remove }}</del>}@if (s.add) {<ins><span class="ds-agent-cursors__sr"> {{ t().added }} </span>{{ s.add }}</ins>}<span class="ds-agent-cursors__sr">, {{ t().suggestedBy(nameOf(s.agent)) }}</span></button
              >@if (openSuggestion() === s.id) {<span
                  class="ds-agent-cursors__popover"
                  [id]="id + '-popover-' + s.id"
                  role="group"
                  [attr.aria-label]="t().suggestionOf(nameOf(s.agent))"
                  (keydown.escape)="close($event, s.id)"
                  ><span class="ds-agent-cursors__who"
                    ><span class="ds-agent-cursors__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: iconName(s.agent) }" /></span
                    ><span class="ds-agent-cursors__name">{{ nameOf(s.agent) }}</span
                    >@if (s.cost) {<span class="ds-agent-cursors__muted">{{ s.cost }}</span>}</span
                  >@if (s.reason) {<span class="ds-agent-cursors__reason">{{ s.reason }}</span>}<span class="ds-agent-cursors__actions"
                    ><button dsButton size="sm" (click)="decide(s.id, true)">{{ t().accept }}</button
                    ><button dsButton variant="outline" size="sm" (click)="decide(s.id, false)">{{ t().reject }}</button></span
                  ></span
                >}</span
            >
          }
        } @else {<ng-container>{{ part }}</ng-container>}
      }
    </ng-template>
    <div class="ds-agent-cursors__bar">
      ${riFileTextLineHidden}
      <nav class="ds-agent-cursors__path" [attr.aria-label]="t().path">
        <ol>
          @for (step of path(); track $index) {
            <li [attr.aria-current]="$last ? 'page' : null">{{ step }}</li>
          }
        </ol>
      </nav>
      <ul class="ds-agent-cursors__agents" [attr.aria-label]="t().agents">
        @for (agent of agents(); track agent.id) {
          <li class="ds-agent-cursors__agent">
            <ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: agent.icon }" />
            <span class="ds-agent-cursors__sr">{{ agent.name }}</span>
          </li>
        }
      </ul>
      @if (done()) {
        <span class="ds-agent-cursors__done">{{ t().done }}</span>
      } @else {
        @if (pending()) {
          <span class="ds-agent-cursors__pending">{{ pending() }}</span>
        }
        @if (cost()) {
          <span class="ds-agent-cursors__cost">{{ cost() }}</span>
        }
        @if (suggestions().length > 0) {
          <button dsButton size="sm" (click)="acceptAll.emit()">{{ t().acceptAll }}</button>
        }
      }
    </div>
    <div class="ds-agent-cursors__page">
      @for (row of rows(); track row.block.id) {
        <div [class]="'ds-agent-cursors__block' + (row.comment?.needsYou ? ' ds-agent-cursors__block--commented' : '')" [attr.data-block]="row.block.id">
          @switch (row.block.kind) {
            @case ('code') {
              <pre class="ds-agent-cursors__code">@for (line of row.lines; track $index) {<span class="ds-agent-cursors__line"><ng-container [ngTemplateOutlet]="runs" [ngTemplateOutletContext]="{ $implicit: line }" /></span>}</pre>
            }
            @case ('image') {
              @if (row.image; as image) {
                <div class="ds-agent-cursors__figure">
                  <div
                    [class]="'ds-agent-cursors__image' + (row.resizer ? ' ds-agent-cursors__tone--' + row.resizer.color : '')"
                    role="img"
                    [attr.aria-label]="row.resizer ? image.alt + ', ' + t().resizing(row.resizer.name, image.width, image.height) : image.alt"
                    [style.width.px]="image.width"
                    [style.height.px]="image.height"
                  >
                    <ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: image.icon }" />
                    @if (row.resizer) {
                      <span class="ds-agent-cursors__selection"></span>
                      <span class="ds-agent-cursors__handle ds-agent-cursors__handle--nw"></span>
                      <span class="ds-agent-cursors__handle ds-agent-cursors__handle--ne"></span>
                      <span class="ds-agent-cursors__handle ds-agent-cursors__handle--sw"></span>
                      <span class="ds-agent-cursors__handle ds-agent-cursors__handle--se"></span>
                      <span class="ds-agent-cursors__size">{{ t().size(image.width, image.height) }}</span>
                    }
                  </div>
                  @if (image.text && image.text.length > 0) {
                    <p class="ds-agent-cursors__paragraph"><ng-container [ngTemplateOutlet]="runs" [ngTemplateOutletContext]="{ $implicit: image.text }" /></p>
                  }
                </div>
              }
            }
            @default {
              <p [class]="'ds-agent-cursors__' + row.block.kind"><ng-container [ngTemplateOutlet]="runs" [ngTemplateOutletContext]="{ $implicit: row.text }" /></p>
            }
          }
          @if (row.comment; as comment) {
            <div class="ds-agent-cursors__comment" role="note" [attr.aria-label]="t().commentFrom(nameOf(comment.agent))" [attr.data-comment]="comment.id">
              <div class="ds-agent-cursors__who">
                <span class="ds-agent-cursors__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: iconName(comment.agent) }" /></span>
                <span class="ds-agent-cursors__name">{{ nameOf(comment.agent) }}</span>
                @if (comment.needsYou) {
                  <span dsBadge variant="tint" color="amber">{{ t().needsYou }}</span>
                }
              </div>
              <p class="ds-agent-cursors__comment-text">{{ comment.text }}</p>
              <div class="ds-agent-cursors__actions">
                @for (answer of comment.answers ?? []; track answer) {
                  <button dsButton variant="outline" size="sm" (click)="answered.emit({ comment: comment.id, value: answer })">{{ answer }}</button>
                }
                <button dsButton variant="ghost" size="sm" (click)="reply.emit(comment.id)">{{ t().reply }}</button>
              </div>
            </div>
          }
        </div>
      }
      @if (cursors().length > 0) {
        <div class="ds-agent-cursors__cursors" aria-hidden="true">
          @for (cursor of cursors(); track cursor.agent) {
            <span [class]="'ds-agent-cursors__cursor ds-agent-cursors__tone--' + (agentOf(cursor.agent)?.color ?? 'blue')" [style.left.px]="cursor.x" [style.top.px]="cursor.y">
              ${riCursorFill}
              <span class="ds-agent-cursors__cursor-name">{{ agentOf(cursor.agent)?.name ?? cursor.agent }}</span>
            </span>
          }
        </div>
      }
    </div>
  `,
})
export class DsAgentCursors {
  /** Where the document is: ["Product", "Launches"]; the last is the document. */
  readonly path = input<string[]>([]);
  /** The agents in the document, in the order of the bar. */
  readonly agents = input<CursorAgent[]>([]);
  /** The document, top to bottom, with the agents' suggestions in it. */
  readonly blocks = input<DocBlock[]>([]);
  /** The agents' pointers. */
  readonly cursors = input<DocCursor[]>([]);
  /** Comments beside the page. */
  readonly comments = input<DocComment[]>([]);
  /** What the agents' work cost so far: "$1.00". */
  readonly cost = input<string>();
  /** The agents finished and left: the bar says so, in green. */
  readonly done = input(false, { transform: (v: boolean | string) => v !== false && v !== 'false' });
  /** The suggestion whose card is open (an id), or null. Two-way: `[(openSuggestion)]`. */
  readonly openSuggestion = model<string | null>(null);
  readonly labels = input<Partial<AgentCursorsLabels>>({});

  /** A suggestion was accepted: its id. */
  readonly accept = output<string>();
  /** A suggestion was rejected: its id. */
  readonly reject = output<string>();
  readonly acceptAll = output<void>();
  /** One of a comment's answers was chosen: `{ comment, value }`. */
  readonly answered = output<CursorCommentEvent>({ alias: 'answer' });
  /** Reply on a comment: its id. */
  readonly reply = output<string>();

  protected readonly id = uniqueId('ds-agent-cursors');
  private readonly iconTemplates = contentChildren(DsAgentCursorsIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<AgentCursorsLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly suggestions = computed(() => docSuggestions<DocSuggestion>(this.blocks()));
  protected readonly pending = computed(() => (this.done() ? '' : this.t().pending(this.suggestions().length, this.comments().length)));
  protected readonly rows = computed(() =>
    this.blocks().map((block) => ({
      block,
      comment: this.comments().find((c) => c.block === block.id),
      text: block.kind === 'code' || block.kind === 'image' ? [] : block.text,
      lines: block.kind === 'code' ? block.lines : [],
      image: block.kind === 'image' ? block : null,
      resizer: block.kind === 'image' && block.resizing !== undefined ? this.agentOf(block.resizing) : undefined,
    })),
  );

  protected agentOf(who: string) {
    return this.agents().find((a) => a.id === who);
  }

  protected nameOf(who: string) {
    return this.agentOf(who)?.name ?? who;
  }

  protected iconName(who: string) {
    return this.agentOf(who)?.icon;
  }

  protected asSuggestion(part: DocRun): DocSuggestion | null {
    return typeof part === 'string' ? null : part;
  }

  protected toggleId(suggestion: string) {
    return `${this.id}-suggestion-${suggestion}`;
  }

  protected close(event: Event, suggestion: string) {
    if (this.openSuggestion() !== suggestion) return;
    event.preventDefault();
    this.openSuggestion.set(null);
    document.getElementById(this.toggleId(suggestion))?.focus();
  }

  protected decide(suggestion: string, accept: boolean) {
    this.openSuggestion.set(null);
    (accept ? this.accept : this.reject).emit(suggestion);
  }
}
