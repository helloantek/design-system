import { RiDriveFill, RiDropboxFill, RiFigmaFill, RiGithubFill, RiNotionFill, RiSlackFill, RiSparkling2Fill, RiTrelloFill } from '@remixicon/react';
import type { Integration } from './IntegrationPicker';

// Figma's Integration Picker sample (6734:12138): seven services, three of them connected. The draft writes details
// for Notion and Figma; the others follow them.

export const APP = { appName: 'Acme', appIcon: <RiSparkling2Fill /> };

export const INTEGRATIONS: Integration[] = [
  { id: 'notion', name: 'Notion', icon: <RiNotionFill />, category: 'Docs & wiki', connected: true, site: 'notion.so', description: 'Turn notes and pages into tasks, and keep their status in sync both ways.', features: ['Create a task from any page', 'Two-way status sync', 'Link pages to customers'] },
  { id: 'slack', name: 'Slack', icon: <RiSlackFill />, category: 'Messages', connected: true, site: 'slack.com', description: 'Get updates in a channel and turn messages into tasks.', features: ['Create a task from a message', 'Daily digest in a channel', 'Reply from either side'] },
  { id: 'github', name: 'GitHub', icon: <RiGithubFill />, category: 'Code', connected: true, site: 'github.com', description: 'Link pull requests to tasks and move them when code merges.', features: ['Link a pull request to a task', 'Close tasks on merge', 'See checks in the task'] },
  { id: 'figma', name: 'Figma', icon: <RiFigmaFill />, category: 'Design', site: 'figma.com', description: 'Attach frames to tasks and see when a design changes.', features: ['Preview frames in tasks', 'Updates when a frame changes', 'Comments flow both ways'] },
  { id: 'drive', name: 'Google Drive', icon: <RiDriveFill />, category: 'Files', site: 'drive.google.com', description: 'Attach files to tasks and keep them up to date.', features: ['Attach files from Drive', 'Preview without leaving', 'Always the latest version'] },
  { id: 'trello', name: 'Trello', icon: <RiTrelloFill />, category: 'Boards', site: 'trello.com', description: 'Bring your boards along and keep cards in sync.', features: ['Import a board', 'Two-way card sync', 'Keep labels and members'] },
  { id: 'dropbox', name: 'Dropbox', icon: <RiDropboxFill />, category: 'Files', site: 'dropbox.com', description: 'Attach shared files and folders to tasks.', features: ['Attach files and folders', 'Preview without leaving', 'Respects sharing rights'] },
];
