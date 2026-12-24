import { ChangeDetectionStrategy, Component, booleanAttribute, computed, forwardRef, inject, input, model, output, viewChild } from '@angular/core';
import { setupProgress } from '@helloantek/ds-core';
import { DsAvatar } from '../avatar/avatar';
import { DS_MENU_ROOT, DsDropdownIcon, DsDropdownMenu, DsDropdownMenuItem, DsDropdownMenuTrigger, DsDropdownMenuUserProfile } from '../dropdown-menu/dropdown-menu';
import { DsProgress } from '../progress/progress';

// Styles live in @helloantek/ds-css (classes ds-profile-menu*); this component renders ds-react's ProfileMenu markup
// around the Dropdown Menu.

/** How far the person got setting up their profile. */
export interface ProfileSetup {
  /** Steps done out of `total`; at the last one the bar is full and says so. */
  step: number;
  total: number;
  /** What to do next: "Next: add a profile photo". */
  next?: string;
}

export interface ProfileMenuLabels {
  account: string;
  logOut: string;
  logOutShortcut: string;
  setup: string;
  position: (step: number, total: number) => string;
  done: string;
  complete: string;
}

const LABELS: ProfileMenuLabels = {
  account: 'Account',
  logOut: 'Log out',
  logOutShortcut: '⇧⌘Q',
  setup: 'Profile setup',
  position: (step, total) => `${step} of ${total}`,
  done: 'Done',
  complete: 'Your profile is complete.',
};

// riLogoutBoxRLine, marked as the item's icon (a template needs a literal).
const LOG_OUT_ICON = '<svg dsDropdownIcon viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="remixicon "><path d="M5 22C4.44772 22 4 21.5523 4 21V3C4 2.44772 4.44772 2 5 2H19C19.5523 2 20 2.44772 20 3V6H18V4H6V20H18V18H20V21C20 21.5523 19.5523 22 19 22H5ZM18 16V13H11V11H18V8L23 12L18 16Z"></path></svg>';

/**
 * Figma pattern "Profile Menu": the signed-in person's menu in the top bar, on Dropdown Menu. The trigger shows their
 * Avatar and name; the menu has the account (`(account)`), the app's own items (the content: `dsDropdownMenuItem`s,
 * a Badge with class `ds-profile-menu__badge` marks a new one), Log out (`loggable`, `(logOut)`) and, until it is
 * done or dismissed, how far the profile setup got (`[setup]`).
 *
 *     <ds-profile-menu name="Tomek Ortiz" email="tomek@studio.dev" initials="ON" [setup]="setup" (logOut)="logOut()">
 *       <div dsDropdownMenuItem shortcut="⇧⌘P"><svg dsDropdownIcon …></svg>Profile</div>
 *     </ds-profile-menu>
 */
@Component({
  selector: 'ds-profile-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAvatar, DsDropdownIcon, DsDropdownMenu, DsDropdownMenuItem, DsDropdownMenuTrigger, DsDropdownMenuUserProfile, DsProgress],
  // The items are declared outside the inner Dropdown Menu, so this component hands them its menu.
  providers: [
    {
      provide: DS_MENU_ROOT,
      useFactory: () => {
        const self = inject(forwardRef(() => DsProfileMenu));
        return { close: (focusTrigger: boolean) => self.menu()?.close(focusTrigger) };
      },
    },
  ],
  host: { style: 'display: contents' },
  template: `
    <div dsDropdownMenu menuClass="ds-profile-menu" [(open)]="open">
      <button type="button" class="ds-profile-menu__trigger" dsDropdownMenuTrigger>
        <span dsAvatar size="xs" [src]="src()" [initials]="initials()" aria-hidden="true"></span>
        <span class="ds-profile-menu__name">{{ name() }}</span>
        <svg class="ds-profile-menu__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.736" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>
      </button>
      <div class="ds-profile-menu__group" role="group" [attr.aria-label]="t().account">
        <div dsDropdownMenuUserProfile size="lg" [name]="name()" [handle]="email()" [src]="src()" [initials]="initials()" (click)="account.emit()"></div>
      </div>
      <div class="ds-profile-menu__separator" role="separator"></div>
      <div class="ds-profile-menu__group" role="group"><ng-content /></div>
      @if (loggable()) {
        <div class="ds-profile-menu__separator" role="separator"></div>
        <div class="ds-profile-menu__group" role="group">
          <div dsDropdownMenuItem [shortcut]="t().logOutShortcut" (click)="logOut.emit()">${LOG_OUT_ICON}{{ t().logOut }}</div>
        </div>
      }
      @if (progress(); as p) {
        <div class="ds-profile-menu__separator" role="separator"></div>
        <div class="ds-profile-menu__setup" role="group" [attr.aria-label]="t().setup">
          <div dsProgress [value]="p.step" [max]="p.total" [label]="t().setup" [valueLabel]="p.done ? t().done : t().position(p.step, p.total)" [description]="p.done ? t().complete : setup()?.next"></div>
        </div>
      }
    </div>
  `,
})
export class DsProfileMenu {
  readonly name = input.required<string>();
  /** Under the name in the menu. */
  readonly email = input<string>();
  /** In the Avatar when there is no picture: "ON". */
  readonly initials = input<string>();
  readonly src = input<string>();
  /** Shows Log out at the bottom of the items; it emits `(logOut)`. */
  readonly loggable = input(true, { transform: booleanAttribute });
  /** How far the profile setup got; leave it out once the person has dismissed it. */
  readonly setup = input<ProfileSetup>();
  /** Open state, two-way with `[(open)]`; set it to start open. */
  readonly open = model(false);
  readonly labels = input<Partial<ProfileMenuLabels>>({});

  /** The account row at the top was picked. */
  readonly account = output<void>();
  readonly logOut = output<void>();

  /** @internal The inner Dropdown Menu, which the projected items close. */
  readonly menu = viewChild(DsDropdownMenu);
  protected readonly t = computed<ProfileMenuLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly progress = computed(() => {
    const s = this.setup();
    return s && setupProgress(s.step, s.total);
  });
}
