import { useEffect, useState } from "react";
import { fetchJson } from "../../../Components/ApiCalls";
import { readJson, writeJson } from "../../../utils/storage";

// Learn Lab content is static JSON shipped with the site under /learn/.
export const learnUrl = {
  tracks: () => "/learn/tracks.json",
  track: (track: string) => `/learn/${track}/track.json`,
  lesson: (track: string, id: string) => `/learn/${track}/${id}.json`,
};

const cache = new Map<string, Promise<unknown>>();

const load = <T>(url: string): Promise<T> => {
  let request = cache.get(url);
  if (!request) {
    request = fetchJson(url).catch((err: unknown) => {
      cache.delete(url); // let a later visit retry
      throw err;
    });
    cache.set(url, request);
  }
  return request as Promise<T>;
};

type LoadState<T> = { data?: T; loading: boolean; error: boolean };

export const useLearnJson = <T>(url: string | null): LoadState<T> => {
  const [state, setState] = useState<LoadState<T>>({ loading: !!url, error: false });

  useEffect(() => {
    if (!url) return;
    let active = true;
    setState({ loading: true, error: false });
    load<T>(url)
      .then((data) => active && setState({ data, loading: false, error: false }))
      .catch(() => active && setState({ loading: false, error: true }));
    return () => {
      active = false;
    };
  }, [url]);

  return state;
};

// Per-browser progress: the furthest step reached in each lesson (1-based).
const PROGRESS_KEY = "pk-learn-progress";

export const readProgress = (): Record<string, number> => readJson(PROGRESS_KEY, {});

export const saveProgress = (lessonId: string, step: number): void => {
  const all = readProgress();
  if ((all[lessonId] ?? 0) >= step) return;
  writeJson(PROGRESS_KEY, { ...all, [lessonId]: step });
};
