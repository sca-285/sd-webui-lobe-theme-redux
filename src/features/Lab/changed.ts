/**
 * Which settings of a generation tab are not at their defaults.
 *
 * The default of a control is what it shows once the page has settled after
 * loading: that includes the WebUI's own saved defaults (ui-config.json) and,
 * on Forge and Neo, what the UI preset (SD, XL, Flux, ...) puts there. When the
 * UI preset changes, the values it sets become the new defaults. A control the
 * page mounts later (Gradio 6: img2img, closed accordions) takes its default
 * from Gradio's own config, as the infotext may already have been pasted.
 *
 * Every kind of control is covered wherever it comes from, extensions too;
 * only multi-select dropdowns are left out, as are the prompts.
 */
import { presetValue } from '@/features/Tools/loraData';
import { $, type GenTab, setDropdown, setInputValue } from '@/scripts/webui';

type Kind = 'slider' | 'number' | 'text' | 'dropdown' | 'checkbox' | 'radio' | 'accordion';

export interface Changed {
  element: HTMLElement;
  from: string;
  key: string;
  label: string;
  /** the accordion it sits in, if any */
  section?: string;
  to: string;
}

const KINDS: [string, Kind][] = [
  ['gradio-slider', 'slider'],
  ['gradio-number', 'number'],
  ['gradio-dropdown', 'dropdown'],
  ['gradio-checkbox', 'checkbox'],
  ['gradio-radio', 'radio'],
  ['gradio-textbox', 'text'],
  ['input-accordion', 'accordion'],
];
const SELECTOR = KINDS.map(([c]) => `.${c}`).join(',');
/** ms after loading, or after the UI preset changed, in which the page itself sets defaults */
const SETTLE_START = 6000;
const SETTLE_PRESET = 3500;

const clean = (text: string | null | undefined) => (text || '').replaceAll(/\s+/g, ' ').trim();

const kindOf = (el: HTMLElement) => KINDS.find(([c]) => el.classList.contains(c))?.[1];

const accordionBox = (el: HTMLElement) => el.querySelector<HTMLInputElement>(`#${CSS.escape(el.id)}-visible-checkbox`);

const read = (el: HTMLElement, kind: Kind): string | undefined => {
  switch (kind) {
    case 'slider':
    case 'number': {
      const input = el.querySelector<HTMLInputElement>('input[type=number]') || el.querySelector<HTMLInputElement>('input');
      // 7.0 and 7 are the same
      return input && input.value !== '' ? String(Number(input.value)) : undefined;
    }
    case 'dropdown': {
      if (el.querySelector('.token, .token-remove')) return undefined;
      const input = el.querySelector<HTMLInputElement>('input');
      // open: the box holds what is being typed
      return !input || input === document.activeElement || input.getAttribute('aria-expanded') === 'true' ? undefined : clean(input.value);
    }
    case 'checkbox': {
      const input = el.querySelector<HTMLInputElement>('input[type=checkbox]');
      return input ? String(input.checked) : undefined;
    }
    case 'accordion': {
      const input = accordionBox(el);
      return input ? String(input.checked) : undefined;
    }
    case 'radio': {
      const input = el.querySelector<HTMLInputElement>('input[type=radio]:checked');
      return input ? clean(input.closest('label')?.textContent) || input.value : undefined;
    }
    case 'text': {
      return el.querySelector<HTMLInputElement | HTMLTextAreaElement>('textarea, input')?.value;
    }
  }
};

const labelOf = (el: HTMLElement, kind: Kind) => {
  if (kind === 'accordion') return clean(el.querySelector('.label-wrap > span')?.textContent) || el.id;
  if (kind === 'checkbox') return clean(el.querySelector('label')?.textContent) || el.id;
  const title = el.querySelector('[data-testid=block-info]') || el.querySelector('label > span') || el.querySelector('span');
  return clean(title?.textContent) || el.id;
};

const sectionOf = (el: HTMLElement) => {
  const parent = el.parentElement?.closest<HTMLElement>('.gradio-accordion, .input-accordion');
  return parent ? clean(parent.querySelector('.label-wrap > span')?.textContent) : undefined;
};

/** A control's first value according to Gradio itself, by element id. */
const configValue = (id: string, kind: Kind): string | undefined => {
  if (!id || kind === 'accordion') return undefined;
  const list = (window as any).gradio_config?.components as { props?: any }[] | undefined;
  const props = list?.find((c) => c.props?.elem_id === id)?.props;
  const value = props?.value;
  if (value === undefined || value === null || typeof value === 'object') return undefined;
  if (kind === 'slider' || kind === 'number') return String(Number(value));
  if (kind === 'dropdown' || kind === 'radio') {
    // choices are [label, value] pairs from Gradio 4 on
    const pair = (props.choices as unknown[] | undefined)?.find((c) => Array.isArray(c) && c[1] === value) as [string] | undefined;
    return clean(String(pair ? pair[0] : value));
  }
  return String(value);
};

/** The parameter controls of a tab, each with a key that survives a remount. */
const controls = (tab: GenTab) => {
  const root = $(`#${tab}_settings`);
  if (!root) return [];
  const seen = new Map<string, number>();
  const out: { element: HTMLElement; key: string; kind: Kind }[] = [];
  for (const element of root.querySelectorAll<HTMLElement>(SELECTOR)) {
    const kind = kindOf(element);
    // the hidden twin of an input accordion; the theme's own; the image inputs' tools
    if (!kind || element.id.endsWith('-checkbox')) continue;
    // only below the settings: the page's own root classes also start with lobe-
    const skip = element.closest('[class^="lobe-"], .hidden, .hide, .gradio-image');
    if (skip && root.contains(skip) && skip !== root) continue;
    if (kind !== 'accordion' && element.parentElement?.closest(SELECTOR.replace(',.input-accordion', ''))) continue;
    const base = `${tab}/${element.id || `${sectionOf(element) || ''}/${labelOf(element, kind)}`}`;
    const n = seen.get(base) || 0;
    seen.set(base, n + 1);
    out.push({ element, key: n ? `${base}#${n}` : base, kind });
  }
  return out;
};

const defaults = new Map<string, string>();
/** controls the user has set by hand while the page was settling */
const touched = new WeakSet<Element>();
let started = 0;
let settleUntil = 0;
let preset = '';
let watching = false;

const onInput = (event: Event) => {
  if (!event.isTrusted) return;
  const control = (event.target as Element | null)?.closest?.(SELECTOR);
  if (control) touched.add(control);
};

/** Start keeping the defaults. Runs for the life of the page: they are only seen once. */
export const watchDefaults = () => {
  if (watching) return;
  watching = true;
  started = Date.now();
  settleUntil = started + SETTLE_START;
  preset = presetValue();
  for (const type of ['input', 'change', 'click']) document.addEventListener(type, onInput, true);
};

/** The controls that are away from their defaults now. Also learns defaults: call it now and again. */
export const scanChanged = (tab: GenTab): Changed[] => {
  const now = Date.now();
  const presetNow = presetValue();
  if (presetNow !== preset) {
    preset = presetNow;
    settleUntil = now + SETTLE_PRESET;
  }
  const settling = now < settleUntil;
  const list: Changed[] = [];
  for (const { element, key, kind } of controls(tab)) {
    const value = read(element, kind);
    if (value === undefined) continue;
    const known = defaults.get(key);
    if (known === undefined) {
      defaults.set(key, settling ? value : (configValue(element.id, kind) ?? value));
    } else if (settling && value !== known && !touched.has(element)) {
      defaults.set(key, value);
    }
    const from = defaults.get(key)!;
    if (from !== value) list.push({ element, from, key, label: labelOf(element, kind), section: sectionOf(element), to: value });
  }
  return list;
};

/** While the UI preset is setting values, what was touched before no longer counts as chosen. */
export const isSettling = () => Date.now() < settleUntil;

/** Put one control back. */
export const resetControl = async({ element, from }: Changed) => {
  switch (kindOf(element)) {
    case 'slider':
    case 'number': {
      const input = element.querySelector<HTMLInputElement>('input[type=number]') || element.querySelector<HTMLInputElement>('input');
      setInputValue(input, from);
      input?.dispatchEvent(new Event('change', { bubbles: true }));
      break;
    }
    case 'text': {
      setInputValue(element.querySelector<HTMLInputElement | HTMLTextAreaElement>('textarea, input'), from);
      break;
    }
    case 'checkbox': {
      element.querySelector<HTMLInputElement>('input[type=checkbox]')?.click();
      break;
    }
    case 'accordion': {
      accordionBox(element)?.click();
      break;
    }
    case 'radio': {
      const option = [...element.querySelectorAll('label')].find((l) => clean(l.textContent) === from);
      option?.querySelector('input')?.click();
      break;
    }
    case 'dropdown': {
      await setDropdown(element, from);
      break;
    }
  }
};

const DOT = 'lobe-changed-dot';

export const CHANGED_CSS = `
[data-lobe-changed] { position: relative; }
/* room for the dot in front of the label */
[data-lobe-changed] [data-testid='block-info'] { padding-inline-start: 13px !important; }
.${DOT} { position: absolute !important; z-index: 5; top: var(--lobe-dot-top, 2px); left: var(--lobe-dot-left, -3px); width: 16px !important; min-width: 0 !important; height: 16px !important; margin: 0 !important; padding: 0 !important;
  cursor: pointer; background: transparent !important; border: 0 !important; box-shadow: none !important; }
.${DOT}::before { content: ''; position: absolute; inset: 4px; background: var(--lobe-changed, #1677ff); border-radius: 50%; transition: transform 150ms; }
.${DOT}:hover::before { transform: scale(1.5); }
.label-wrap > span[data-lobe-changed-inside]::after { content: attr(data-lobe-changed-inside); display: inline-block; min-width: 16px; margin-inline-start: 8px; padding: 0 5px;
  font-size: 11px; font-weight: 600; line-height: 16px; text-align: center; color: var(--lobe-changed, #1677ff); border: 1px solid var(--lobe-changed, #1677ff); border-radius: 9px; }
`;

/** The dots next to changed controls, and how many a section holds on its title. */
export const drawDots = (tab: GenTab, list: Changed[], title: (c: Changed) => string) => {
  const root = $(`#${tab}_settings`);
  if (!root) return;
  const now = new Map(list.map((c) => [c.element, c]));
  for (const el of root.querySelectorAll<HTMLElement>('[data-lobe-changed]')) {
    if (now.has(el)) continue;
    delete el.dataset.lobeChanged;
    el.querySelector(`:scope > .${DOT}`)?.remove();
  }
  const inside = new Map<Element, number>();
  for (const c of list) {
    for (let p = c.element.parentElement?.closest('.gradio-accordion, .input-accordion'); p; p = p.parentElement?.closest('.gradio-accordion, .input-accordion')) {
      inside.set(p, (inside.get(p) || 0) + 1);
    }
    if (c.element.classList.contains('input-accordion')) {
      inside.set(c.element, (inside.get(c.element) || 0) + 1);
      continue;
    }
    c.element.dataset.lobeChanged = '';
    let dot = c.element.querySelector<HTMLButtonElement>(`:scope > .${DOT}`);
    if (!dot) {
      dot = document.createElement('button');
      dot.type = 'button';
      dot.className = DOT;
      c.element.append(dot);
    }
    // level with the label, whatever the host's padding; after a checkbox, which has none in front
    const label = c.element.querySelector<HTMLElement>('[data-testid=block-info]');
    const box = c.element.getBoundingClientRect();
    if (box.width) {
      const at = (label || c.element.querySelector<HTMLElement>('label') || c.element).getBoundingClientRect();
      const text = label ? undefined : c.element.querySelector<HTMLElement>('label > span')?.getBoundingClientRect();
      const line = label ? Number.parseFloat(getComputedStyle(label).lineHeight) || 20 : at.height;
      dot.style.setProperty('--lobe-dot-top', `${Math.round(at.top - box.top + line / 2 - 8)}px`);
      dot.style.setProperty('--lobe-dot-left', `${Math.round(text ? text.right - box.left + 4 : at.left - box.left - 4)}px`);
    }
    dot.title = title(c);
    dot.setAttribute('aria-label', dot.title);
    dot.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      resetControl(c);
    };
  }
  for (const label of root.querySelectorAll<HTMLElement>('.label-wrap > span:first-child')) {
    const count = inside.get(label.closest('.gradio-accordion, .input-accordion')!);
    if (count) label.dataset.lobeChangedInside = String(count);
    else if (label.dataset.lobeChangedInside) delete label.dataset.lobeChangedInside;
  }
};

/** Open what hides a control, bring it into view and mark it for a moment. */
export const revealControl = (element: HTMLElement) => {
  for (let p = element.parentElement?.closest<HTMLElement>('.gradio-accordion, .input-accordion'); p; p = p.parentElement?.closest<HTMLElement>('.gradio-accordion, .input-accordion')) {
    const label = p.querySelector<HTMLElement>('.label-wrap');
    // clicking the title of an input accordion would also switch it on
    if (label && !label.classList.contains('open') && !p.classList.contains('input-accordion')) label.click();
  }
  setTimeout(() => {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    element.animate([{ boxShadow: '0 0 0 2px var(--lobe-changed, #1677ff)' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1600, easing: 'ease-out' });
  }, 80);
};
