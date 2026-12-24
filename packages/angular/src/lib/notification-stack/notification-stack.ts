import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, input, model, output, signal } from '@angular/core';
import { noticePosition, noticesBehind } from '@helloantek/ds-core';
import { DsAvatar } from '../avatar/avatar';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCloseLineIcon } from '../internal/remix';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-notification-stack*); this component renders ds-react's
// NotificationStack markup and behaviour.

/** A button of a notice: the first is Outline, the rest Ghost. */
export interface NoticeAction {
  id: string;
  label: string;
}

/** One notice of the stack. */
export interface Notice {
  id: string;
  /** What kind of notice it is, in a Badge: "New" (blue) for news, "Notice" or "Invite" (neutral). */
  kind: string;
  /** Blue for news. */
  tone?: 'neutral' | 'blue';
  /** The person it comes from: their initials in an xs Avatar before the badge. */
  from?: { initials: string };
  title: string;
  text?: string;
  actions?: NoticeAction[];
}

export interface NotificationStackLabels {
  stack: string;
  /** The counter of the front notice: "1 of 3". */
  position: (index: number, total: number) => string;
  dismiss: string;
}

const LABELS: NotificationStackLabels = {
  stack: 'Notifications',
  position: (index, total) => `${index} of ${total}`,
  dismiss: 'Dismiss',
};

/**
 * Figma pattern "Notification Stack" on a native `<section>`: notices that pile up in a corner, the newest in front
 * with a counter ("1 of 3", from `total` and the notices left) and the others peeking out below. Pointed at or
 * focused, the stack fans out to show them all (`[(fanned)]`, set it to keep it so). Each notice emits `(dismiss)`
 * with its id and `(action)` with its id and the button's.
 *
 *     <section dsNotificationStack [notices]="notices" [total]="3" (dismiss)="remove($event)"
 *       (action)="run($event.notice, $event.action)"></section>
 */
@Component({
  selector: 'section[dsNotificationStack]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAvatar, DsBadge, DsButton, DsIcon],
  host: {
    '[class]': 'classes()',
    '[attr.aria-label]': 't().stack',
    '[attr.notices]': 'null',
    '[attr.total]': 'null',
    '[attr.fanned]': 'null',
    '[attr.labels]': 'null',
    '(pointerenter)': 'pointed.set(true)',
    '(pointerleave)': 'pointed.set(false)',
    '(document:pointerover)': 'pointerOver($event)',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'focusOut($event)',
  },
  template: `
    @for (notice of shown(); track notice.id; let index = $index) {
      <article class="ds-notification-stack__notice" [attr.aria-labelledby]="id + '-' + notice.id">
        <div class="ds-notification-stack__top">
          @if (notice.from) {
            <span dsAvatar size="xs" [initials]="notice.from.initials" aria-hidden="true"></span>
          }
          <span dsBadge variant="tint" [color]="notice.tone ?? 'neutral'">{{ notice.kind }}</span>
          @if (position(); as p) {
            <span class="ds-notification-stack__position">{{ t().position(p.index, p.total) }}</span>
          }
          <button type="button" dsButton variant="ghost" size="xs" class="ds-notification-stack__dismiss" [attr.aria-label]="t().dismiss" (click)="dismissed(notice.id, index)">${riCloseLineIcon}</button>
        </div>
        <p [id]="id + '-' + notice.id" class="ds-notification-stack__title">{{ notice.title }}</p>
        @if (notice.text) {
          <p class="ds-notification-stack__text">{{ notice.text }}</p>
        }
        @if (notice.actions?.length) {
          <div class="ds-notification-stack__actions">
            @for (a of notice.actions; track a.id; let first = $first) {
              <button type="button" dsButton [variant]="first ? 'outline' : 'ghost'" size="xs" (click)="action.emit({ notice: notice.id, action: a.id })">{{ a.label }}</button>
            }
          </div>
        }
      </article>
    }
    @for (b of behindCards(); track $index) {
      <div class="ds-notification-stack__behind" aria-hidden="true"></div>
    }
  `,
})
export class DsNotificationStack {
  /** The notices still waiting, the newest (shown in front) first. */
  readonly notices = input.required<Notice[]>();
  /** How many notices the batch had, dismissed ones included (default: as many as wait); drives "2 of 3". */
  readonly total = input<number>();
  /** Every notice one under another (or never, `false`); by default the stack fans out while pointed at or focused. */
  readonly fanned = model<boolean | undefined>(undefined);
  readonly labels = input<Partial<NotificationStackLabels>>({});

  /** A notice's × was pressed. */
  readonly dismiss = output<string>();
  /** One of a notice's buttons was pressed. */
  readonly action = output<{ notice: string; action: string }>();

  protected readonly t = computed<NotificationStackLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uniqueId('ds-notification-stack');
  // Pointed at or focused, the stack fans out (unless `fanned` is set).
  protected readonly pointed = signal(false);
  protected readonly focused = signal(false);
  private readonly isFanned = computed(() => (this.fanned() ?? (this.pointed() || this.focused())) && this.notices().length > 1);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly position = computed(() => (this.isFanned() ? null : noticePosition(this.total() ?? this.notices().length, this.notices().length)));
  protected readonly behind = computed(() => (this.isFanned() ? 0 : noticesBehind(this.notices().length)));
  protected readonly behindCards = computed(() => Array.from({ length: this.behind() }));
  protected readonly shown = computed(() => (this.isFanned() ? this.notices() : this.notices().slice(0, 1)));
  protected readonly classes = computed(() =>
    ['ds-notification-stack', this.isFanned() && 'ds-notification-stack--fanned', this.behind() > 0 && `ds-notification-stack--behind-${this.behind()}`].filter(Boolean).join(' '),
  );

  // A notice removed under the pointer takes the stack's pointerleave with it: the next pointerover outside ends it.
  protected pointerOver(event: PointerEvent) {
    if (this.pointed() && !this.host.contains(event.target as Node)) this.pointed.set(false);
  }

  protected focusOut(event: FocusEvent) {
    if (!this.host.contains(event.relatedTarget as Node | null)) this.focused.set(false);
  }

  /** After a dismiss, focus goes to the next notice's × (or the one before), not back to the page. */
  protected dismissed(id: string, index: number) {
    this.dismiss.emit(id);
    afterNextRender(
      () => {
        const buttons = this.host.querySelectorAll<HTMLElement>('.ds-notification-stack__dismiss');
        buttons[Math.min(index, buttons.length - 1)]?.focus();
      },
      { injector: this.injector },
    );
  }
}
