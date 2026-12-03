import { useEffect, useState } from "react";
import { fetchJson } from "../../Components/ApiCalls";

const cache = new Map<string, Promise<any>>();

const load = (url: string) => {
  if (!cache.has(url)) {
    cache.set(
      url,
      fetchJson(url).catch((err) => {
        cache.delete(url);
        throw err;
      })
    );
  }
  return cache.get(url)!;
};

// Learn Lab content is static JSON shipped with the site under /learn/.
export const learnUrl = {
  tracks: () => "/learn/tracks.json",
  track: (track: string) => `/learn/${track}/track.json`,
  lesson: (track: string, id: string) => `/learn/${track}/${id}.json`,
};

export const useLearnJson = <T,>(url: string | null) => {
  const [state, setState] = useState<{ data?: T; loading: boolean; error: boolean }>({
    loading: !!url,
    error: false,
  });

  useEffect(() => {
    if (!url) return;
    let active = true;
    setState({ loading: true, error: false });
    load(url)
      .then((data: T) => active && setState({ data, loading: false, error: false }))
      .catch(() => active && setState({ loading: false, error: true }));
    return () => {
      active = false;
    };
  }, [url]);

  return state;
};

// Per-browser progress: the furthest step reached in each lesson (1-based).
const PROGRESS_KEY = "pk-learn-progress";

export const readProgress = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
  } catch {
    return {};
  }
};

export const saveProgress = (lessonId: string, step: number) => {
  try {
    const all = readProgress();
    if ((all[lessonId] ?? 0) >= step) return;
    all[lessonId] = step;
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // storage unavailable — progress just isn't remembered
  }
};
