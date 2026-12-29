/**
 * Drag the lower edge of a prompt box to size it, in every layout.
 *
 * The browser's own grip is not enough here: Gradio fits the box to its text on
 * every keystroke, which undoes the size one just dragged, and in the Studio
 * layouts the box fills its column, so the grip does nothing. The size chosen
 * here is kept (per box, in this browser) until a double click on the edge
 * gives it back to the layout.
 *
 * In Portrait the two boxes stand side by side and share one height; where the
 * image over them makes the room, the edge to drag is the upper one.
 */
import { COLUMNS_WIDTH } from '@/hooks/useCompact';
import { lookEvery } from '@/scripts/pace';
import { $ } from '@/scripts/webui';

const BOXES = ['txt2img_prompt', 'txt2img_neg_prompt', 'img2img_prompt', 'img2img_neg_prompt'];
const STORE = 'lobe-prompt-heights';
const STYLE_ID = 'lobe-prompt-resize-style';
const MIN = 48;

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
html:not(.lobe-canvas, .lobe-portrait) [id$='_prompt_container'][id$='_prompt_container'] > .prompt-row:has(:is(${all})) { flex: none !important; min-height: 0 !important; }
`;
};

const readStore = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}') || {};
  } catch {
    return {};
  }
};

/** There both boxes stand in one bar, sized by the bar's own grip (studioLayout.ts). */
const isCanvas = () =>
  document.documentElement.classList.contains('lobe-canvas') && window.innerWidth >= COLUMNS_WIDTH;

/** Portrait with both boxes on one line: the other box, which gets the same height. */
const twin = (id: string) => {
  if (!document.documentElement.classList.contains('lobe-portrait')) return;
  const other = id.includes('_neg_') ? id.replace('_neg_', '_') : id.replace('_prompt', '_neg_prompt');
  const [a, b] = [$(`#${id}`), $(`#${other}`)];
  return a && b && Math.abs(a.getBoundingClientRect().left - b.getBoundingClientRect().left) > 40 ? other : undefined;
};

const growsUp = (id: string) =>
  document.documentElement.classList.contains('lobe-portrait') &&
  !!$(`#tab_${id.split('_')[0]}`)?.hasAttribute('data-lobe-prompt-up');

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
    const block = $(`#${id}`);
    if (!block) return;
    const other = twin(id);
    const height = Math.max(heights[id] || 0, (other && heights[other]) || 0);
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
    const visible = area.offsetParent !== null && !isCanvas();
    grip.style.display = visible ? '' : 'none';
    const parent = grip.offsetParent;
    if (!visible || !parent) return;
    const from = parent.getBoundingClientRect();
    const to = area.getBoundingClientRect();
    grip.style.left = `${to.left - from.left - parent.clientLeft + parent.scrollLeft}px`;
    grip.style.width = `${area.offsetWidth}px`;
    grip.style.top = `${(growsUp(id) ? to.top - 2 : to.bottom - 8) - from.top - parent.clientTop + parent.scrollTop}px`;
  };

  const makeGrip = (id: string) => {
    const grip = document.createElement('div');
    grip.className = 'lobe-prompt-grip';
    grip.title = title;
    let drag: { height: number; up: boolean; y: number } | undefined;
    grip.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const area = $<HTMLTextAreaElement>(`#${id} label textarea`);
      if (!area) return;
      event.preventDefault();
      grip.setPointerCapture(event.pointerId);
      drag = { height: area.offsetHeight, up: growsUp(id), y: event.clientY };
      grip.dataset.active = '';
    });
    grip.addEventListener('pointermove', (event) => {
      if (!drag) return;
      const moved = (event.clientY - drag.y) * (drag.up ? -1 : 1);
      if (Math.abs(moved) < 2 && grip.dataset.moved === undefined) return;
      grip.dataset.moved = '';
      heights[id] = Math.round(Math.max(MIN, drag.height + moved));
      const other = twin(id);
      if (other) {
        heights[other] = heights[id];
        apply(other);
      }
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
      const other = twin(id);
      delete heights[id];
      if (other) delete heights[other];
      save();
      apply(id);
      if (other) apply(other);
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
  const stopLooking = lookEvery(step, 500);

  return () => {
    stopLooking();
    for (const { observer } of observers.values()) observer.disconnect();
    for (const grip of grips.values()) grip.remove();
    for (const id of BOXES) {
      const block = $(`#${id}`);
      block?.style.removeProperty('--lobe-prompt-height');
      block?.removeAttribute('data-lobe-sized');
    }
    style.remove();
  };
};
