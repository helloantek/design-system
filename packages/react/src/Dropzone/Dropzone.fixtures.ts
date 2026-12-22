import { megabytes, type UploadStatus } from '@helloantek/ds-core';

// Figma's Dropzone sample (6727:11742): four files, two of them done.

export const HINT = 'PDF, PNG, JPG and more · up to 25 MB each';
export const ACCEPT = '.pdf,.png,.jpg,.jpeg,.xlsx,.mp4';
export const MAX_BYTES = megabytes(25);

const file = (id: string, name: string, mb: number, status: UploadStatus, extra: object = {}) => ({ id, name, size: megabytes(mb), status, ...extra });

/** Figma's Uploading: two done, one at 62 % with 4 s left, one waiting. */
export const UPLOADING = [
  file('report', 'Q3-Board-Report.pdf', 4.2, 'done'),
  file('hero', 'Hero-Shot.png', 2.6, 'done'),
  file('budget', 'Budget-2027.xlsx', 1.1, 'uploading', { progress: 62, secondsLeft: 4 }),
  file('demo', 'Product-Demo.mp4', 18, 'waiting'),
];

/** Figma's Some failed: the connection dropped on one (Retry), the other is too large. */
export const SOME_FAILED = [
  file('report', 'Q3-Board-Report.pdf', 4.2, 'done'),
  file('hero', 'Hero-Shot.png', 2.6, 'done'),
  file('budget', 'Budget-2027.xlsx', 1.1, 'failed', { error: 'Connection lost', retry: true }),
  file('demo', 'Product-Demo.mp4', 80, 'failed', { error: 'Too large – max 25 MB' }),
];

/** Figma's Dragging over: the two files hanging over it. */
export const DRAGGING = ['Q3-Board-Report.pdf', 'Hero-Shot.png'];
