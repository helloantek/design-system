import { useState } from 'react';

/** A value the parent may own: `value` when it is given, else a state that starts at `initial`. Every change is reported. */
export function useControlled<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [own, setOwn] = useState(initial);
  const set = (next: T) => {
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };
  return [value === undefined ? own : value, set] as const;
}
