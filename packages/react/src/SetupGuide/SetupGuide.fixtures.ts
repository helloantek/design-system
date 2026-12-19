// Figma's Setup Guide sample (6711:10320): three groups, six tasks.

export const GROUPS = [
  {
    id: 'workspace',
    title: 'Set up your workspace',
    tasks: [
      { id: 'name', label: 'Choose a workspace name' },
      { id: 'invite', label: 'Invite your teammates to collaborate' },
      { id: 'calendar', label: 'Connect your calendar' },
    ],
  },
  {
    id: 'billing',
    title: 'Set up billing',
    tasks: [
      { id: 'payment', label: 'Add a payment method' },
      { id: 'plan', label: 'Choose a plan' },
    ],
  },
  { id: 'account', title: 'Verify your account', tasks: [{ id: 'verify', label: 'Verify your email address' }] },
];

export const GUIDE_LABELS = { doneText: 'Your workspace, billing and account are ready.' };

/** "A group done": the workspace and the payment method. */
export const GROUP_DONE = ['name', 'invite', 'calendar', 'payment'];
/** "Edit": one task done. */
export const ONE_DONE = ['name'];
export const ALL_TASKS = GROUPS.flatMap((g) => g.tasks.map((t) => t.id));
