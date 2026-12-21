/**
 * What the Lab keeps from this session's jobs: their results (for A/B
 * compare) and the live previews each one sent while it ran (for the
 * timelapse). In memory only; the history drawer is what lasts.
 */
import { useSyncExternalStore } from 'react';

import { bus } from '@/features/Tools/bus';
import type { GenResult } from '@/features/Tools/results';

export interface LabResult extends GenResult {
  /** the live previews of the job, oldest first (data: URLs) */
  frames: string[];
  id: string;
  time: number;
}

const MAX_RESULTS = 30;
const MAX_FRAMES = 300;

let results: LabResult[] = [];
const frames = new Map<string, string[]>();
const listeners = new Set<() => void>();

const changed = () => {
  for (const f of listeners) f();
};

export const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

export const getResults = () => results;

/** This session's results, newest first. */
export const useLabResults = () => useSyncExternalStore(subscribe, getResults);

/** Start listening to the WebUI's jobs; returns the function that stops it. */
export const startLabCapture = () => {
  const offStart = bus.on('gen:start', ({ id }) => frames.set(id, []));
  const offProgress = bus.on('gen:progress', ({ id, info }) => {
    if (!info.preview) return;
    const list = frames.get(id) || [];
    if (list.at(-1) !== info.preview && list.length < MAX_FRAMES) list.push(info.preview);
    frames.set(id, list);
  });
  const offResult = bus.on('gen:result', ({ id, result }) => {
    const entry: LabResult = { ...result, frames: frames.get(id) || [], id, time: Date.now() };
    frames.delete(id);
    results = [entry, ...results.filter((r) => r.id !== id)].slice(0, MAX_RESULTS);
    changed();
  });
  // a job that ended without a result (error, interrupted early) leaves no frames behind
  const offEnd = bus.on('gen:end', ({ id }) => window.setTimeout(() => frames.delete(id), 60_000));
  return () => {
    offStart();
    offProgress();
    offResult();
    offEnd();
  };
};
