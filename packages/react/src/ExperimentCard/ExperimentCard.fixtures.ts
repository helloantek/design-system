import type { ExperimentMetric, ExperimentVariant } from './ExperimentCard';

// The test drawn in Figma (Experiment Card, 6459:7725): three signup button copies. The Angular stories use the same.

export const METRICS: ExperimentMetric[] = [
  { value: 'conversion', label: 'Conversion' },
  { value: 'revenue', label: 'Revenue' },
  { value: 'bounce', label: 'Bounce' },
];

const variants = (a: [number, string], b: [number, string, string], c: [number, string, string]): ExperimentVariant[] => [
  { id: 'a', letter: 'A', label: 'Start free trial', value: a[0], rate: a[1], color: 'var(--ds-muted-foreground)' },
  { id: 'b', letter: 'B', label: 'Try it free', value: b[0], rate: b[1], lift: b[2], color: 'var(--ds-palette-violet-solid)' },
  { id: 'c', letter: 'C', label: 'Get started – $0', value: c[0], rate: c[1], lift: c[2], color: 'var(--ds-palette-teal-solid)' },
];

/** Day 9 of 14: B leads. */
export const RUNNING = variants([4.2, '4.2%'], [4.7, '4.7%', '+11.9%'], [4.0, '4.0%', '−4.8%']);

/** Done: B wins. */
export const WINNER = variants([4.2, '4.2%'], [4.72, '4.72%', '+12.4%'], [3.98, '3.98%', '−5.2%']);

/** Day 2: too few visitors to tell. */
export const EARLY = variants([3.9, '3.9%'], [4.1, '4.1%', '+5%'], [3.7, '3.7%', '−5%']);
