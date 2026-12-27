/**
 * Drag the lower edge of a prompt box to size it, in every layout.
 *
 * The browser's own grip is not enough here: Gradio fits the box to its text on
 * every keystroke, which undoes the size one just dragged, and in the Studio
 * layouts the box fills its column, so the grip does nothing. The size chosen
 * here is kept (per box, in this browser) until a double click on the edge
 * gives it back to the layout.
 */
import { $ } from '@/scripts/webui';

const BOXES = ['txt2img_prompt', 'txt2img_neg_prompt', 'img2img_prompt', 'img2img_neg_prompt'];
const STORE = 'lobe-prompt-heights';
const STYLE_ID = 'lobe-prompt-resize-style';
const MIN = 48;
const CANVAS_COMPOSER = '--lobe-canvas-composer';

const css = () => {
  // the id three times: stronger than the layouts' own rules for the same boxes
  const all = BOXES.map((id) => `#${id}#${id}#${id}[data-lobe-sized]`).join(', ');
  return `
.lobe-prompt-grip {
  position: absolute; z-index: 11; height: 10px; cursor: ns-resize; touch-action: none;
  display: flex; align-items: center; justify-content: center;
}
.lobe-prompt-grip::after {
  content: ''; width: 44px; height: 3px; border-radius: 2px;
  background: var(--body-text-color-subdued); opacity: 0.35; transition: opacity 0.15s, width 0.15s;
}
.lobe-prompt-grip:is(:hover, [data-active])::after { opacity: 0.9; width: 72px; }
${BOXES.map((id) => `#${id} label textarea`).join(', ')} { resize: none !important; }
html:not(.lobe-canvas) :is(${all}) label textarea {
  height: var(--lobe-prompt-height) !important; min-height: ${MIN}px !important; max-height: none !important;
}
html:not(.lobe-canvas) :is(${all}),
html:not(.lobe-canvas) :is(${all}) :is(label, .input-container),
html:not(.lobe-canvas) .form:has(> :is(${all})) { height: auto !important; }
html:not(.lobe-canvas) [id$='_prompt_container'][id$='_prompt_container'] > .prompt-row:has(:is(${all})) { flex: none !important; min-height: 0 !important; }
`;
};

const readStore = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}') || {};
  } catch {
    return {};
  }
};

const isCanvas = () =>
  document.documentElement.classList.contains('lobe-canvas') && window.matchMedia('(min-width: 1001px)').matches;

export const startPromptResize = (title: string) => {
  const heights = readStore();
  const grips = new Map<string, HTMLElement>();
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = css();
  document.head.append(style);

  const save = () => {
    try {
      localStorage.setItem(STORE, JSON.stringify(heights));
    } catch {
      /* private window */
    }
  };

  const apply = (id: string) => {
    // Canvas: both boxes stand in one bar at the bottom, and the bar has the height
    const composer = heights.canvas;
    if (composer) document.documentElement.style.setProperty(CANVAS_COMPOSER, `${composer}px`);
    else document.documentElement.style.removeProperty(CANVAS_COMPOSER);
    const block = $(`#${id}`);
    if (!block) return;
    const height = heights[id];
    if (height) {
      if (block.style.getPropertyValue('--lobe-prompt-height') !== `${height}px`) block.style.setProperty('--lobe-prompt-height', `${height}px`);
      if (block.dataset.lobeSized === undefined) block.dataset.lobeSized = '';
    } else {
      block.style.removeProperty('--lobe-prompt-height');
      delete block.dataset.lobeSized;
    }
  };

  const place = (id: string) => {
    const grip = grips.get(id);
    const area = $<HTMLTextAreaElement>(`#${id} label textarea`);
    if (!grip || !area) return;
    const visible = area.offsetParent !== null;
    grip.style.display = visible ? '' : 'none';
    const parent = grip.offsetParent;
    if (!visible || !parent) return;
    const from = parent.getBoundingClientRect();
    const to = area.getBoundingClientRect();
    grip.style.left = `${to.left - from.left - parent.clientLeft + parent.scrollLeft}px`;
    grip.style.width = `${area.offsetWidth}px`;
    // in Canvas the bar grows upwards: its edge is the top one
    const y = isCanvas() ? to.top - 5 : to.bottom - 8;
    grip.style.top = `${y - from.top - parent.clientTop + parent.scrollTop}px`;
  };

  const makeGrip = (id: string) => {
    const grip = document.createElement('div');
    grip.className = 'lobe-prompt-grip';
    grip.title = title;
    let drag: { canvas: boolean; height: number; y: number } | undefined;
    grip.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const area = $<HTMLTextAreaElement>(`#${id} label textarea`);
      if (!area) return;
      event.preventDefault();
      grip.setPointerCapture(event.pointerId);
      const canvas = isCanvas();
      const bar = $(`#${id.replace(/_(neg_)?prompt$/, '')}_prompt_container`);
      drag = { canvas, height: canvas && bar ? bar.offsetHeight : area.offsetHeight, y: event.clientY };
      grip.dataset.active = '';
    });
    grip.addEventListener('pointermove', (event) => {
      if (!drag) return;
      const moved = event.clientY - drag.y;
      if (Math.abs(moved) < 2 && grip.dataset.moved === undefined) return;
      grip.dataset.moved = '';
      if (drag.canvas) heights.canvas = Math.round(Math.min(window.innerHeight * 0.6, Math.max(120, drag.height - moved)));
      else heights[id] = Math.round(Math.max(MIN, drag.height + moved));
      apply(id);
      place(id);
    });
    const stop = () => {
      if (!drag) return;
      drag = undefined;
      delete grip.dataset.active;
      delete grip.dataset.moved;
      save();
    };
    grip.addEventListener('pointerup', stop);
    grip.addEventListener('pointercancel', stop);
    grip.addEventListener('dblclick', () => {
      delete heights[isCanvas() ? 'canvas' : id];
      save();
      apply(id);
      // Gradio fits the box to its text again on its next input event
      $(`#${id} label textarea`)?.dispatchEvent(new Event('input', { bubbles: true }));
      place(id);
    });
    return grip;
  };

  const observers = new Map<string, { area: Element; observer: ResizeObserver }>();
  const step = () => {
    for (const id of BOXES) {
      const block = $(`#${id}`);
      const area = $(`#${id} label textarea`);
      if (!block || !area) continue;
      let grip = grips.get(id);
      if (!grip) {
        grip = makeGrip(id);
        grips.set(id, grip);
      }
      if (grip.parentElement !== block) block.append(grip);
      if (observers.get(id)?.area !== area) {
        observers.get(id)?.observer.disconnect();
        const observer = new ResizeObserver(() => place(id));
        observer.observe(area);
        observers.set(id, { area, observer });
      }
      apply(id);
      place(id);
    }
  };
  step();
  const timer = window.setInterval(step, 500);

  return () => {
    window.clearInterval(timer);
    for (const { observer } of observers.values()) observer.disconnect();
    for (const grip of grips.values()) grip.remove();
    for (const id of BOXES) {
      const block = $(`#${id}`);
      block?.style.removeProperty('--lobe-prompt-height');
      block?.removeAttribute('data-lobe-sized');
    }
    document.documentElement.style.removeProperty(CANVAS_COMPOSER);
    style.remove();
  };
};
