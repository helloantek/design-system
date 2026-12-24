import { setupProgress } from '@helloantek/ds-core';
import { RiLogoutBoxRLine } from '@remixicon/react';
import type { ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { DropdownMenu, DropdownMenuItem, DropdownMenuUserProfile } from '../DropdownMenu';
import { Progress } from '../Progress';

// Styles live in @helloantek/ds-css (classes ds-profile-menu*); this component renders the markup around the Dropdown
// Menu. The menu's own items are yours (children); Log out and the setup progress are part of the pattern.

/** How far the person got setting up their profile. */
export interface ProfileSetup {
  /** Steps done out of `total`; at the last one the bar is full and says so. */
  step: number;
  total: number;
  /** What to do next: "Next: add a profile photo". */
  next?: ReactNode;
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

export interface ProfileMenuProps {
  name: string;
  /** Under the name in the menu. */
  email?: string;
  /** In the Avatar when there is no picture: "ON". */
  initials?: string;
  src?: string;
  /** The menu's own items (Dropdown Menu Items: Profile, Settings…), between the account and Log out. */
  children?: ReactNode;
  /** The account row at the top was picked. */
  onAccount?: () => void;
  /** Shows Log out at the bottom of the items. */
  onLogOut?: () => void;
  /** Shows how far the profile setup got, under the items; leave it out once the person has dismissed it. */
  setup?: ProfileSetup;
  /** Open state. Controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<ProfileMenuLabels>;
  className?: string;
}

/**
 * The person's own menu in the top bar: the trigger shows who is signed in; the menu has the account, the app's
 * items, Log out and, until it is done or dismissed, how far the profile setup got.
 */
export function ProfileMenu({ name, email, initials, src, children, onAccount, onLogOut, setup, open, defaultOpen, onOpenChange, labels, className }: ProfileMenuProps) {
  const t = { ...LABELS, ...labels };
  const progress = setup && setupProgress(setup.step, setup.total);
  return (
    <DropdownMenu
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      className={['ds-profile-menu', className].filter(Boolean).join(' ')}
      trigger={
        <button type="button" className="ds-profile-menu__trigger">
          <Avatar size="xs" src={src} initials={initials} aria-hidden />
          <span className="ds-profile-menu__name">{name}</span>
          <svg className="ds-profile-menu__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.736} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      }
    >
      <div className="ds-profile-menu__group" role="group" aria-label={t.account}>
        <DropdownMenuUserProfile size="lg" name={name} handle={email} src={src} initials={initials} onClick={onAccount} />
      </div>
      {children && (
        <>
          <div className="ds-profile-menu__separator" role="separator" />
          <div className="ds-profile-menu__group" role="group">
            {children}
          </div>
        </>
      )}
      {onLogOut && (
        <>
          <div className="ds-profile-menu__separator" role="separator" />
          <div className="ds-profile-menu__group" role="group">
            <DropdownMenuItem icon={<RiLogoutBoxRLine />} shortcut={t.logOutShortcut} onClick={onLogOut}>
              {t.logOut}
            </DropdownMenuItem>
          </div>
        </>
      )}
      {progress && (
        <>
          <div className="ds-profile-menu__separator" role="separator" />
          <div className="ds-profile-menu__setup" role="group" aria-label={t.setup}>
            <Progress
              value={progress.step}
              max={progress.total}
              label={t.setup}
              valueLabel={progress.done ? t.done : t.position(progress.step, progress.total)}
              description={progress.done ? t.complete : setup.next}
            />
          </div>
        </>
      )}
    </DropdownMenu>
  );
}
