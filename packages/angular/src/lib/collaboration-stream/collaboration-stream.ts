import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, computed, contentChild, contentChildren, inject, input, model, output } from '@angular/core';
import { streamShows, streamTarget } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineHidden, riArrowGoBackLineHidden, riAtLineHidden, riCloseLineHidden, riFileTextLineHidden, riUserLine } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-collaboration-stream*); this component renders ds-react's
// CollaborationStream markup.

/** An agent in the conversation (you are always there too, as `you`). */
export interface StreamAgent {
  id: string;
  name: string;
  /** Its 13 px logo: the name of an `<ng-template dsCollaborationStreamIcon>`. */
  icon?: string;
}

/** A message one participant sends another. */
export interface StreamMessage {
  id: string;
  /** Who sends it: an agent's id or `you`. */
  from: string;
  /** Who it is for: an agent's id, `you` or `everyone`. */
  to: string;
  /** A clock time: "14:06". */
  time: string;
  text?: string;
  /** The sender is still writing it: a spinner and "Writing…" instead of the text. */
  writing?: boolean;
  /** It hands work over (tagged Handoff). */
  handoff?: boolean;
  /** A question for you (tagged Needs you): its answers, as buttons, then Reply. `quote` is what Reply quotes. */
  question?: { answers: string[]; quote?: string };
  /** Files it carries: chips that open a preview (`(openFile)`). */
  files?: string[];
  /** What Details shows: model, tokens, cost, tools, how long it took… */
  details?: { label: string; value: string }[];
}

/** A line between the messages: "Orchestrator started Researcher and Writer". */
export interface StreamEvent {
  id: string;
  kind: 'event';
  text: string;
  /** Its 12 px icon: the name of an `<ng-template dsCollaborationStreamIcon>`. */
  icon?: string;
}

export type StreamItem = StreamMessage | StreamEvent;

export interface CollaborationStreamLabels {
  title: string;
  filters: string;
  everyone: string;
  you: string;
  live: string;
  messages: string;
  to: string;
  toYou: string;
  toEveryone: string;
  handoff: string;
  needsYou: string;
  writing: string;
  details: string;
  reply: string;
  answering: (name: string) => string;
  stopAnswering: string;
  writesTo: (name: string) => string;
}

const LABELS: CollaborationStreamLabels = {
  title: 'Agent conversation',
  filters: 'Show messages of',
  everyone: 'Everyone',
  you: 'You',
  live: 'Live',
  messages: 'Messages',
  to: 'to',
  toYou: 'to you',
  toEveryone: 'to everyone',
  handoff: 'Handoff',
  needsYou: 'Needs you',
  writing: 'Writing…',
  details: 'Details',
  reply: 'Reply',
  answering: (name) => `Answering ${name}:`,
  stopAnswering: 'Stop answering',
  writesTo: (name) => `to ${name}`,
};

/** What an answer or an opened file emits: the message's id and the answer or file. */
export interface StreamMessageEvent {
  message: string;
  value: string;
}

/** An icon or logo, in `currentColor`: `<ng-template dsCollaborationStreamIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsCollaborationStreamIcon]' })
export class DsCollaborationStreamIcon {
  /** The name agents and events give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsCollaborationStreamIcon' });
  readonly template = inject(TemplateRef);
}

/** Marks the composer at the bottom, usually `<div dsAIChatComposer dsCollaborationStreamComposer>`. */
@Directive({ selector: '[dsCollaborationStreamComposer]' })
export class DsCollaborationStreamComposer {}

const isEvent = (item: StreamItem): item is StreamEvent => 'kind' in item && item.kind === 'event';

/**
 * Figma pattern "Collaboration Stream" (`<section dsCollaborationStream>`): what agents actually say to each other. A
 * quiet chat where every message shows who it is from and who it is for; handoffs and questions for you are tagged, a
 * question offers its answers and Reply (which answers it in the composer), files are chips that open a preview, and
 * Details shows what a message cost. Filter by agent at the top. Icons and logos are named templates.
 *
 *     <section dsCollaborationStream [agents]="agents" [items]="items" live [(filter)]="filter" (answer)="answer($event)">
 *       <ng-template dsCollaborationStreamIcon="claude"><svg …></svg></ng-template>
 *       <div dsAIChatComposer dsCollaborationStreamComposer>…</div>
 *     </section>
 */
@Component({
  selector: 'section[dsCollaborationStream]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsSpinner],
  host: {
    class: 'ds-collaboration-stream',
    '[attr.aria-label]': 't().title',
    '[attr.agents]': 'null',
    '[attr.items]': 'null',
    '[attr.live]': 'null',
    '[attr.filter]': 'null',
    '[attr.openDetails]': 'null',
    '[attr.answering]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #iconOf let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <div class="ds-collaboration-stream__filters">
      <div class="ds-collaboration-stream__filter-group" role="group" [attr.aria-label]="t().filters">
        @for (f of filters(); track f.id) {
          <button type="button" class="ds-toggle ds-toggle--size-sm" [attr.aria-pressed]="f.id === filter()" [attr.data-filter]="f.id" (click)="filter.set(f.id)">
            <span class="ds-toggle__label">{{ f.name }}</span>
          </button>
        }
      </div>
      @if (live()) {
        <span class="ds-collaboration-stream__live">
          <span class="ds-collaboration-stream__dot" aria-hidden="true"></span>{{ t().live }}
        </span>
      }
    </div>
    <ol class="ds-collaboration-stream__stream" [attr.aria-label]="t().messages">
      @for (row of rows(); track row.item.id) {
        @if (row.event; as event) {
          <li class="ds-collaboration-stream__event" [attr.data-item]="event.id">
            @if (event.icon !== undefined) {
              <span class="ds-collaboration-stream__event-icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: event.icon }" /></span>
            }
            <span>{{ event.text }}</span>
          </li>
        } @else if (row.message; as item) {
          <li [class]="'ds-collaboration-stream__message' + (item.question ? ' ds-collaboration-stream__message--question' : '')" [attr.data-item]="item.id">
            <span class="ds-collaboration-stream__tile" aria-hidden="true">
              @if (item.from === 'you') {
                ${riUserLine}
              } @else {
                <ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: iconName(item.from) }" />
              }
            </span>
            <div class="ds-collaboration-stream__content">
              <div class="ds-collaboration-stream__head">
                <span class="ds-collaboration-stream__from">{{ nameOf(item.from) }}</span>
                @if (item.to === 'you' || item.to === 'everyone') {
                  <span class="ds-collaboration-stream__to">{{ item.to === 'you' ? t().toYou : t().toEveryone }}</span>
                } @else {
                  <span class="ds-collaboration-stream__to"
                    >{{ t().to }}<span class="ds-collaboration-stream__sr"> {{ nameOf(item.to) }}</span
                    ><span class="ds-collaboration-stream__to-icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: iconName(item.to) }" /></span
                  ></span>
                }
                @if (item.handoff) {
                  <span dsBadge variant="tint" color="violet">{{ t().handoff }}</span>
                }
                @if (item.question) {
                  <span dsBadge variant="tint" color="amber">{{ t().needsYou }}</span>
                }
                <time class="ds-collaboration-stream__time">{{ item.time }}</time>
              </div>
              @if (item.writing) {
                <p class="ds-collaboration-stream__writing"><span dsSpinner size="sm" decorative></span>{{ t().writing }}</p>
              } @else {
                <p class="ds-collaboration-stream__text">{{ item.text }}</p>
              }
              @if (item.files && item.files.length > 0) {
                <ul class="ds-collaboration-stream__files">
                  @for (file of item.files; track file) {
                    <li>
                      <button type="button" class="ds-collaboration-stream__file" (click)="openFile.emit({ message: item.id, value: file })">${riFileTextLineHidden}{{ file }}</button>
                    </li>
                  }
                </ul>
              }
              @if (item.question; as question) {
                <div class="ds-collaboration-stream__actions">
                  @for (answer of question.answers; track answer) {
                    <button dsButton variant="outline" size="sm" (click)="answered.emit({ message: item.id, value: answer })">{{ answer }}</button>
                  }
                  <button dsButton variant="ghost" size="sm" (click)="reply(item.id)">{{ t().reply }}</button>
                </div>
              }
              @if (item.details && item.details.length > 0) {
                <div [class]="'ds-collaboration-stream__details' + (row.open ? ' ds-collaboration-stream__details--open' : '')">
                  <button
                    type="button"
                    class="ds-collaboration-stream__details-toggle"
                    [attr.aria-expanded]="row.open"
                    [attr.aria-controls]="row.open ? id + '-details-' + item.id : null"
                    (click)="toggleDetails(item.id)"
                  >
                    {{ t().details }}${riArrowDownSLineHidden}
                  </button>
                  @if (row.open) {
                    <dl class="ds-collaboration-stream__rows" [id]="id + '-details-' + item.id">
                      @for (detail of item.details; track detail.label) {
                        <div class="ds-collaboration-stream__row">
                          <dt>{{ detail.label }}</dt>
                          <dd>{{ detail.value }}</dd>
                        </div>
                      }
                    </dl>
                  }
                </div>
              }
            </div>
          </li>
        }
      }
    </ol>
    @if (composer()) {
      <div class="ds-collaboration-stream__composer">
        @if (asked(); as question) {
          <div class="ds-collaboration-stream__answering">
            ${riArrowGoBackLineHidden}
            <span>{{ t().answering(nameOf(question.from)) }}</span>
            <q class="ds-collaboration-stream__quote">{{ question.question?.quote ?? question.text }}</q>
            <button type="button" class="ds-collaboration-stream__stop" [attr.aria-label]="t().stopAnswering" (click)="answering.set(null)">${riCloseLineHidden}</button>
          </div>
        }
        <ng-content select="[dsCollaborationStreamComposer]" />
        <p class="ds-collaboration-stream__target">${riAtLineHidden}{{ target() === 'everyone' ? t().toEveryone : t().writesTo(nameOf(target())) }}</p>
      </div>
    }
  `,
})
export class DsCollaborationStream {
  /** The agents taking part, in the order of the filters. */
  readonly agents = input<StreamAgent[]>([]);
  /** Messages and events, oldest first. */
  readonly items = input<StreamItem[]>([]);
  /** "Live": the conversation is still going. */
  readonly live = input(false, { transform: (v: boolean | string) => v !== false && v !== 'false' });
  /** Whose messages show: `everyone`, `you` or an agent's id. Two-way: `[(filter)]`. */
  readonly filter = model('everyone');
  /** The messages whose details are open. Two-way: `[(openDetails)]`. */
  readonly openDetails = model<string[]>([]);
  /** The question you answer in the composer (a message id), or null. Two-way: `[(answering)]`. */
  readonly answering = model<string | null>(null);
  readonly labels = input<Partial<CollaborationStreamLabels>>({});

  /** One of a question's answers was chosen: `{ message, value }`. */
  readonly answered = output<StreamMessageEvent>({ alias: 'answer' });
  /** A file chip was opened: `{ message, value }`. */
  readonly openFile = output<StreamMessageEvent>();

  protected readonly id = uniqueId('ds-collaboration-stream');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly iconTemplates = contentChildren(DsCollaborationStreamIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly composer = contentChild(DsCollaborationStreamComposer);

  protected readonly t = computed<CollaborationStreamLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly filters = computed(() => [{ id: 'everyone', name: this.t().everyone }, { id: 'you', name: this.t().you }, ...this.agents()]);
  protected readonly rows = computed(() => {
    const filter = this.filter(), open = this.openDetails();
    return this.items()
      .filter((item) => streamShows(isEvent(item) ? null : item, filter))
      .map((item) => (isEvent(item) ? { item, event: item, message: null, open: false } : { item, event: null, message: item, open: open.includes(item.id) }));
  });
  protected readonly asked = computed(() => this.items().find((item): item is StreamMessage => !isEvent(item) && item.id === this.answering()));
  protected readonly target = computed(() => streamTarget(this.filter(), this.asked()?.from));

  protected nameOf(who: string) {
    return who === 'you' ? this.t().you : (this.agents().find((a) => a.id === who)?.name ?? who);
  }

  protected iconName(who: string) {
    return this.agents().find((a) => a.id === who)?.icon;
  }

  protected toggleDetails(message: string) {
    const open = this.openDetails();
    this.openDetails.set(open.includes(message) ? open.filter((x) => x !== message) : [...open, message]);
  }

  protected reply(message: string) {
    this.answering.set(message);
    requestAnimationFrame(() => this.host.querySelector<HTMLElement>('.ds-collaboration-stream__composer textarea')?.focus());
  }
}
