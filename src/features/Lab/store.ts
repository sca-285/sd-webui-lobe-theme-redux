/**
 * What the Lab knows about this session's jobs: their results (for A/B
 * compare) and the live previews each one made (for the timelapse).
 *
 * The server records them (scripts/lib/jobs.py), whatever the page looks like.
 * What the page itself showed is kept too, as a fallback for a WebUI that has
 * not been restarted since the theme was updated.
 */
import { useEffect, useState, useSyncExternalStore } from 'react';

import { type JobList, jobsApi } from '@/features/Tools/api';
import { bus } from '@/features/Tools/bus';
import type { GenResult } from '@/features/Tools/results';

export interface LabResult extends GenResult {
  /** the live previews of the job, oldest first (data: URLs) */
  frames: string[];
  id: string;
  /** each image's own infotext, when known */
  infotexts?: string[];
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

/** the tab each job ran in, as the page saw it: the server does not know */
const tabs = new Map<string, string>();

const fromServer = (list: JobList): LabResult[] =>
  list.jobs
    .filter((job) => job.images.length > 0)
    .map((job) => ({
      frames: Array.from({ length: job.frames }, (_, i) => jobsApi.frameUrl(list.run, job.seq, i)),
      id: job.id,
      images: job.images.map((_, i) => jobsApi.imageUrl(list.run, job.seq, i)),
      infotext: job.infotext,
      infotexts: job.images.map((image) => image.infotext),
      tab: (tabs.get(job.id) || '') as LabResult['tab'],
      time: job.time,
    }))
    .reverse();

export interface LabData {
  /** the WebUI makes live previews; undefined when the server did not say */
  previews?: boolean;
  results: LabResult[];
  /** the server records jobs; undefined until it has answered */
  server?: boolean;
}

/** This session's results, newest first, kept up to date while `open`. */
export const useLabResults = (open: boolean): LabData => {
  const page = useSyncExternalStore(subscribe, getResults);
  const [list, setList] = useState<JobList>();
  const [server, setServer] = useState<boolean>();
  useEffect(() => {
    if (!open) return;
    let stopped = false;
    let key = '';
    const load = async() => {
      const next = await jobsApi.list();
      if (stopped) return;
      setServer(Boolean(next));
      // a new object only when something changed: a running job must not restart the timelapse shown
      const nextKey = next
        ? JSON.stringify([next.run, next.previews, next.jobs.filter((j) => j.images.length > 0).map((j) => [j.seq, j.frames, j.images.length])])
        : '';
      if (nextKey !== key) setList(next);
      key = nextKey;
    };
    load();
    const timer = window.setInterval(load, 2000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [open]);
  const [recorded, setRecorded] = useState<LabResult[]>([]);
  useEffect(() => setRecorded(list ? fromServer(list) : []), [list]);
  return { previews: list?.previews, results: list ? recorded : page, server };
};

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
    tabs.set(id, tab);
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
