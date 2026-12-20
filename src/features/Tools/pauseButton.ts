/**
 * Pause / Continue, between Interrupt and Skip while txt2img or img2img runs.
 *
 * The server holds the sampler between two steps (scripts/lib/pause.py), so a
 * paused job continues from the same step with the same latent. The button only
 * adds itself to the Generate box: it moves nothing, and it shows only while the
 * WebUI shows Interrupt. While paused, the body has `lobe-paused`: the progress
 * label says so and the result frame holds still.
 */
import { $, type GenTab } from '@/scripts/webui';

import { bus } from './bus';

const TABS: GenTab[] = ['txt2img', 'img2img'];
const CLASS = 'lobe-pause-button';
const PAUSED = 'lobe-paused';

export interface PauseText {
  continue: string;
  pause: string;
  paused: string;
  title: string;
}

const CSS = `
.${CLASS} { display: none !important; }
/* while the WebUI shows Interrupt (not "Interrupting..."), the three share the box in thirds */
:has(> [id$='_interrupt'][style*='block']):not(:has(> [id$='_interrupting'][style*='block'])) > .${CLASS} {
  display: inline-flex !important;
}
:has(> .${CLASS}):has(> [id$='_interrupt'][style*='block']) > :is([id$='_interrupt'], [id$='_skip']) {
  width: 33.4% !important;
}
.gradio-button.${CLASS} {
  /* colours from the theme (styles/components/button.ts) */
  position: absolute; inset-block: 0; left: 33.3%; z-index: 2;
  width: 33.4%; height: 100%; min-width: 0;
  align-items: center; justify-content: center; gap: 6px;
  border: none !important; border-radius: 0 !important;
  box-shadow: inset 1px 0 0 rgb(0 0 0 / 22%), inset -1px 0 0 rgb(0 0 0 / 22%);
  font-weight: 600;
}
.gradio-button.${CLASS}:hover { filter: brightness(1.15); }
/* paused: amber, so it reads as "waiting" whatever the theme colour */
body.${PAUSED} .gradio-button.${CLASS} {
  color: #2a1d00 !important; background: #f5b335 !important;
  animation: lobe-pause-blink 1.6s ease-in-out infinite;
}
@keyframes lobe-pause-blink { 50% { filter: brightness(1.25); } }
@media (prefers-reduced-motion: reduce) { body.${PAUSED} .gradio-button.${CLASS} { animation: none; } }
`;

const ICON_PAUSE =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>';
const ICON_PLAY =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.6-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8z"/></svg>';

let paused = false;
const listeners = new Set<() => void>();

export const isPaused = () => paused;

const apply = (next: boolean) => {
  paused = next;
  document.body.classList.toggle(PAUSED, next);
  for (const f of listeners) f();
};

/** Pause or continue the running job; resolves to the server's answer. */
export const setPaused = async(next: boolean) => {
  try {
    const res = await fetch('/lobe/pause', {
      body: JSON.stringify({ paused: next }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
    if (!res.ok) return paused;
    const s = await res.json();
    apply(Boolean(s.paused));
  } catch {
    // server without the route (theme updated, WebUI not restarted): nothing to do
  }
  return paused;
};

export const togglePause = () => setPaused(!paused);

const sync = async() => {
  try {
    const res = await fetch('/lobe/pause');
    if (res.ok) {
      const s = await res.json();
      if (Boolean(s.paused) !== paused) apply(Boolean(s.paused));
    }
  } catch {
    // keep the last known state
  }
};

export const startPauseButton = (text: PauseText) => {
  const style = document.createElement('style');
  style.id = 'lobe-pause-style';
  style.textContent = CSS;
  document.head.append(style);
  document.body.dataset.lobePausedText = text.paused;

  const buttons: HTMLButtonElement[] = [];
  const render = () => {
    for (const b of buttons) {
      b.innerHTML = `${paused ? ICON_PLAY : ICON_PAUSE}<span>${paused ? text.continue : text.pause}</span>`;
      b.setAttribute('aria-pressed', String(paused));
    }
  };

  const place = (tab: GenTab) => {
    const interrupt = $(`#${tab}_interrupt`);
    const box = interrupt?.parentElement;
    if (!box) return false;
    if (box.querySelector(`:scope > .${CLASS}`)) return true;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = `${tab}_lobe_pause`;
    b.className = `lg secondary gradio-button ${CLASS}`;
    b.title = text.title;
    b.addEventListener('click', (e) => {
      e.preventDefault();
      togglePause();
    });
    interrupt.after(b);
    buttons.push(b);
    render();
    return true;
  };

  listeners.add(render);
  const placeAll = () => TABS.map(place).every(Boolean);
  // img2img mounts late on Gradio 6, and the split previewer moves the box: try for a while
  let tries = 0;
  const timer = setInterval(() => {
    if (placeAll() || ++tries > 120) clearInterval(timer);
  }, 1000);
  placeAll();

  // the server's state wins (another browser tab may have paused the job)
  let lastSync = 0;
  const offProgress = bus.on('gen:progress', () => {
    const now = Date.now();
    if (now - lastSync < 1500) return;
    lastSync = now;
    sync();
  });
  const offEnd = bus.on('gen:end', () => apply(false));
  const offStart = bus.on('gen:start', () => apply(false));

  return () => {
    clearInterval(timer);
    offProgress();
    offEnd();
    offStart();
    listeners.delete(render);
    for (const b of buttons) b.remove();
    style.remove();
    apply(false);
    delete document.body.dataset.lobePausedText;
  };
};
