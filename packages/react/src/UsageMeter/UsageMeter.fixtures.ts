import type { UsageFeature, UsageLimit, UsagePeriod } from './UsageMeter';

// The month drawn in Figma (Usage Meter, 6479:7853): day 22 of 30, the same days scaled to each state's total. The
// Angular stories use the same.

export const PERIODS: UsagePeriod[] = [
  { value: 'month', label: 'This month' },
  { value: 'last', label: 'Last month' },
  { value: 'week', label: '7 days' },
];

const ahead = (days: number[]) => [...days, ...Array<null>(30 - days.length).fill(null)];

const features = (chat: number, search: number, image: number, api: number): UsageFeature[] => [
  { id: 'chat', label: 'Chat', value: chat },
  { id: 'search', label: 'Search', value: search },
  { id: 'image', label: 'Image', value: image },
  { id: 'api', label: 'API', value: api },
];

/** This month: 7,420 of 10,000 credits. */
export const MONTH = {
  used: 7420,
  features: features(3980, 1640, 1120, 680),
  days: ahead([252, 445, 240, 348, 256, 358, 383, 384, 416, 271, 355, 181, 403, 256, 461, 307, 373, 275, 307, 355, 347, 447]),
};

/** Near the limit: 9,610. */
export const NEAR = {
  used: 9610,
  features: features(5120, 2140, 1530, 820),
  days: ahead([326, 576, 311, 451, 332, 464, 496, 498, 539, 350, 460, 235, 522, 332, 596, 397, 483, 356, 397, 460, 449, 580]),
};

/** Over the limit: 11,240. */
export const OVER = {
  used: 11240,
  features: features(5980, 2540, 1730, 990),
  days: ahead([381, 674, 364, 528, 388, 543, 580, 582, 630, 410, 538, 275, 610, 388, 698, 464, 565, 416, 464, 538, 525, 679]),
};

/** A new account on the free plan: day 1, nothing used. */
export const NEW = { used: 0, features: features(0, 0, 0, 0), days: ahead([0]) };

export const LIMITS: UsageLimit[] = [
  { id: 'seats', label: 'Seats', used: 8, limit: 10 },
  { id: 'storage', label: 'Storage', used: 3.2, limit: 5, limitText: '5 GB' },
  { id: 'projects', label: 'Projects', used: 12, limit: null },
];

export const OVER_LIMITS: UsageLimit[] = [
  { id: 'seats', label: 'Seats', used: 10, limit: 10 },
  { id: 'storage', label: 'Storage', used: 4.7, limit: 5, limitText: '5 GB' },
  { id: 'projects', label: 'Projects', used: 12, limit: null },
];

export const NEW_LIMITS: UsageLimit[] = [
  { id: 'seats', label: 'Seats', used: 1, limit: 3 },
  { id: 'storage', label: 'Storage', used: 0, limit: 1, limitText: '1 GB' },
  { id: 'projects', label: 'Projects', used: 0, limit: 3 },
];
