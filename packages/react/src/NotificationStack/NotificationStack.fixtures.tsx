import { useState } from 'react';
import { NotificationStack, type Notice } from './NotificationStack';

// Figma's Notification Stack sample (6754:12802): three notices for one person. One component drives every state, so
// the stories, the visual check and the Angular build show the same stack.

export const DARK_MODE: Notice = {
  id: 'dark-mode',
  kind: 'New',
  tone: 'blue',
  title: 'Dark mode is here',
  text: 'Every screen now follows your system theme – or pick one yourself in settings.',
  actions: [{ id: 'try', label: 'Try it' }],
};
export const MAINTENANCE: Notice = {
  id: 'maintenance',
  kind: 'Notice',
  title: 'Scheduled maintenance',
  text: 'We will be offline on Sunday from 02:00 to 03:00 UTC. Your data stays safe.',
  actions: [{ id: 'status', label: 'View status' }],
};
export const INVITE: Notice = {
  id: 'invite',
  kind: 'Invite',
  from: { initials: 'MV' },
  title: 'Mara invited you to Design Ops',
  text: 'Join the workspace to see its shared projects, files and comments.',
  actions: [
    { id: 'accept', label: 'Accept invite' },
    { id: 'decline', label: 'Decline' },
  ],
};

const ALL = [DARK_MODE, MAINTENANCE, INVITE];

export interface InboxNoticesProps {
  /** Figma's state: three waiting, one dismissed (one behind), fanned out, or the last one. */
  start?: 'three' | 'two' | 'fanned' | 'last';
}

/** The stack of every state; dismissing a notice or pressing its button takes it off. */
export function InboxNotices({ start = 'three' }: InboxNoticesProps) {
  const [notices, setNotices] = useState(start === 'two' ? ALL.slice(1) : start === 'last' ? ALL.slice(2) : ALL);
  const remove = (id: string) => setNotices(notices.filter((n) => n.id !== id));
  return <NotificationStack notices={notices} total={ALL.length} fanned={start === 'fanned' ? true : undefined} onDismiss={remove} onAction={(id) => remove(id)} />;
}
