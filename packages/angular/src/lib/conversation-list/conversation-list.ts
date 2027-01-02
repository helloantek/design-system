import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, Injector, TemplateRef, afterNextRender, computed, contentChildren, effect, inject, input, model, numberAttribute, output, signal } from '@angular/core';
import { conversationGroups, conversationMatches, titlePieces, undoSecondsLeft } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { DsSpinner } from '../spinner/spinner';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { uniqueId } from '../internal/ids';
import { riArrowGoBackLineLead, riChatNewLineIcon, riDeleteBinLineIcon, riPencilLineIcon, riPushpinLineIcon, riSearchLineLead, riUnpinLineIcon } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-conversation-list*); this component renders ds-react's
// ConversationList markup and behaviour. The chats are yours: it asks to open, pin, rename and delete them, and
// deletes only after the Undo window has passed.

export interface ConversationListChat {
  id: string;
  /** A string, as it can be renamed and searched. */
  title: string;
  /** The model that answered, shown at the row's end: "Opus 5.5". */
  model?: string;
  /** The model's logo: the name of a `<ng-template dsConversationListIcon="…">`. */
  icon?: string;
  /** Pinned chats come first, under Pinned. */
  pinned?: boolean;
  /** The day it belongs to: "Today", "Yesterday", "Previous 7 days". */
  group?: string;
  /** A new chat that is naming itself: a spinner and "Naming this chat…". */
  naming?: boolean;
}

export interface ConversationListLabels {
  title: string;
  newChat: string;
  search: string;
  pinned: string;
  other: string;
  naming: string;
  pin: string;
  unpin: string;
  rename: string;
  renameField: (title: string) => string;
  delete: string;
  deleted: string;
  seconds: (left: number) => string;
  undo: string;
  results: (count: number) => string;
  noMatch: (query: string) => string;
  noMatchHint: string;
  clear: string;
}

const LABELS: ConversationListLabels = {
  title: 'Chats',
  newChat: 'New chat',
  search: 'Search chats',
  pinned: 'Pinned',
  other: 'Earlier',
  naming: 'Naming this chat…',
  pin: 'Pin',
  unpin: 'Unpin',
  rename: 'Rename',
  renameField: (title) => `Rename ${title}`,
  delete: 'Delete',
  deleted: 'Chat deleted',
  seconds: (left) => `${left} s`,
  undo: 'Undo',
  results: (n) => (n === 1 ? '1 chat' : `${n} chats`),
  noMatch: (q) => `No chats match “${q}”`,
  noMatchHint: 'Try another word, or start a new chat.',
  clear: 'Clear search',
};

/** A model's logo, 16 px in `currentColor`: `<ng-template dsConversationListIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsConversationListIcon]' })
export class DsConversationListIcon {
  /** The name chats give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsConversationListIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Conversation List" on a native `<nav>`: the chat history beside a conversation. A search, pinned
 * chats, then chats by day; each row shows its title and the model that answered, and on hover offers Pin, Rename and
 * Delete in the model's place. Rename turns the row into a field (Enter saves, Esc cancels); Delete offers Undo for 5
 * seconds before it emits `delete`; a new chat shows a spinner until it is named. The search filters as you type.
 *
 *     <nav dsConversationList [chats]="chats" [activeId]="open" (select)="open = $event" (newChat)="…" (pinChange)="…"
 *          (rename)="…" (delete)="…"><ng-template dsConversationListIcon="claude"><svg …></svg></ng-template></nav>
 */
@Component({
  selector: 'nav[dsConversationList]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsInput, DsSpinner, DsIcon, DsLeadingIcon, NgTemplateOutlet],
  host: {
    class: 'ds-conversation-list',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.chats]': 'null',
    '[attr.activeId]': 'null',
    '[attr.query]': 'null',
    '[attr.renaming]': 'null',
    '[attr.deleting]': 'null',
    '[attr.undoSeconds]': 'null',
    '[attr.remaining]': 'null',
    '[attr.hover]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-conversation-list__header">
      <h2 [id]="id + '-title'" class="ds-conversation-list__title-text">{{ t().title }}</h2>
      <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().newChat" (click)="newChat.emit()">${riChatNewLineIcon}</button>
    </div>
    <div class="ds-conversation-list__search">
      <ds-input type="search" [placeholder]="t().search" [aria-label]="t().search" [value]="query()" (valueChange)="query.set($event)">${riSearchLineLead}</ds-input>
    </div>
    <div class="ds-conversation-list__list">
      @for (group of groups(); track group.label; let g = $index) {
        <div class="ds-conversation-list__group">
          <h3 [id]="id + '-g' + g" class="ds-conversation-list__heading">{{ group.label }}</h3>
          <ul class="ds-conversation-list__chats" [attr.aria-labelledby]="id + '-g' + g">
            @for (chat of group.chats; track chat.id) {
              <li [attr.data-chat]="chat.id" class="ds-conversation-list__item">
                @if (deleting() === chat.id) {
                  <div class="ds-conversation-list__row ds-conversation-list__row--deleted">
                    <span class="ds-conversation-list__deleted" role="status">{{ t().deleted }}</span>
                    <span class="ds-conversation-list__left">{{ t().seconds(left()) }}</span>
                    <button dsButton variant="outline" size="xs" class="ds-conversation-list__undo" (click)="undo(chat.id)">${riArrowGoBackLineLead}{{ t().undo }}</button>
                  </div>
                } @else if (renaming() === chat.id) {
                  <ds-input [aria-label]="t().renameField(chat.title)" [value]="chat.title" (keydown)="renameKey($event, chat)" (focusout)="renaming() === chat.id && finishRename(chat, $any($event.target).value)" />
                } @else if (chat.naming) {
                  <div class="ds-conversation-list__row ds-conversation-list__row--naming" aria-busy="true">
                    <span dsSpinner decorative></span>
                    <span class="ds-conversation-list__naming">{{ t().naming }}</span>
                  </div>
                } @else {
                  <div [class]="rowClass(chat.id)">
                    <button type="button" class="ds-conversation-list__open" [attr.aria-current]="chat.id === activeId() ? 'page' : null" (click)="select.emit(chat.id)">
                      @if (chat.icon !== undefined) {
                        <span class="ds-conversation-list__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(chat.icon) ?? null" /></span>
                      }
                      <span class="ds-conversation-list__title">@for (piece of pieces(chat.title); track $index) {@if (piece.match) {<b class="ds-conversation-list__match">{{ piece.text }}</b>} @else {{{ piece.text }}}}</span>
                    </button>
                    @if (chat.model !== undefined) {
                      <span class="ds-conversation-list__model">{{ chat.model }}</span>
                    }
                    <span class="ds-conversation-list__actions">
                      @if (chat.pinned) {
                        <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().unpin" (click)="pin(chat)">${riUnpinLineIcon}</button>
                      } @else {
                        <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().pin" (click)="pin(chat)">${riPushpinLineIcon}</button>
                      }
                      <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().rename" (click)="startRename(chat.id)">${riPencilLineIcon}</button>
                      <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().delete" (click)="startDelete(chat.id)">${riDeleteBinLineIcon}</button>
                    </span>
                  </div>
                }
              </li>
            }
          </ul>
        </div>
      }
      @if (searching() && found().length === 0) {
        <div class="ds-conversation-list__empty">
          <p class="ds-conversation-list__empty-title">{{ t().noMatch(query().trim()) }}</p>
          <p class="ds-conversation-list__empty-text">{{ t().noMatchHint }}</p>
          <button dsButton variant="outline" size="xs" (click)="clear()">{{ t().clear }}</button>
        </div>
      }
    </div>
  `,
})
export class DsConversationList {
  readonly chats = input.required<ConversationListChat[]>();
  /** The open chat: raised (secondary), its title Medium. */
  readonly activeId = input<string | null>(null);
  /** The search. Two-way: `[(query)]`. */
  readonly query = model('');
  /** The chat whose row is a rename field. */
  readonly renaming = model<string | null>(null);
  /** The chat whose row offers Undo (Delete was pressed). Two-way: `[(deleting)]`. */
  readonly deleting = model<string | null>(null);
  /** How long Undo is offered, in seconds. */
  readonly undoSeconds = input(5, { transform: numberAttribute });
  /** Seconds left to undo, to show a fixed moment (no countdown then). */
  readonly remaining = input<number>();
  /** A row drawn as if hovered (Figma's Hover state). */
  readonly hover = input<string | null>(null);
  readonly labels = input<Partial<ConversationListLabels>>({});

  readonly select = output<string>();
  readonly newChat = output<void>();
  readonly pinChange = output<{ id: string; pinned: boolean }>();
  /** Enter in the rename field, with a changed, non-empty title. */
  readonly rename = output<{ id: string; title: string }>();
  /** The Undo window has passed: delete it for good. */
  readonly delete = output<string>();

  protected readonly id = uniqueId('ds-conversation-list');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly iconTemplates = contentChildren(DsConversationListIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  protected readonly searching = computed(() => this.query().trim() !== '');
  protected readonly found = computed(() => (this.searching() ? conversationMatches(this.chats(), this.query()) : this.chats()));
  protected readonly groups = computed(() => {
    const t = this.t();
    if (!this.searching()) return conversationGroups(this.chats(), t.pinned, t.other);
    const found = this.found();
    return found.length ? [{ label: t.results(found.length), chats: found }] : [];
  });

  private readonly deadline = signal(Date.now() + 5000);
  private readonly now = signal(Date.now());
  protected readonly left = computed(() => this.remaining() ?? undoSecondsLeft(this.deadline(), this.now()));

  constructor() {
    const destroy = inject(DestroyRef);
    let tick: ReturnType<typeof setInterval> | undefined;
    destroy.onDestroy(() => clearInterval(tick));
    // The Undo window counts down (not when `remaining` fixes a moment); at 0 the chat is deleted for good.
    effect(() => {
      clearInterval(tick);
      if (this.deleting() === null || this.remaining() !== undefined) return;
      tick = setInterval(() => this.now.set(Date.now()), 250);
    });
    effect(() => {
      const gone = this.deleting();
      if (gone === null || this.remaining() !== undefined || this.left() > 0) return;
      const focused = this.host.querySelector(`[data-chat="${CSS.escape(gone)}"]`)?.contains(document.activeElement);
      this.deleting.set(null);
      this.delete.emit(gone);
      if (focused) this.refocus('.ds-conversation-list__search input');
    });
  }

  protected pieces(title: string) {
    return titlePieces(title, this.searching() ? this.query() : '');
  }

  protected rowClass(chatId: string) {
    return ['ds-conversation-list__row', chatId === this.activeId() && 'ds-conversation-list__row--active', chatId === this.hover() && 'ds-conversation-list__row--hover'].filter(Boolean).join(' ');
  }

  private rowSelector(chatId: string) {
    return `[data-chat="${CSS.escape(chatId)}"] .ds-conversation-list__open`;
  }

  // Focus follows a row that changed shape: Undo after Delete, the row after Undo or a rename.
  private refocus(selector: string) {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }

  protected pin(chat: ConversationListChat) {
    this.pinChange.emit({ id: chat.id, pinned: !chat.pinned });
    this.refocus(this.rowSelector(chat.id));
  }

  protected startRename(chatId: string) {
    this.renaming.set(chatId);
    this.refocus(`[data-chat="${CSS.escape(chatId)}"] input`);
  }

  protected finishRename(chat: ConversationListChat, value: string | null) {
    this.renaming.set(null);
    const title = value?.trim();
    if (title && title !== chat.title) this.rename.emit({ id: chat.id, title });
    this.refocus(this.rowSelector(chat.id));
  }

  protected renameKey(event: KeyboardEvent, chat: ConversationListChat) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.finishRename(chat, (event.target as HTMLInputElement).value);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.finishRename(chat, null);
    }
  }

  protected startDelete(chatId: string) {
    const before = this.deleting();
    if (before !== null && before !== chatId) this.delete.emit(before);
    this.deadline.set(Date.now() + this.undoSeconds() * 1000);
    this.now.set(Date.now());
    this.deleting.set(chatId);
    this.refocus(`[data-chat="${CSS.escape(chatId)}"] .ds-conversation-list__undo`);
  }

  protected undo(chatId: string) {
    this.deleting.set(null);
    this.refocus(this.rowSelector(chatId));
  }

  protected clear() {
    this.query.set('');
    this.refocus('.ds-conversation-list__search input');
  }
}
