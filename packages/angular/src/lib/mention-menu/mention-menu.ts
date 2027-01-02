import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, Injector, TemplateRef, afterNextRender, afterRenderEffect, computed, contentChildren, inject, input, model, output, signal } from '@angular/core';
import {
  insertMentionItem,
  MENTION_TONES,
  mentionChips,
  mentionGroups,
  mentionMove,
  mentionTrigger,
  removeMentionBefore,
  revealInList,
  type MentionKind,
} from '@helloantek/ds-core';
import { DsAIChatComposer, DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { DsAvatar } from '../avatar/avatar';
import { uniqueId } from '../internal/ids';
import { riFileTextLine, riRobot2Line, riSlashCommands2 } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-mention-menu*); this component renders ds-react's MentionMenu markup
// and behaviour: the list for an @ or / in the composer, the pick in the text, and its removal. What a mention does
// once sent is yours.

export type { MentionKind };

export interface MentionItem {
  id: string;
  /** People and agents read as "@Name" in the text, files as their name, commands as "/name". */
  kind: MentionKind;
  /** "Maya Chen", "Q1-research.pdf"; a command without its slash, "summarize". */
  name: string;
  /** The muted text after the name: "Design · online". */
  hint?: string;
  /** A person's initials: "MC". */
  initials?: string;
  /** An agent's, file's or command's own icon: the name of a `<ng-template dsMentionMenuIcon="…">`. */
  icon?: string;
}

export interface MentionMenuLabels {
  placeholder: string;
  mentions: string;
  commands: string;
  groups: Record<MentionKind, string>;
  noMatch: (query: string) => string;
  noMatchHint: string;
  noCommand: (query: string) => string;
  noCommandHint: string;
}

/** What `(submit)` emits: the message and the items it mentions. */
export interface MentionSubmit {
  value: string;
  mentions: MentionItem[];
}

const LABELS: MentionMenuLabels = {
  placeholder: 'Message, @ to mention, / for commands',
  mentions: 'Mention',
  commands: 'Commands',
  groups: { person: 'People', agent: 'Agents', file: 'Files', command: 'Commands' },
  noMatch: (q) => `No one matches “${q}”`,
  noMatchHint: 'Try a name, an agent or a file.',
  noCommand: (q) => `No command matches “${q}”`,
  noCommandHint: 'Type / alone to see them all.',
};

/** An item's own icon, 14 px in `currentColor`: `<ng-template dsMentionMenuIcon="pdf"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsMentionMenuIcon]' })
export class DsMentionMenuIcon {
  /** The name items give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsMentionMenuIcon' });
  readonly template = inject(TemplateRef);
}

/** The assistant's logo above the answer, 16 px: `<svg dsMentionMenuAssistantIcon …></svg>`. */
@Directive({ selector: '[dsMentionMenuAssistantIcon]' })
export class DsMentionMenuAssistantIcon {}

/**
 * Figma pattern "Mention Menu" on a native `<section>`: a composer where @ lists people, agents and files and / lists
 * commands. Arrow keys move, Enter or Tab puts the pick into the text as a chip, Backspace after a chip removes it
 * whole, Escape closes the list. The text stays plain text: a chip is a name the list knows. The leading button and
 * the model picker are content, as in the AI Chat Composer.
 *
 *     <section dsMentionMenu [items]="items" message="…" assistant="Claude" (submit)="send($event.value, $event.mentions)">
 *       <svg dsMentionMenuAssistantIcon …></svg><button dsButton dsComposerLeading …></button>
 *     </section>
 */
@Component({
  selector: 'section[dsMentionMenu]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAIChatComposer, DsComposerLeading, DsComposerModel, DsAvatar, NgTemplateOutlet],
  host: {
    class: 'ds-mention-menu',
    '[attr.items]': 'null',
    '[attr.value]': 'null',
    '[attr.message]': 'null',
    '[attr.assistant]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (message() !== undefined) {
      <div class="ds-mention-menu__conversation">
        @if (assistant() !== undefined) {
          <div class="ds-mention-menu__assistant">
            @if (assistantIcon().length) {
              <span class="ds-mention-menu__assistant-icon" aria-hidden="true"><ng-content select="[dsMentionMenuAssistantIcon]" /></span>
            }
            {{ assistant() }}
          </div>
        }
        <div class="ds-mention-menu__message">{{ message() }}</div>
      </div>
    }
    <div class="ds-mention-menu__composer" (keyup)="readCaret()" (click)="readCaret()" (focusin)="focused($event, true)" (focusout)="focused($event, false)">
      @if (shown(); as shown) {
        <div class="ds-mention-menu__popup" (mousedown)="$event.preventDefault()">
          @if (options().length) {
            <div [id]="id + '-list'" role="listbox" [attr.aria-label]="shown.sign === '/' ? t().commands : t().mentions" class="ds-mention-menu__list">
              @for (group of groups(); track group.kind) {
                <div role="group" [attr.aria-labelledby]="id + '-' + group.kind" class="ds-mention-menu__group">
                  <div [id]="id + '-' + group.kind" role="presentation" class="ds-mention-menu__heading">{{ t().groups[group.kind] }}</div>
                  @for (item of group.items; track item.id) {
                    <div
                      [id]="id + '-option-' + item.index"
                      role="option"
                      [attr.aria-selected]="item.index === activeIndex()"
                      [class]="item.index === activeIndex() ? 'ds-mention-menu__option ds-mention-menu__option--active' : 'ds-mention-menu__option'"
                      (mousemove)="active.set(item.index)"
                      (click)="pick(item.index)"
                    >
                      @if (item.kind === 'person') {
                        <span dsAvatar size="xs" [initials]="item.initials" aria-hidden="true"></span>
                      } @else {
                        <span [class]="'ds-mention-menu__tile ds-mention-menu__tile--' + item.kind" aria-hidden="true">
                          @if (item.icon !== undefined && icons().get(item.icon); as icon) {
                            <ng-container [ngTemplateOutlet]="icon" />
                          } @else if (item.kind === 'agent') {
                            ${riRobot2Line}
                          } @else if (item.kind === 'file') {
                            ${riFileTextLine}
                          } @else {
                            ${riSlashCommands2}
                          }
                        </span>
                      }
                      <span class="ds-mention-menu__name">{{ item.kind === 'command' ? '/' + item.name : item.name }}</span>
                      @if (item.hint !== undefined) {
                        <span class="ds-mention-menu__hint">{{ item.hint }}</span>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          } @else {
            <div class="ds-mention-menu__empty" role="status">
              <p class="ds-mention-menu__empty-title">{{ shown.sign === '/' ? t().noCommand(shown.query) : t().noMatch(shown.query) }}</p>
              <p class="ds-mention-menu__empty-text">{{ shown.sign === '/' ? t().noCommandHint : t().noMatchHint }}</p>
            </div>
          }
        </div>
      }
      <div dsAIChatComposer variant="docked" layout="column" [placeholder]="t().placeholder" [value]="value()" (valueChange)="typed($event)" (submit)="send($event)" (dictate)="dictate.emit()" [tokens]="tokens()" [suggestions]="suggestions()">
        <ng-content select="[dsComposerLeading]" ngProjectAs="[dsComposerLeading]" />
        <ng-content select="[dsComposerModel]" ngProjectAs="[dsComposerModel]" />
      </div>
    </div>
  `,
})
export class DsMentionMenu {
  /** Who and what can be mentioned: people, agents and files after @, commands after /. */
  readonly items = input.required<MentionItem[]>();
  /** The message. Two-way: `[(value)]`. */
  readonly value = model('');
  /** The last answer, above the composer, and who gave it. */
  readonly message = input<string>();
  readonly assistant = input<string>();
  readonly labels = input<Partial<MentionMenuLabels>>({});

  /** Enter or the send button, with the mentions the message holds. The field then empties. */
  readonly submit = output<MentionSubmit>();
  readonly dictate = output<void>();

  protected readonly id = uniqueId('ds-mention-menu');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly assistantIcon = contentChildren(DsMentionMenuAssistantIcon);
  private readonly iconTemplates = contentChildren(DsMentionMenuIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  private readonly readAt = signal<number | null>(null);
  private readonly caret = computed(() => this.readAt() ?? this.value().length);
  protected readonly active = signal(0);
  // The @ or / that Escape closed (its start), so the list stays shut until another one is typed.
  private readonly dismissed = signal<number | null>(null);

  private readonly chips = computed(() => mentionChips(this.value(), this.items()));
  protected readonly tokens = computed(() => this.chips().map((c) => ({ start: c.start, end: c.end, tone: MENTION_TONES[c.item.kind] })));
  private readonly trigger = computed(() => mentionTrigger(this.value(), this.caret(), this.chips()));
  protected readonly shown = computed(() => {
    const trigger = this.trigger();
    return trigger && trigger.start !== this.dismissed() ? trigger : null;
  });
  protected readonly groups = computed(() => {
    const shown = this.shown();
    let index = 0;
    return shown ? mentionGroups(this.items(), shown).map((g) => ({ kind: g.kind, items: g.items.map((item) => ({ ...item, index: index++ })) })) : [];
  });
  protected readonly options = computed(() => this.groups().flatMap((g) => g.items));
  protected readonly activeIndex = computed(() => Math.min(this.active(), this.options().length - 1));
  protected readonly suggestions = computed(() => {
    const open = this.options().length > 0;
    return { id: `${this.id}-list`, open, activeId: open ? `${this.id}-option-${this.activeIndex()}` : undefined };
  });

  constructor() {
    // Before the composer sees the key, as Enter would send.
    const onKeyDown = (event: KeyboardEvent) => this.onKeyDown(event);
    this.host.addEventListener('keydown', onKeyDown, true);
    inject(DestroyRef).onDestroy(() => this.host.removeEventListener('keydown', onKeyDown, true));
    afterRenderEffect(() => {
      this.activeIndex();
      this.options();
      revealInList(this.host.querySelector<HTMLElement>('.ds-mention-menu__option--active'));
    });
  }

  private field() {
    return this.host.querySelector<HTMLTextAreaElement>('.ds-ai-composer__input');
  }

  protected readCaret() {
    this.readAt.set(this.field()?.selectionStart ?? null);
  }

  protected focused(event: FocusEvent, on: boolean) {
    if (event.target === this.field()) this.dismissed.set(on ? null : (this.trigger()?.start ?? null));
  }

  protected typed(next: string) {
    const at = this.field()?.selectionStart ?? next.length;
    this.readAt.set(at);
    this.active.set(0);
    if (this.dismissed() !== null && mentionTrigger(next, at)?.start !== this.dismissed()) this.dismissed.set(null);
    this.value.set(next);
  }

  protected send(value: string) {
    const mentions = this.chips()
      .map((c) => c.item)
      .filter((item, i, all) => all.indexOf(item) === i);
    this.submit.emit({ value, mentions });
    this.dismissed.set(null);
    this.readAt.set(0);
    this.value.set('');
  }

  // The caret goes after a pick, or where a chip was, once the new text is in the field.
  private change(next: { text: string; caret: number }) {
    this.value.set(next.text);
    this.readAt.set(next.caret);
    this.active.set(0);
    afterNextRender(
      () => {
        this.field()?.focus();
        this.field()?.setSelectionRange(next.caret, next.caret);
        // A caret read between the key and this render saw the old text.
        this.readAt.set(next.caret);
      },
      { injector: this.injector },
    );
  }

  protected pick(index: number) {
    const shown = this.shown();
    const option = this.options()[index];
    if (shown && option) this.change(insertMentionItem(this.value(), shown, option, this.chips()));
  }

  private onKeyDown(event: KeyboardEvent) {
    const field = this.field();
    if (!field || event.target !== field || event.isComposing) return;
    const handled = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    if (event.key === 'Backspace' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const next = field.selectionStart === field.selectionEnd ? removeMentionBefore(this.value(), field.selectionStart, this.chips()) : null;
      if (next) {
        handled();
        this.change(next);
      }
      return;
    }
    const shown = this.shown();
    if (!shown) return;
    if (event.key === 'Escape') {
      handled();
      this.dismissed.set(shown.start);
      return;
    }
    const count = this.options().length;
    if (!count) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      handled();
      this.active.set(mentionMove(count, this.activeIndex(), event.key) ?? 0);
    } else if ((event.key === 'Enter' || event.key === 'Tab') && !event.shiftKey) {
      handled();
      this.pick(this.activeIndex());
    }
  }
}
