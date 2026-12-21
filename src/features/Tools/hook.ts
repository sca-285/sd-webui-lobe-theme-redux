/**
 * Follow every generation the WebUI starts, without changing how it runs.
 *
 * All supported WebUIs start a job the same way: ui.js calls the global
 * `requestProgress(id_task, progressbarContainer, gallery, atEnd, onProgress)`
 * from progressbar.js, which polls /internal/progress until the job ends and
 * then calls `atEnd`. Wrapping that one global gives start, progress and end
 * for txt2img, img2img, extras and jobs restored after a page reload.
 */
import { bus } from './bus';

let installed = false;

const tabOf = (gallery?: HTMLElement | null, container?: HTMLElement | null) => {
  const id = gallery?.id || container?.id || '';
  const match = id.match(/^([\da-z]+)_(gallery|results_panel)/);
  return match ? match[1] : 'other';
};

/** Tabs with a job the hook saw start and not end yet. */
const hooked = new Map<string, number>();

export const installProgressHook = (): boolean => {
  const w = window as any;
  if (installed && w.requestProgress?.__lobe) return true;
  const original = w.requestProgress;
  if (typeof original !== 'function') return false;
  installed = true;
  const wrapper = function(
    this: unknown,
    idTask: string,
    container: HTMLElement,
    gallery: HTMLElement | null,
    atEnd?: (...args: unknown[]) => unknown,
    onProgress?: (response: any) => unknown,
    ...rest: unknown[]
  ) {
    const tab = tabOf(gallery, container);
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      hooked.set(tab, Math.max(0, (hooked.get(tab) || 1) - 1));
      bus.emit('gen:end', { id: idTask, tab });
    };
    hooked.set(tab, (hooked.get(tab) || 0) + 1);
    bus.emit('gen:start', { gallery, id: idTask, tab });
    return original.call(
      this,
      idTask,
      container,
      gallery,
      function(this: unknown, ...args: unknown[]) {
        try {
          return atEnd?.apply(this, args);
        } finally {
          end();
        }
      },
      function(this: unknown, response: any) {
        bus.emit('gen:progress', {
          id: idTask,
          info: {
            eta: typeof response?.eta === 'number' ? response.eta : undefined,
            preview: typeof response?.live_preview === 'string' ? response.live_preview : undefined,
            progress: Number(response?.progress) || 0,
            textinfo: response?.textinfo || undefined,
          },
          tab,
        });
        return onProgress?.call(this, response);
      },
      ...rest,
    );
  };
  (wrapper as any).__lobe = true;
  w.requestProgress = wrapper;
  return true;
};

const WATCH_TABS = ['txt2img', 'img2img'];
const shown = (element: HTMLElement | null) =>
  Boolean(element && element.offsetParent !== null && getComputedStyle(element).display !== 'none');

/**
 * A second way to see jobs start and end, for when the hook cannot: another
 * extension replaced requestProgress after the theme wrapped it (the hook wraps
 * it again), or a WebUI starts its jobs some other way. While Interrupt shows
 * in a tab and the hook saw no job there, that is a job too.
 */
export const startJobWatcher = () => {
  const watching = new Map<string, string>();
  const since = new Map<string, number>();
  const idleSince = new Map<string, number>();
  let n = 0;
  const timer = window.setInterval(() => {
    const w = window as any;
    if (typeof w.requestProgress === 'function' && !w.requestProgress.__lobe) {
      installed = false;
      installProgressHook();
    }
    for (const tab of WATCH_TABS) {
      const running = shown(document.querySelector<HTMLElement>(`#${tab}_interrupt`));
      const id = watching.get(tab);
      if (running) idleSince.delete(tab);
      if (running && !id && !hooked.get(tab)) {
        // give the hook a moment to report the job itself
        const first = since.get(tab) ?? Date.now();
        since.set(tab, first);
        if (Date.now() - first < 1500) continue;
        const next = `watch-${tab}-${++n}`;
        watching.set(tab, next);
        bus.emit('gen:start', { gallery: document.querySelector<HTMLElement>(`#${tab}_gallery`), id: next, tab });
      } else if (!running) {
        since.delete(tab);
        // a hooked job whose end never came (an error before atEnd): nothing runs here now
        const idle = idleSince.get(tab) ?? Date.now();
        idleSince.set(tab, idle);
        if (Date.now() - idle > 5000) hooked.set(tab, 0);
        if (id) {
          watching.delete(tab);
          bus.emit('gen:end', { id, tab });
        }
      }
    }
  }, 500);
  return () => window.clearInterval(timer);
};
