import { useCallback, useState } from "react";
import { readStorage, writeStorage } from "../utils/storage";

/**
 * A string setting remembered in localStorage (e.g. preferred language or view).
 * Values outside `allowed` fall back to `fallback`, so stale storage can't break the UI.
 */
export const usePersistentState = <T extends string>(key: string, fallback: T, allowed?: ReadonlyArray<T>) => {
  const [value, setValue] = useState<T>(() => {
    const stored = readStorage(key) as T | null;
    const valid = stored !== null && (!allowed || allowed.includes(stored));
    return valid ? stored : fallback;
  });

  const update = useCallback(
    (next: T) => {
      setValue(next);
      writeStorage(key, next);
    },
    [key]
  );

  return [value, update] as const;
};
