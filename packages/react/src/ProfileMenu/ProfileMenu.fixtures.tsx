import { RiFileTextLine, RiLayoutColumnLine, RiSettings3Line, RiUserLine } from '@remixicon/react';
import { Badge } from '../Badge';
import { DropdownMenuItem } from '../DropdownMenu';
import { ProfileMenu } from './ProfileMenu';

// Figma's Profile Menu sample (6760:12964): Tomek's menu in the top bar. One component drives every state, so the
// stories, the visual check and the Angular build show the same menu.

export interface TomekMenuProps {
  /** Figma's state: open with the setup at 3 of 5, open with the setup done, open after it was dismissed, or closed. */
  start?: 'setup' | 'complete' | 'dismissed' | 'closed';
}

/** The menu of every state. */
export function TomekMenu({ start = 'closed' }: TomekMenuProps) {
  return (
    <ProfileMenu
      name="Tomek Ortiz"
      email="tomek@studio.dev"
      initials="ON"
      defaultOpen={start !== 'closed'}
      onAccount={() => undefined}
      onLogOut={() => undefined}
      setup={start === 'setup' ? { step: 3, total: 5, next: 'Next: add a profile photo' } : start === 'complete' ? { step: 5, total: 5 } : undefined}
    >
      <DropdownMenuItem icon={<RiUserLine />} shortcut="⇧⌘P">
        Profile
      </DropdownMenuItem>
      <DropdownMenuItem icon={<RiSettings3Line />} shortcut="⌘,">
        Settings
      </DropdownMenuItem>
      <DropdownMenuItem icon={<RiFileTextLine />}>Docs</DropdownMenuItem>
      <DropdownMenuItem icon={<RiLayoutColumnLine />}>
        Apps
        <Badge variant="tint" color="blue" className="ds-profile-menu__badge">
          New
        </Badge>
      </DropdownMenuItem>
    </ProfileMenu>
  );
}
