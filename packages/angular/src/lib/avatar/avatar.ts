import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, InjectionToken, type Signal, booleanAttribute, computed, contentChild, contentChildren, effect, forwardRef, inject, input, numberAttribute, signal } from '@angular/core';
import { DsIcon, DsImage } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-avatar*); these components only render the markup, as ds-react's
// Avatar and AvatarGroup do.

/** Figma "size": xs 20, sm 24, default 32, lg 40, xl 48 px. */
export type AvatarSize = 'xs' | 'sm' | 'default' | 'lg' | 'xl';
/** Figma "shape". */
export type AvatarShape = 'round' | 'square';

/** The badge in the bottom-right corner (Figma "badge"), e.g. `<span dsAvatarBadge dsAvatarBottomBadge>`. */
@Directive({ selector: '[dsAvatarBottomBadge]' })
export class DsAvatarBottomBadge {}

/** The badge in the top-right corner, e.g. `<span dsStatusBadge dsAvatarTopBadge variant="checkmark">`. */
@Directive({ selector: '[dsAvatarTopBadge]' })
export class DsAvatarTopBadge {}

const DS_AVATAR_GROUP = new InjectionToken<{ size: Signal<AvatarSize>; shows(avatar: unknown): boolean }>('DS_AVATAR_GROUP');

/**
 * Figma "Avatar" on a native `<span>`. Its variant follows the content: `src` → image, `initials` → fallback, neither
 * → icon (a person, or an icon marked `dsIcon`); a picture that fails to load falls back.
 *
 *     <span dsAvatar src="/sam.jpg" name="Sam Rivera"></span>
 *     <span dsAvatar initials="SH" size="sm"></span>
 *
 * `name` is the accessible name; without it the avatar is decorative. Badges are content marked `dsAvatarBottomBadge`
 * (Figma "badge": a `<span dsAvatarBadge>`) or `dsAvatarTopBadge` (e.g. a `<span dsStatusBadge>`).
 */
@Component({
  selector: 'span[dsAvatar]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.role]': '!picture() && name() ? "img" : null',
    '[attr.aria-label]': '!picture() && name() ? name() : null',
    '[attr.src]': 'null',
    '[attr.initials]': 'null',
    '[attr.name]': 'null',
    '[attr.size]': 'null',
    '[attr.shape]': 'null',
    '[attr.ring]': 'null',
  },
  template: `
    <span class="ds-avatar__image">
      @if (picture()) {
        <img [src]="src()" [alt]="name() ?? ''" (error)="failed.set(src())" />
      } @else if (initials()) {
        <span class="ds-avatar__initials" aria-hidden="true">{{ initials() }}</span>
      } @else {
        <span class="ds-avatar__icon" aria-hidden="true">
          @if (icon()) {
            <ng-content select="[dsIcon]" />
          } @else {
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="5"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>
          }
        </span>
      }
    </span>
    @if (topBadge()) {
      <span class="ds-avatar__badge ds-avatar__badge--top"><ng-content select="[dsAvatarTopBadge]" /></span>
    }
    @if (bottomBadge()) {
      <span class="ds-avatar__badge ds-avatar__badge--bottom"><ng-content select="[dsAvatarBottomBadge]" /></span>
    }
  `,
})
export class DsAvatar {
  /** Figma variant=image: the picture's URL. */
  readonly src = input<string>();
  /** Figma variant=fallback ("Initials"), e.g. "SH". */
  readonly initials = input<string>();
  /** Who the avatar shows; the accessible name of the picture or initials. */
  readonly name = input<string>();
  readonly size = input<AvatarSize>('default');
  readonly shape = input<AvatarShape>('round');
  /** A 2 px ring in the page colour, as Avatar Group draws it. */
  readonly ring = input(false, { transform: booleanAttribute });

  private readonly group = inject(DS_AVATAR_GROUP, { optional: true });

  constructor() {
    // Past a group's `max`, the avatar leaves the page (as ds-react renders only the first `max`); a comment keeps its
    // place, so it comes back where it was when `max` grows.
    if (!this.group) return;
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const place = document.createComment('ds-avatar');
    effect(() => {
      const shown = this.group!.shows(this);
      if (shown && place.parentNode) place.replaceWith(host);
      else if (!shown && host.parentNode) host.replaceWith(place);
    });
    inject(DestroyRef).onDestroy(() => place.remove());
  }

  protected readonly icon = contentChild(DsIcon, { descendants: false });
  protected readonly topBadge = contentChild(DsAvatarTopBadge);
  protected readonly bottomBadge = contentChild(DsAvatarBottomBadge);
  protected readonly failed = signal<string | undefined>(undefined);
  protected readonly picture = computed(() => !!this.src() && this.failed() !== this.src());
  protected readonly classes = computed(() =>
    [
      'ds-avatar',
      `ds-avatar--${this.group ? this.group.size() : this.size()}`,
      `ds-avatar--${this.shape()}`,
      !this.picture() && this.initials() && 'ds-avatar--fallback',
      (this.group || this.ring()) && 'ds-avatar--ring',
    ]
      .filter(Boolean)
      .join(' '),
  );
}

/**
 * Figma "Avatar Group" on a native `<span>`: overlapping avatars, each with the group's size and the ring, and an
 * optional "+N" count for the avatars past `max`, or when `total` is more than the avatars given.
 *
 *     <span dsAvatarGroup size="sm" max="3" aria-label="Reviewers"><span dsAvatar …></span>…</span>
 */
@Component({
  selector: 'span[dsAvatarGroup]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: DS_AVATAR_GROUP, useExisting: forwardRef(() => DsAvatarGroup) }],
  host: {
    role: 'group',
    class: 'ds-avatar-group',
    '[attr.size]': 'null',
    '[attr.total]': 'null',
    '[attr.max]': 'null',
  },
  template: `
    <ng-content />
    @if (hidden() > 0) {
      <span [class]="'ds-avatar-group__count ds-avatar--' + size()" role="img" [attr.aria-label]="'and ' + hidden() + ' more'"><span aria-hidden="true">+{{ hidden() }}</span></span>
    }
  `,
})
export class DsAvatarGroup {
  /** Figma "Size". */
  readonly size = input<AvatarSize>('default');
  /** Shows at most this many avatars; the rest become the Figma "Count" ("+N"). */
  readonly max = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v)) });
  /** Total number of people when there are more than the avatars given; the count shows the difference. */
  readonly total = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v)) });

  private readonly avatars = contentChildren(DsAvatar);
  private readonly shown = computed(() => {
    const max = this.max();
    return max === undefined ? this.avatars().length : Math.min(max, this.avatars().length);
  });
  protected readonly hidden = computed(() => (this.total() ?? this.avatars().length) - this.shown());

  /** Whether `avatar` is one of the first `max`. */
  shows(avatar: unknown) {
    const index = this.avatars().indexOf(avatar as DsAvatar);
    return index === -1 || index < this.shown();
  }
}

/**
 * Figma "Avatar Badge": a primary dot, in an avatar's bottom corner (`dsAvatarBottomBadge`). Its size follows the
 * avatar: 8 px up to sm, 10 px in default, 12 px from lg. An icon marked `dsIcon` makes it Figma variant=icon.
 * `label` says what it means; without one the badge is decorative.
 */
@Component({
  selector: 'span[dsAvatarBadge]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "icon() ? 'ds-avatar-badge ds-avatar-badge--icon' : 'ds-avatar-badge'",
    '[attr.role]': "label() ? 'img' : null",
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': "label() ? null : 'true'",
    '[attr.label]': 'null',
  },
  template: `<ng-content select="[dsIcon]" />`,
})
export class DsAvatarBadge {
  readonly label = input<string>();
  protected readonly icon = contentChild(DsIcon);
}

/** Figma "Variant" of the Sort UI 1.3 Status Badge. */
export type StatusBadgeVariant = 'checkmark' | 'online' | 'offline' | 'notification' | 'icon' | 'logo';

const STATUS_LABELS: Record<StatusBadgeVariant, string> = { checkmark: 'Verified', online: 'Online', offline: 'Offline', notification: 'New notification', icon: '', logo: '' };

/**
 * The Sort UI 1.3 **Status Badge**: checkmark, online, offline, notification, an icon (marked `dsIcon`) or a logo (an
 * image marked `dsImage`, with `alt=""`), alone (24 px) or in an avatar's corner. `label` says what it means (a default
 * per variant; `""` makes it decorative).
 */
@Component({
  selector: 'span[dsStatusBadge]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "'ds-status-badge ds-status-badge--' + variant()",
    '[attr.role]': "name() ? 'img' : null",
    '[attr.aria-label]': 'name() || null',
    '[attr.aria-hidden]': "name() ? null : 'true'",
    '[attr.variant]': 'null',
    '[attr.label]': 'null',
  },
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      @if (variant() === 'checkmark') {
        <path class="ds-status-badge__ring" fill-rule="evenodd" d="M0.243 13.369L0.686 12L0.243 10.632C-0.511 8.302 0.538 5.769 2.719 4.654L4 4L4.654 2.719C5.769 0.538 8.302 -0.511 10.632 0.243L12 0.686L13.369 0.243C15.699 -0.511 18.232 0.538 19.346 2.719L20.001 4L21.282 4.654C23.463 5.769 24.512 8.302 23.758 10.632L23.314 12L23.757 13.369C24.512 15.699 23.463 18.232 21.282 19.346L20.001 20.001L19.346 21.282C18.232 23.462 15.699 24.512 13.369 23.758L12 23.314L10.632 23.757C8.302 24.512 5.769 23.463 4.654 21.282L4 20.001L2.719 19.346C0.538 18.232 -0.511 15.699 0.243 13.369Z" />
        <path class="ds-status-badge__mark" d="M10.016 2.146C8.62 1.694 7.103 2.323 6.435 3.629L5.633 5.199C5.538 5.386 5.386 5.538 5.199 5.633L3.629 6.435C2.323 7.103 1.694 8.62 2.146 10.016L2.689 11.694C2.754 11.893 2.754 12.108 2.689 12.307L2.146 13.985C1.694 15.381 2.323 16.898 3.629 17.565L5.199 18.367C5.386 18.463 5.538 18.615 5.633 18.801L6.435 20.372C7.103 21.678 8.62 22.306 10.016 21.855L11.694 21.312C11.893 21.247 12.108 21.247 12.307 21.312L13.985 21.855C15.381 22.306 16.898 21.678 17.565 20.372L18.367 18.801C18.463 18.615 18.615 18.463 18.801 18.367L20.372 17.565C21.678 16.898 22.307 15.381 21.855 13.985L21.312 12.307C21.247 12.108 21.247 11.893 21.312 11.694L21.855 10.016C22.307 8.62 21.678 7.103 20.372 6.435L18.801 5.633C18.615 5.538 18.463 5.386 18.367 5.199L17.565 3.629C16.898 2.323 15.381 1.694 13.985 2.146L12.307 2.689C12.108 2.754 11.893 2.754 11.694 2.689L10.016 2.146ZM6.782 11.759L8.19 10.35L11.007 13.167L16.64 7.534L18.048 8.942L11.007 15.983L6.782 11.759Z" />
      } @else if (content()) {
        <circle class="ds-status-badge__ring" cx="12" cy="12" r="12" />
      } @else {
        <circle class="ds-status-badge__ring" cx="12" cy="12" r="9" />
        <circle class="ds-status-badge__mark" cx="12" cy="12" r="7" />
      }
    </svg>
    @if (content()) {
      <span class="ds-status-badge__content">
        @if (variant() === 'icon') {
          <ng-content select="[dsIcon]" />
        } @else {
          <ng-content select="[dsImage]" />
        }
      </span>
    }
  `,
})
export class DsStatusBadge {
  readonly variant = input<StatusBadgeVariant>('checkmark');
  /** What the badge means, read by screen readers (defaults per variant; `""` makes it decorative). */
  readonly label = input<string>();
  private readonly icon = contentChild(DsIcon);
  private readonly image = contentChild(DsImage);
  protected readonly name = computed(() => this.label() ?? STATUS_LABELS[this.variant()]);
  protected readonly content = computed(() => (this.variant() === 'icon' ? !!this.icon() : this.variant() === 'logo' ? !!this.image() : false));
}
