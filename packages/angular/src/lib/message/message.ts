import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, booleanAttribute, computed, contentChild, contentChildren, forwardRef, inject, input } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-message*); these components render ds-react's Message markup.

/** Figma "Align": start (theirs) or end (yours). */
export type MessageAlign = 'start' | 'end';

/** Figma "Avatar": the sender's `Avatar`, beside the last bubble. */
@Directive({ selector: '[dsMessageAvatar]' })
export class DsMessageAvatar {}

/** A badge after the sender (the demos' team, e.g. "Payments"). */
@Directive({ selector: '[dsMessageBadge]' })
export class DsMessageBadge {}

/** A custom header instead of `sender` and the badge. */
@Directive({ selector: '[dsMessageHeader]' })
export class DsMessageHeader {}

/** Figma "footer" richer than text: receipts, actions or a send error. */
@Directive({ selector: '[dsMessageFooter]' })
export class DsMessageFooter {}

/** The avatar of a MessageGroup's sender: `<ng-template dsMessageGroupAvatar><span dsAvatar …></span></ng-template>`. */
@Directive({ selector: 'ng-template[dsMessageGroupAvatar]' })
export class DsMessageGroupAvatar {
  readonly template = inject(TemplateRef);
}

/**
 * A run of messages from one sender, 8 px apart, with the avatar on the last one (the demos' "Message Group"),
 * `<div dsMessageGroup>`; the avatar is an `ng-template[dsMessageGroupAvatar]`, shown beside the last message.
 */
@Directive({
  selector: 'div[dsMessageGroup]',
  host: { class: 'ds-message-group', '[attr.align]': 'null' },
})
export class DsMessageGroup {
  /** `start` (default) or `end`, for every message in the group. */
  readonly align = input<MessageAlign>('start');
  readonly avatar = contentChild(DsMessageGroupAvatar);
  readonly messages = contentChildren(forwardRef(() => DsMessage));
}

/**
 * Figma "Message": one sender's bubbles with their avatar, header and footer, `<div dsMessage>`:
 *
 *     <div dsMessage sender="Olivia Miller" footer="9:11 AM">
 *       <span dsAvatar dsMessageAvatar initials="O" name="Olivia Miller"></span>
 *       <span dsBadge dsMessageBadge shape="pill">Billing squad</span>
 *       <div dsBubble>Capacity…</div>
 *     </div>
 *
 * The content is Figma's "bubbles": `Bubble`s, an attachment, a carousel…
 */
@Component({
  selector: 'div[dsMessage]',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-message',
    '[class.ds-message--end]': "resolvedAlign() === 'end'",
    '[class.ds-message--no-avatar]': '!avatarColumn()',
    '[attr.align]': 'null',
    '[attr.sender]': 'null',
    '[attr.footer]': 'null',
    '[attr.avatarSpace]': 'null',
  },
  template: `
    @if (sender() !== undefined || badge() || header()) {
      <div class="ds-message__header">
        @if (header()) {
          <ng-content select="[dsMessageHeader]" />
        } @else {
          @if (sender() !== undefined) {
            <span class="ds-message__sender">{{ sender() }}</span>
          }
          <ng-content select="[dsMessageBadge]" />
        }
      </div>
    }
    <div class="ds-message__avatar">
      @if (showAvatar()) {
        @if (ownAvatar()) {
          <ng-content select="[dsMessageAvatar]" />
        } @else if (group?.avatar(); as groupAvatar) {
          <ng-container [ngTemplateOutlet]="groupAvatar.template" />
        }
      }
    </div>
    <div class="ds-message__bubbles"><ng-content /></div>
    @if (footer() !== undefined || footerSlot().length) {
      <div class="ds-message__footer">{{ footer() }}<ng-content select="[dsMessageFooter]" /></div>
    }
  `,
})
export class DsMessage {
  /** Figma Align (default `start`, or the group's). */
  readonly align = input<MessageAlign>();
  /** Figma "header": the sender's name (12/16 Medium). */
  readonly sender = input<string>();
  /** Figma "footer" (Footer=True): the time; project `[dsMessageFooter]` for richer content. */
  readonly footer = input<string>();
  /** Keep the avatar column empty (an earlier message of a group). */
  readonly avatarSpace = input(false, { transform: booleanAttribute });

  protected readonly group = inject(DsMessageGroup, { optional: true });
  protected readonly ownAvatar = contentChild(DsMessageAvatar);
  protected readonly badge = contentChild(DsMessageBadge);
  protected readonly header = contentChild(DsMessageHeader);
  protected readonly footerSlot = contentChildren(DsMessageFooter);

  protected readonly resolvedAlign = computed(() => this.align() ?? this.group?.align() ?? 'start');
  private readonly last = computed(() => !this.group || this.group.messages().at(-1) === this);
  protected readonly showAvatar = computed(() => this.last() && (!!this.ownAvatar() || !!this.group?.avatar()));
  protected readonly avatarColumn = computed(() => this.showAvatar() || this.avatarSpace() || !!this.group?.avatar());
}

/** The demos' typing line, `<p dsMessageTyping>`: a 12/16 Medium muted status with a light sweeping across it. */
@Directive({ selector: 'p[dsMessageTyping]', host: { role: 'status', class: 'ds-message-typing' } })
export class DsMessageTyping {}
