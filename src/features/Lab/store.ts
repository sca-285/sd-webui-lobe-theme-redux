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

const add = (id: string, src: string) => {
  const list = frames.get(id) || [];
  if (!list.includes(src) && list.length < MAX_FRAMES) list.push(src);
  frames.set(id, list);
};

/** Start listening to the WebUI's jobs; returns the function that stops it. */
export const startLabCapture = () => {
  // the live preview as the page shows it, whoever fetched it
  const observers = new Map<string, MutationObserver>();
  const seenBlobs = new Set<string>();
  const watchPreviews = (id: string, tab: string) => {
    const root = document.querySelector(`#${tab}_results`) || document.querySelector(`#${tab}_gallery_container`);
    if (!root) return;
    const read = () => {
      for (const img of root.querySelectorAll<HTMLImageElement>('.livePreview img')) {
        const src = img.getAttribute('src') || '';
        if (src.startsWith('data:')) add(id, src);
        // a blob: URL is let go once the next preview comes: keep a copy
        else if (src.startsWith('blob:') && !seenBlobs.has(src)) {
          seenBlobs.add(src);
          fetch(src)
            .then((r) => r.blob())
            .then(
              (blob) =>
                new Promise<string>((resolve) => {
                  const reader = new FileReader();
                  reader.addEventListener('load', () => resolve(String(reader.result)));
                  reader.readAsDataURL(blob);
                }),
            )
            .then((data) => add(id, data))
            .catch(() => undefined);
        }
      }
    };
    const observer = new MutationObserver(read);
    observer.observe(root, { attributeFilter: ['src'], attributes: true, childList: true, subtree: true });
    observers.set(id, observer);
  };
  const stopWatching = (id: string) => {
    observers.get(id)?.disconnect();
    observers.delete(id);
  };
  const offStart = bus.on('gen:start', ({ id, tab }) => {
    frames.set(id, []);
    watchPreviews(id, tab);
  });
  const offProgress = bus.on('gen:progress', ({ id, info }) => {
    if (info.preview) add(id, info.preview);
  });
  const offResult = bus.on('gen:result', ({ id, result }) => {
    const entry: LabResult = { ...result, frames: frames.get(id) || [], id, time: Date.now() };
    frames.delete(id);
    results = [entry, ...results.filter((r) => r.id !== id)].slice(0, MAX_RESULTS);
    changed();
  });
  // a job that ended without a result (error, interrupted early) leaves no frames behind
  const offEnd = bus.on('gen:end', ({ id }) => {
    stopWatching(id);
    window.setTimeout(() => frames.delete(id), 60_000);
  });
  return () => {
    offStart();
    offProgress();
    offResult();
    offEnd();
    for (const id of observers.keys()) stopWatching(id);
  };
};
