// Safe localStorage access: private mode, blocked cookies or quota errors
// must never break the page — they just mean nothing is remembered.

export const readStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeStorage = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage unavailable — the setting simply isn't persisted
  }
};

export const readJson = <T>(key: string, fallback: T): T => {
  const raw = readStorage(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export const writeJson = (key: string, value: unknown): void => writeStorage(key, JSON.stringify(value));
