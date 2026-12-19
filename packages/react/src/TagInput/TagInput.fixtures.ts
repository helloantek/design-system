import { looksLikeEmail } from '@helloantek/ds-core';

// Figma's Tag Input samples (6729:11887): people to invite (at most 10) and labels.

export const INVITE = {
  label: 'Invite people',
  max: 10,
  description: 'Paste a whole list – commas, spaces or new lines.',
  limitText: 'That is the most you can invite at once.',
  placeholder: 'Add more…',
};

export const LABELS_FIELD = {
  label: 'Labels',
  helper: '(Optional)',
  description: 'Press Enter or a comma after each one.',
  placeholder: 'Add more…',
};

export const emailError = (value: string) => (looksLikeEmail(value) ? null : `${value} is not a full email address.`);

export const PEOPLE = ['maya@acme.com', 'jonas@acme.com'];
export const LABEL_VALUES = ['Onboarding', 'Q4 launch'];
export const TEN = ['maya@acme.com', 'jonas@acme.com', 'ana@acme.com', 'lea@acme.com', 'omar@acme.com', 'kim@acme.com', 'sam@acme.com', 'eva@acme.com', 'tom@acme.com', 'ida@acme.com'];
