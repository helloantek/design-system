// Extracted Fields (Sort UI 2.0 Patterns, stage 12): the parts both adapters need. How sure a reading is, what state a
// field is in, and how far a document's form has got.

/** Below this confidence a value is marked (amber): the reading is unsure. */
export const UNSURE_BELOW = 0.9;

/** "96%": a confidence from 0 to 1, rounded to a whole percent. */
export const formatConfidence = (confidence: number) => `${Math.round(Math.min(1, Math.max(0, confidence)) * 100)}%`;

/** Whether a reading is unsure enough to be marked. */
export const isUnsure = (confidence: number, below = UNSURE_BELOW) => confidence < below;

/**
 * A field of an extracted form: still being read (no value), read, read two ways (a conflict, waiting for a pick),
 * picked from a conflict, or edited by a person.
 */
export type ExtractedFieldState = 'pending' | 'read' | 'conflict' | 'picked' | 'edited';

export interface ExtractedFieldLike {
  value?: string;
  /** The ways the value was read, when it was read more than one way. */
  readings?: readonly unknown[];
  /** The reading picked from `readings`. */
  picked?: number | null;
  /** Whether a person changed the value. */
  edited?: boolean;
}

export function extractedFieldState(field: ExtractedFieldLike): ExtractedFieldState {
  if (field.edited) return 'edited';
  if (field.readings && field.readings.length > 1) return field.picked === undefined || field.picked === null ? 'conflict' : 'picked';
  return field.value === undefined ? 'pending' : 'read';
}

/** How far a form has got: fields read so far, conflicts left, and whether it can be saved (all read, none left). */
export function extractionProgress(fields: readonly ExtractedFieldLike[]): { total: number; read: number; conflicts: number; ready: boolean } {
  const states = fields.map(extractedFieldState);
  const read = states.filter((s) => s !== 'pending').length;
  const conflicts = states.filter((s) => s === 'conflict').length;
  return { total: fields.length, read, conflicts, ready: read === fields.length && conflicts === 0 };
}

/** The width of the placeholder bar of the `index`-th field still being read, in px: three lengths in turn, so rows don't look alike. */
export const placeholderWidth = (index: number) => [120, 72, 96][index % 3];
