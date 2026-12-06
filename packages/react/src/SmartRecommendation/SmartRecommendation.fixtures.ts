import type { SmartRecommendationOption } from './SmartRecommendation';

// The plan change drawn in Figma (Smart Recommendation, 6157:3968); the Angular stories use the same.
export const PLANS: SmartRecommendationOption[] = [
  { value: 'team', label: 'Team plan', reason: 'Acme used 9 to 11 seats every month this year – moving to Team plan saves about €96 a year.', signal: 'strong' },
  { value: 'team-yearly', label: 'Team, billed yearly', reason: 'Paying for the year up front – Team, billed yearly saves about €140, but locks in 10 seats.', signal: 'fair' },
  { value: 'business', label: 'Stay on Business', reason: 'Stay on Business keeps room for 25 seats, but costs about €96 more a year than Team.', signal: 'weak' },
];
