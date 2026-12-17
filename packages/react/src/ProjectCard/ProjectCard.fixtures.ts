import type { ProjectPerson, ProjectSubtask } from './ProjectCard';

// The project drawn in Figma (Project Card, 6464:7762): five subtasks, three people. The Angular stories use the same.

export const PEOPLE: ProjectPerson[] = [
  { id: 'maya', name: 'Maya' },
  { id: 'jon', name: 'Jon' },
  { id: 'priya', name: 'Priya' },
];

export const SUBTASKS: ProjectSubtask[] = [
  { id: 'welcome', title: 'Welcome screen', status: 'done', owner: 'maya' },
  { id: 'plan', title: 'Pick a plan step', status: 'done', owner: 'jon' },
  { id: 'invite', title: 'Invite teammates', status: 'progress', owner: 'priya' },
  { id: 'calendar', title: 'Connect a calendar', status: 'review', owner: 'maya' },
  { id: 'empty', title: 'Empty states', status: 'todo', owner: 'jon' },
];
