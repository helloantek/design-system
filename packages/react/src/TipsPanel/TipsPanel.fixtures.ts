// Figma's Tips Panel sample (6721:10510): nine tips, six shown.

export const TIPS = [
  { id: 'invite', title: 'Invite your team', description: 'Work on projects together and keep feedback in one place.', action: 'Invite', doneText: '3 people invited' },
  { id: 'search', title: 'Quick search', description: 'Press ⌘K to jump to any page, project or setting.', action: 'Try it', doneText: 'You found it' },
  { id: 'digest', title: 'Weekly digest', description: 'Get a short summary of what changed every Monday morning.', action: 'Turn on', doneText: 'Every Monday at 9:00' },
  { id: 'slack', title: 'Connect Slack', description: 'Post an update to a channel when something needs your attention.', action: 'Connect', doneText: 'Posting to #general' },
  { id: 'mobile', title: 'Mobile app', description: 'Check activity and approve requests while you are on the go.', action: 'Get the app', doneText: 'Link sent to your phone' },
  { id: 'pro', title: 'Ready for Pro?', description: 'Unlimited projects, priority support and advanced analytics.', action: 'See plans', primary: true, doneText: 'You are on Pro' },
  { id: 'templates', title: 'Templates', description: 'Start a project from a ready-made template.', action: 'Browse', doneText: 'Template added' },
  { id: 'shortcuts', title: 'Shortcuts', description: 'Learn the keys that save the most time.', action: 'Show keys', doneText: 'Shortcuts learned' },
  { id: 'calendar', title: 'Calendar', description: 'See due dates next to your meetings.', action: 'Connect', doneText: 'Calendar connected' },
];

export const SOME_TAKEN = ['invite', 'digest'];
export const ALL_TAKEN = TIPS.map((t) => t.id);
