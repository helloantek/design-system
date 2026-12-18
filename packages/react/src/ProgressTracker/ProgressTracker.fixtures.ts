// Figma's Progress Tracker sample (6703:10216): five first steps.

export const STEPS = [
  { id: 'tools', label: 'Connect your tools' },
  { id: 'notifications', label: 'Turn on notifications' },
  { id: 'blockers', label: 'Catch up on blockers' },
  { id: 'priorities', label: 'Summarize priorities' },
  { id: 'project', label: 'Create a project' },
];

export const TWO_DONE = ['tools', 'notifications'];
export const ALL_DONE = STEPS.map((s) => s.id);
