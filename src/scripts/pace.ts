/**
 * Looking at the page again and again, without keeping a phone busy.
 *
 * Gradio, the WebUI and other extensions change the page without telling
 * anyone, so parts of the theme look at it on a timer. That only has to be
 * quick while someone uses the page: what changes then follows a tap or a key.
 */

/** Opened from another machine: a phone, a tablet, another PC, a tunnel. */
export const isRemote =
  typeof location !== 'undefined' && !/^(localhost|\[::1]|127(\.\d+){3})$/.test(location.hostname);

/** ms after the last tap, key or scroll in which the page counts as in use */
const IN_USE = 6000;
let lastUse = Date.now();
const used = () => {
  lastUse = Date.now();
};

if (typeof window !== 'undefined') {
  for (const name of ['pointerdown', 'pointerup', 'keydown', 'input', 'change', 'drop', 'paste', 'wheel', 'touchmove'])
    window.addEventListener(name, used, { capture: true, passive: true });
  document.addEventListener('visibilitychange', used);
}

/** Runs `look` every `quick` ms while the page is in use, every `calm` ms otherwise, never in a hidden tab. */
export const lookEvery = (look: () => void, quick: number, calm = quick * 5): (() => void) => {
  let last = Date.now();
  const timer = window.setInterval(() => {
    if (document.hidden) return;
    const now = Date.now();
    if (now - lastUse > IN_USE && now - last < calm - quick / 2) return;
    last = now;
    look();
  }, quick);
  return () => window.clearInterval(timer);
};

/** Whether any part of the element is in the window. */
export const inWindow = (element: Element | null | undefined): boolean => {
  if (!element) return false;
  if ((element as any).checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) === false) return false;
  const box = element.getBoundingClientRect();
  return box.width > 0 && box.bottom > 0 && box.right > 0 && box.top < window.innerHeight && box.left < window.innerWidth;
};

const answers = new Map<string, { at: number; value: Promise<any> }>();

/** One request for all who ask for the same address within `fresh` ms. Failures are not kept. */
export const sharedJson = <T>(url: string, fresh: number): Promise<T> => {
  const known = answers.get(url);
  if (known && Date.now() - known.at < fresh) return known.value;
  const value = fetch(url).then((res) => {
    if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
    return res.json();
  });
  const entry = { at: Date.now(), value };
  answers.set(url, entry);
  value.catch(() => {
    if (answers.get(url) === entry) answers.delete(url);
  });
  return value;
};
