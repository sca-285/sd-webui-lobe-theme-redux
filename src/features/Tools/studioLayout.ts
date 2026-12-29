/**
 * The Studio layouts of txt2img and img2img: a column of controls and the
 * result side by side, each as tall as the window, instead of the prompt
 * across the top with the settings and the result under it.
 *
 * The controls column shows one thing at a time, chosen at its top:
 *   Prompt       the prompt and negative prompt, with their tools and styles
 *   Parameters   sampler, size, seed, Hires. fix... (and img2img's image)
 *   Extensions   the extensions' blocks (ADetailer, ControlNet...) and scripts
 * Generate stays in view in all three.
 *
 * Only the layout changes: the WebUI's own blocks are laid out with a CSS grid
 * (their wrappers become `display: contents`); nothing is moved or rebuilt,
 * so every extension finds its elements where it expects them. The one thing
 * added is the switcher at the top of the column.
 *
 * Workbench, on windows wider than 1600 px (narrower ones get Studio), shows
 * three columns, so nothing has to be switched to write the prompt:
 *   txt2img   Prompt | Parameters or Extensions | Result
 *   img2img   Input image | Prompt over Parameters or Extensions | Result
 * The img2img input (#mode_img2img) lives inside the settings column; it is
 * not moved out of it, only positioned over the first column (its ancestors
 * up to the tab are made static so the tab is what it is placed against, and
 * the settings column does not clip or scroll it).
 *
 * Canvas puts the result in the middle of the window, as large as it gets, and
 * the prompt in a composer bar along the bottom with Generate beside it and the
 * Lab's tools over it; one edge sizes the whole bar. The parameters live in a
 * drawer on the left that folds away to a thin strip.
 *
 * Portrait is one column in the middle: the result, the two prompts side by
 * side under it, then Generate, all on the first screen; the generation info
 * and the parameters below; the page scrolls.
 */
import { PanelLeft, PenLine, Puzzle, SlidersHorizontal } from 'lucide-static';

import { COLUMNS_WIDTH, COMPACT_QUERY } from '@/hooks/useCompact';
import { lookEvery } from '@/scripts/pace';
import { $ } from '@/scripts/webui';

export interface StudioText {
  drawer: string;
  extensions: string;
  parameters: string;
  prompt: string;
  resize: string;
}

type Panel = 'prompt' | 'params' | 'ext';

const STYLE_ID = 'lobe-studio-style';
const STORE = 'lobe-studio-panel';
const HTML_CLASS = 'lobe-studio';
const MIRROR_CLASS = 'lobe-studio-mirror';
const WORKBENCH_CLASS = 'lobe-workbench';
const CANVAS_CLASS = 'lobe-canvas';
const PORTRAIT_CLASS = 'lobe-portrait';
/** a phone on its side: the page scrolls, the image stays beside the controls */
const SHORT_CLASS = 'lobe-short';
const DRAWER_STORE = 'lobe-canvas-drawer';
/** height of Canvas's composer bar, until its edge is dragged */
const COMPOSER = 'var(--lobe-canvas-composer, clamp(170px, 22vh, 260px))';
const COMPOSER_STORE = 'lobe-canvas-composer';
const COMPOSER_MIN = 130;
/** widest Portrait column: a 1024 px image at full size, with its frame */
const PORTRAIT_WIDTH = 960;
/** the prompts of Portrait, until they are dragged: long texts scroll in them, the image keeps its place */
const PORTRAIT_PROMPT = 'clamp(96px, 13vh, 190px)';
/** Workbench needs room for three columns; below this, the Studio layout. */
export const WORKBENCH_MIN_WIDTH = 1601;
const TABS = ['txt2img', 'img2img'] as const;

const workbenchCss = (tab: (typeof TABS)[number]) => {
  const wb = `html.${WORKBENCH_CLASS} #tab_${tab}:not([style*="display: none"])`;
  // [data-lobe-panel] gives these the weight of the Studio rules that hide a panel, and they come later
  const any = `${wb}[data-lobe-panel]`;
  const common = `
${wb} { position: relative; grid-template-rows: auto auto auto minmax(0, 1fr); }
${wb} .lobe-studio-switch > button[data-panel="prompt"] { display: none !important; }
/* the prompt is always in view: the switch only chooses Parameters or Extensions */
${any} #${tab}_settings { display: flex !important; }
${any} #${tab}_prompt_container { display: flex !important; }
${any} :is(#${tab}_tools, #${tab}_styles_row) { display: flex !important; }
${wb}[data-lobe-panel="prompt"] #${tab}_script_container { display: none !important; }
${wb} #${tab}_results { grid-column: 3; grid-row: 1 / span 4; }`;
  const layout =
    tab === 'txt2img' ?
      `
${wb} { grid-template-columns: minmax(300px, calc(var(--lobe-studio-left, 36%) * 0.78)) minmax(340px, 1fr) minmax(0, 38%); }
/* Generate spans two rows so the switch beside it keeps its own height */
${wb} #${tab}_actions_column { grid-column: 1; grid-row: 1 / span 2; }
${wb} #${tab}_prompt_container { grid-column: 1; grid-row: 3 / span 2; }
${wb} .lobe-studio-switch { grid-column: 2; grid-row: 1; }
${wb} #${tab}_settings { grid-column: 2; grid-row: 2 / span 3; }` :
      `
${wb} { grid-template-columns: calc(var(--lobe-studio-left, 36%) * 0.83) minmax(340px, 1fr) minmax(0, 36%); }
${wb} .lobe-studio-switch { grid-column: 2; grid-row: 1; }
${wb} #${tab}_actions_column { grid-column: 2; grid-row: 2; }
${wb} #${tab}_prompt_container { grid-column: 2; grid-row: 3; flex: none; max-height: 40vh; }
${wb} #${tab}_prompt_container > .prompt-row { flex: 1 1 auto; min-height: 90px; }
${wb} #${tab}_settings { grid-column: 2; grid-row: 4; }
/* the input image over the first column: placed against the tab, not clipped or scrolled by the settings */
${wb} :has(#mode_img2img) { position: static !important; transform: none !important; contain: none !important; }
${any} #${tab}_settings > #mode_img2img {
  position: absolute !important; inset-block: 0; inset-inline-start: 0; z-index: 1;
  display: flex !important; flex-direction: column;
  width: calc(var(--lobe-studio-left, 36%) * 0.83); margin: 0 !important; overflow: hidden auto; padding-inline-end: 2px;
}`;
  return `@media (min-width: ${WORKBENCH_MIN_WIDTH}px) {${common}${layout}
}`;
};

/** Canvas and Portrait show the prompt all the time: the switch chooses Parameters or Extensions. */
const promptAlwaysCss = (cls: string, tab: string) => {
  const sel = `html.${cls} #tab_${tab}:not([style*="display: none"])`;
  const any = `${sel}[data-lobe-panel]`;
  return `
${sel} .lobe-studio-switch > button[data-panel="prompt"] { display: none !important; }
${any} #${tab}_settings { display: flex !important; }
${any} #${tab}_prompt_container { display: flex !important; }
${any} :is(#${tab}_tools, #${tab}_styles_row) { display: flex !important; }
${sel}[data-lobe-panel="prompt"] #${tab}_script_container { display: none !important; }`;
};

const canvasCss = (tab: (typeof TABS)[number]) => {
  const cv = `html.${CANVAS_CLASS} #tab_${tab}:not([style*="display: none"])`;
  // stronger than the prompt boxes' own size, which is for the other layouts
  const box = `${cv} #${tab}_prompt_container#${tab}_prompt_container`;
  return `@media (min-width: ${COLUMNS_WIDTH}px) {${promptAlwaysCss(CANVAS_CLASS, tab)}
${cv} {
  grid-template-columns: minmax(300px, calc(var(--lobe-studio-left, 36%) * 0.8)) minmax(0, 1fr) minmax(236px, 16%);
  grid-template-rows: auto minmax(0, 1fr) auto auto ${COMPOSER};
}
${cv} .lobe-studio-switch { grid-column: 1; grid-row: 1; }
${cv} #${tab}_settings { grid-column: 1; grid-row: 2 / span 4; }
/* Neo makes the results sticky 80 px down the page: here they have their own place */
${cv} #${tab}_results { grid-column: 2 / span 2; grid-row: 1 / span 2; position: relative !important; top: auto !important; }
/* the image and its buttons fill the space above the bar, whatever its height */
${cv} #${tab}_gallery { height: max(240px, calc(var(--lobe-result-h, 600px) - 92px)) !important; }
/* the edge of the bar: across all of it, and easy to grab */
${cv} .lobe-composer-grip { grid-column: 2 / span 2; grid-row: 3; display: flex; margin-block: -4px; }
${cv} .lobe-lab-row { grid-column: 2 / span 2; grid-row: 4; min-width: 0; }
${cv} .lobe-lab-row > * { margin-top: 0 !important; }
${cv} #${tab}_prompt_container {
  grid-column: 2; grid-row: 5; flex-direction: row !important; gap: 10px !important; padding: 0 !important;
  background: none; border: 0; box-shadow: none; overflow: visible !important;
}
/* the prompt is the longer text: twice the room of the negative one */
${cv} #${tab}_prompt_container > .prompt-row { flex: 1 1 0 !important; min-width: 0; min-height: 0 !important; height: 100% !important; overflow: visible; }
${cv} #${tab}_prompt_container > #${tab}_prompt_row { flex-grow: 2 !important; }
${box} > .prompt-row :is(.form, .block, label, .input-container):not(.token-counter, .token-counter *) { height: 100% !important; }
${box} > .prompt-row label textarea { height: 100% !important; min-height: 0 !important; max-height: none !important; padding-bottom: 26px !important; }
/* the counters: in the lower corner, clear of the text's first line */
${cv} #${tab}_prompt_container > .prompt-row:not(:has(.lobe-sections:not([hidden]))) .token-counter { top: auto !important; bottom: 5px !important; right: 8px !important; margin: 0 !important; }
/* no room for two boxes side by side: the negative prompt goes under the prompt */
${cv}[data-lobe-narrow] #${tab}_prompt_container { flex-direction: column !important; gap: 8px !important; }
${cv}[data-lobe-narrow] #${tab}_prompt_container > .prompt-row { width: 100% !important; height: auto !important; }
${cv} #image_buttons_${tab}, ${cv} #image_buttons_${tab} > .form { flex-wrap: nowrap !important; }
${cv} #image_buttons_${tab} button { flex: 1 1 0 !important; min-width: 28px !important; }
/* sections are longer than the bar: they scroll in it */
${cv} #${tab}_prompt_container > .prompt-row:has(.lobe-sections:not([hidden])) { overflow: hidden auto; }
${cv} #${tab}_actions_column { grid-column: 3; grid-row: 5; align-self: stretch; flex-wrap: nowrap !important; overflow: hidden auto; min-height: 0; gap: 8px !important; }
${cv} #${tab}_actions_column > * { flex: none !important; }
/* the drawer folded: a thin strip with the button that opens it again */
${cv}[data-lobe-drawer="closed"] { grid-template-columns: 44px minmax(0, 1fr) minmax(236px, 16%); }
${cv}[data-lobe-drawer="closed"] #${tab}_settings { display: none !important; }
${cv}[data-lobe-drawer="closed"] .lobe-studio-switch { flex-direction: column; grid-row: 1 / span 5; align-self: start; }
${cv}[data-lobe-drawer="closed"] .lobe-studio-switch > button:not(.lobe-drawer-toggle) { display: none !important; }
}
html.${CANVAS_CLASS} .lobe-studio-switch > .lobe-drawer-toggle { display: inline-flex; flex: none; padding: 0 8px; }`;
};

/**
 * Portrait: a column no wider than an image needs, in the middle. The image,
 * the prompts under it and Generate share the first screen, whatever its
 * height; the parameters come below, in two columns where there is room.
 * The generation info is long and comes only with an image: it is placed under
 * Generate, so that the prompts stay where they are. It is a part of the
 * result's block, so it is positioned, with its room kept over the parameters.
 */
const portraitCss = (tab: (typeof TABS)[number]) => {
  const pt = `html.${PORTRAIT_CLASS} #tab_${tab}:not([style*="display: none"])`;
  return `${promptAlwaysCss(PORTRAIT_CLASS, tab)}
${pt} {
  display: grid !important; grid-template-columns: minmax(0, 1fr) minmax(0, ${PORTRAIT_WIDTH}px) minmax(0, 1fr) !important;
  grid-template-rows: none !important; grid-auto-rows: auto; height: auto !important;
  row-gap: 10px; padding: 14px 0 32px !important;
}
${pt} > :is(.gap, .column), ${pt} > :is(.gap, .column) > #${tab}_toprow,
${pt} > #${tab}_render, ${pt} > #${tab}_render > :is(.gap, .column), ${pt} > #${tab}_render > :is(.gap, .column) > .gradio-row {
  display: contents !important;
}
${pt} #${tab}_render > :is(.gap, .column) > .gradio-row > .resize-handle { display: none !important; }
${pt} :is(#${tab}_prompt_container, #${tab}_actions_column, #${tab}_results, .lobe-studio-switch, .lobe-lab-row, #${tab}_settings) {
  grid-column: 2 !important; min-width: 0 !important; max-width: none !important; width: auto !important; margin: 0 !important;
  height: auto !important; overflow: visible !important;
}
${pt} #${tab}_results { grid-row: 1 !important; position: relative !important; top: auto !important; display: flex !important; flex-direction: column; }
${pt} #${tab}_results_panel { position: relative !important; overflow: visible !important; }
/* what the window leaves over the prompts: measured, see measure() */
${pt} #${tab}_gallery { height: var(--lobe-gallery-h, 420px) !important; min-height: 0 !important; }
${pt} #${tab}_gallery_container, ${pt} #${tab}_gallery_container :not(#${tab}_gallery *):has(#${tab}_gallery), ${pt} #${tab}_gallery > * { min-height: 0 !important; }
${pt} #${tab}_results_panel > :has(#html_info_${tab}) {
  position: absolute !important; inset-inline: 0; top: calc(100% + var(--lobe-below, 220px) + 10px + var(--lobe-dock-h, 0px)); width: auto !important; margin: 0 !important;
}
/* Impact ADetailer's comparer is as tall as another image: under Generate too, or the prompts leave the screen */
${pt} #${tab}_results_panel #iad-dock:not([style*="display: none"]) {
  position: absolute !important; inset-inline: 0; top: calc(100% + var(--lobe-below, 220px) + 10px); margin: 0 auto !important;
}
${pt} :is(#${tab}_gallery_container, #${tab}_gallery_container :not(#${tab}_gallery, #${tab}_gallery *, #iad-dock, #iad-dock *)) { position: static !important; overflow: visible !important; }
${pt} #${tab}_prompt_container {
  grid-row: 2 !important; display: flex !important; flex-flow: row wrap !important; align-items: flex-start !important;
  gap: 10px !important; padding: 0 !important;
}
/* side by side and equal; one under the other on a phone */
${pt} #${tab}_prompt_container > .prompt-row { flex: 1 1 280px !important; width: auto !important; min-width: 0 !important; min-height: 0 !important; margin: 0 !important; }
${pt} #${tab}_prompt_container > .prompt-row :is(.form, .block):not(.token-counter, .token-counter *) { min-height: 0 !important; }
${pt} #${tab}_prompt_container > .prompt-row label textarea { height: ${PORTRAIT_PROMPT} !important; min-height: 0 !important; max-height: none !important; }
/* Generate, the prompt's tools and the styles on one line, or two on a phone */
${pt} #${tab}_actions_column { grid-row: 3 !important; display: flex !important; flex-flow: row wrap !important; align-items: center !important; gap: 8px !important; }
${pt} #${tab}_generate_box { flex: 1 1 220px !important; width: auto !important; min-width: 0 !important; margin: 0 !important; }
${pt} #${tab}_tools { flex: 0 0 auto !important; width: auto !important; min-width: 0 !important; margin: 0 !important; }
${pt} #${tab}_styles_row { flex: 1 1 200px !important; width: auto !important; min-width: 0 !important; margin: 0 !important; }
${pt} .lobe-lab-row { grid-row: 4 !important; }
${pt} .lobe-lab-row > * { margin-top: 0 !important; }
${pt} #image_buttons_${tab}, ${pt} #image_buttons_${tab} > .form { flex-wrap: nowrap !important; }
${pt} #image_buttons_${tab} button { flex: 1 1 0 !important; min-width: 28px !important; }
${pt} .lobe-studio-switch { grid-row: 5 !important; }
/* the room of the generation info; the id again: stronger than the margins above */
${pt}#tab_${tab} .lobe-studio-switch { margin-top: var(--lobe-info-h, 0px) !important; }
${pt} #${tab}_settings {
  grid-row: 6 !important; display: grid !important; gap: 10px !important; align-items: start;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); grid-auto-flow: row dense;
}
${pt} #${tab}_settings > * { width: 100% !important; min-width: 0 !important; margin: 0 !important; }
/* a block that is open, or holds other blocks, gets the whole width */
${pt} #${tab}_settings > :is(#${tab}_script_container, #mode_img2img, .tabs, [id$="_override_settings_row"]) { grid-column: 1 / -1; }
${pt} .lobe-drawer-toggle { display: none !important; }`;
};

/**
 * A phone on its side, whatever the layout: the controls scroll with the page on
 * one half, prompt first, and the image keeps the other half, in view all the time.
 */
const shortCss = (tab: (typeof TABS)[number]) => {
  const sh = `html.${SHORT_CLASS} #tab_${tab}#tab_${tab}:not([style*="display: none"])`;
  // under the header, which is all that stays when the page scrolls (reForge's preset bar goes)
  const view = 'calc(100vh - 64px - var(--lobe-bar, 0px) - 16px)';
  return `
${sh} {
  display: grid !important; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: auto; grid-auto-rows: auto;
  align-items: start; gap: 8px 12px; height: auto; padding: 8px 0 !important;
}
${sh} > :is(.gap, .column), ${sh} > :is(.gap, .column) > #${tab}_toprow,
${sh} > #${tab}_render, ${sh} > #${tab}_render > :is(.gap, .column), ${sh} > #${tab}_render > :is(.gap, .column) > .gradio-row { display: contents !important; }
${sh} .lobe-studio-switch { grid-column: 1; grid-row: 1; }
${sh} #${tab}_prompt_container, ${sh} #${tab}_settings {
  grid-column: 1; grid-row: 2; min-width: 0 !important; max-width: none !important; margin: 0 !important; padding: 0 !important;
  height: auto !important; overflow: visible !important; flex-wrap: nowrap !important;
}
${sh} #${tab}_prompt_container { gap: 8px; }
${sh} #${tab}_prompt_container > .prompt-row { flex: none !important; min-height: 0 !important; }
${sh} #${tab}_prompt_container > .prompt-row :is(.form, .block, label, .input-container):not(.token-counter, .token-counter *) { height: auto; min-height: 0 !important; }
${sh} #${tab}_prompt_container > .prompt-row label textarea { height: 72px !important; min-height: 0 !important; }
${sh} #${tab}_actions_column { grid-column: 1; grid-row: 3; min-width: 0 !important; max-width: none !important; margin: 0 !important; }
${sh} #${tab}_results {
  grid-column: 2; grid-row: 1 / span 4; min-width: 0 !important; max-width: none !important; margin: 0 !important; overflow: hidden auto;
  position: sticky !important; top: 72px !important; height: ${view}; max-height: ${view};
}
${sh} #${tab}_gallery_container { min-height: 0 !important; }
${sh} #${tab}_gallery { height: calc(100vh - 64px - var(--lobe-bar, 0px) - 48px) !important; min-height: 0 !important; }
html.${SHORT_CLASS}.${MIRROR_CLASS} #tab_${tab}#tab_${tab} :is(.lobe-studio-switch, #${tab}_prompt_container, #${tab}_settings, #${tab}_actions_column) { grid-column: 2; }
html.${SHORT_CLASS}.${MIRROR_CLASS} #tab_${tab}#tab_${tab} #${tab}_results { grid-column: 1; }
${sh}[data-lobe-panel="prompt"] #${tab}_settings { display: none !important; }
${sh}:not([data-lobe-panel="prompt"]) :is(#${tab}_prompt_container, #${tab}_tools, #${tab}_styles_row) { display: none !important; }
${sh}[data-lobe-panel="params"] #${tab}_script_container { display: none !important; }
${sh}[data-lobe-panel="ext"] #${tab}_settings > :not(#${tab}_script_container) { display: none !important; }`;
};

const css = () => {
  const rules: string[] = [];
  for (const tab of TABS) {
    const root = `html.${HTML_CLASS} #tab_${tab}:not([style*="display: none"])`;
    rules.push(`@media (min-width: ${COLUMNS_WIDTH}px) {
${root} {
  display: grid !important;
  grid-template-columns: minmax(340px, var(--lobe-studio-left, 36%)) minmax(0, 1fr);
  grid-template-rows: auto auto minmax(0, 1fr);
  column-gap: var(--lobe-layout-gap, 16px); row-gap: calc(var(--lobe-layout-gap, 16px) * 0.625);
  height: calc(100vh - 32px - var(--lobe-tab-top, 0px) - var(--lobe-statusbar-h, 0px) - var(--lobe-bar, 0px)); min-height: 0; padding: 0 !important;
}
html.${MIRROR_CLASS} #tab_${tab}:not([style*="display: none"]) {
  grid-template-columns: minmax(0, 1fr) minmax(340px, var(--lobe-studio-left, 36%));
}
${root} > :is(.gap, .column), ${root} > :is(.gap, .column) > #${tab}_toprow,
${root} > #${tab}_render, ${root} > #${tab}_render > :is(.gap, .column), ${root} > #${tab}_render > :is(.gap, .column) > .gradio-row {
  display: contents !important;
}
${root} .lobe-studio-switch { grid-column: 1; grid-row: 1; }
${root} #${tab}_actions_column { grid-column: 1; grid-row: 2; min-width: 0 !important; max-width: none !important; margin: 0 !important; }
${root} #${tab}_prompt_container, ${root} #${tab}_settings {
  grid-column: 1; grid-row: 3; min-width: 0 !important; min-height: 0; overflow: hidden auto; max-width: none !important;
  margin: 0 !important; padding-inline-end: 4px; flex-wrap: nowrap !important;
}
${root} #${tab}_settings > * { flex-shrink: 0 !important; }
${root} #${tab}_prompt_container { display: flex !important; flex-direction: column; gap: 14px; padding-top: 12px !important; }
${root} #${tab}_prompt_container > .prompt-row { flex: 1 1 0; min-height: 120px; }
/* Gradio 6 wraps the textarea in .input-container, which must fill the label too */
${root} #${tab}_prompt_container > .prompt-row :is(.form, .block, label, .input-container, .lobe-sections):not(.token-counter, .token-counter *) { height: 100%; }
/* the WebUI's token counters float in the prompt's corner: their own size, not the prompt's */
${root} #${tab}_prompt_container .token-counter, ${root} #${tab}_prompt_container .token-counter * { height: auto !important; min-height: 0 !important; }
${root} #${tab}_prompt_container > .prompt-row textarea { height: 100% !important; max-height: none !important; }
/* prompt sections: one box per section, each as tall as it needs; the row grows with them and the
   column scrolls, instead of the boxes squeezed into (and spilling out of) the one prompt's height */
${root} #${tab}_prompt_container > .prompt-row:has(.lobe-sections:not([hidden])) { flex: none; min-height: 0; }
${root} #${tab}_prompt_container > .prompt-row:has(.lobe-sections:not([hidden])) :is(.form, .block, label, .input-container, .lobe-sections):not(.token-counter, .token-counter *) { height: auto; }
${root} #${tab}_prompt_container > .prompt-row .lobe-section textarea { height: auto !important; min-height: 64px; }
${root} #${tab}_render > :is(.gap, .column) > .gradio-row > .resize-handle { display: none !important; }
${root} #${tab}_results {
  grid-column: 2; grid-row: 1 / span 3; min-width: 0 !important; min-height: 0; max-width: none !important;
  display: flex !important; flex-direction: column; overflow: hidden auto; margin: 0 !important;
}
html.${MIRROR_CLASS} #tab_${tab}:not([style*="display: none"]) :is(.lobe-studio-switch, #${tab}_actions_column, #${tab}_prompt_container, #${tab}_settings) { grid-column: 2; }
html.${MIRROR_CLASS} #tab_${tab}:not([style*="display: none"]) #${tab}_results { grid-column: 1; }
/* the image fills the column; the generation info, the Impact ADetailer comparer and anything else
   under the gallery come after it, and the column scrolls. Nothing may squeeze the gallery. */
${root} #${tab}_results > .panel, ${root} #${tab}_results_panel { flex: none !important; display: flex !important; flex-direction: column; min-height: 100%; }
${root} #${tab}_results_panel > * { flex-shrink: 0 !important; }
${root} #${tab}_gallery_container { flex: none !important; height: auto !important; min-height: 0; }
${root} #${tab}_gallery { flex: none !important; height: max(320px, calc(100vh - 72px - var(--lobe-tab-top, 0px) - var(--lobe-statusbar-h, 0px) - var(--lobe-bar, 0px))) !important; }
/* the image's buttons stay in view when something long comes after the image, such as Impact
   ADetailer's comparer: other extensions add theirs to this row too */
${root} #${tab}_results_panel > #image_buttons_${tab} {
  position: sticky !important; bottom: 0; z-index: 20; padding-block: 8px !important; border-radius: 8px;
  background: var(--block-background-fill, var(--background-fill-primary)) !important;
}
${root} #${tab}_gallery_container:has(#iad-dock:not([style*="display: none"])) #${tab}_gallery { height: max(280px, 52vh) !important; }

/* one panel at a time */
${root}[data-lobe-panel="prompt"] #${tab}_settings { display: none !important; }
${root}:is([data-lobe-panel="params"], [data-lobe-panel="ext"]) #${tab}_prompt_container,
${root}:is([data-lobe-panel="params"], [data-lobe-panel="ext"]) :is(#${tab}_tools, #${tab}_styles_row) { display: none !important; }
${root}[data-lobe-panel="params"] #${tab}_script_container { display: none !important; }
${root}[data-lobe-panel="ext"] #${tab}_settings > :not(#${tab}_script_container) { display: none !important; }
}`, workbenchCss(tab), canvasCss(tab), portraitCss(tab), shortCss(tab));
  }
  rules.push(`
.lobe-studio-switch {
  display: flex; gap: 4px; padding: 4px; border-radius: 10px;
  background: var(--background-fill-secondary, rgba(128,128,128,0.08));
  border: 1px solid var(--border-color-primary);
}
.lobe-studio-switch > button {
  flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  min-height: 34px; padding: 0 10px; cursor: pointer; font-size: 13px; font-weight: 500;
  color: var(--body-text-color-subdued); background: transparent; border: none; border-radius: 7px;
}
.lobe-studio-switch > button:hover { color: var(--body-text-color); background: var(--background-fill-primary, rgba(128,128,128,0.12)); }
.lobe-studio-switch > button[aria-pressed="true"] {
  color: var(--button-primary-text-color, #fff); background: var(--button-primary-background-fill, var(--color-accent));
}
.lobe-composer-grip { display: none; height: 14px; align-items: center; justify-content: center; cursor: ns-resize; touch-action: none; }
.lobe-composer-grip::after {
  content: ''; width: 72px; height: 4px; border-radius: 2px;
  background: var(--body-text-color-subdued); opacity: 0.45; transition: opacity 0.15s, width 0.15s;
}
.lobe-composer-grip:is(:hover, [data-active])::after { opacity: 1; width: 140px; }
.lobe-studio-switch svg { width: 16px; height: 16px; flex: none; }
.lobe-studio-switch > .lobe-drawer-toggle { display: none; }
/* where the page has no frame around it: clear of the screen's edges */
@media ${COMPACT_QUERY} {
  ${TABS.map((tab) => `html:is(.${HTML_CLASS}, .${PORTRAIT_CLASS}, .${SHORT_CLASS}) #tab_${tab}#tab_${tab}#tab_${tab}:not([style*="display: none"])`).join(', ')} { padding-inline: 10px !important; }
}
/* phones held upright: the usual layout, without the switcher (Portrait keeps it: it is one column anyway) */
@media (max-width: ${COLUMNS_WIDTH - 1}px) { html:not(.${PORTRAIT_CLASS}, .${SHORT_CLASS}) .lobe-studio-switch { display: none !important; } }
`);
  return rules.join('\n');
};

const readStore = (): Record<string, Panel> => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}') || {};
  } catch {
    return {};
  }
};

const icon = (svg: string) => svg.replace(/width="24"/, 'width="16"').replace(/height="24"/, 'height="16"');

export const startStudioLayout = (options: {
  canvas?: boolean;
  mirror: boolean;
  portrait?: boolean;
  short?: boolean;
  text: StudioText;
  workbench?: boolean;
}) => {
  const { canvas = false, mirror, portrait = false, short = false, text, workbench = false } = options;
  const root = document.documentElement;
  // Portrait has its own grid: not the Studio one under it
  root.classList.toggle(HTML_CLASS, !portrait);
  root.classList.toggle(MIRROR_CLASS, mirror && !workbench);
  root.classList.toggle(WORKBENCH_CLASS, workbench);
  root.classList.toggle(CANVAS_CLASS, canvas);
  root.classList.toggle(PORTRAIT_CLASS, portrait);
  root.classList.toggle(SHORT_CLASS, short);
  const promptAlways = canvas || portrait;
  // Workbench shows the prompt beside the parameters: its switch has no Prompt button while it is wide
  const wide = window.matchMedia(`(min-width: ${WORKBENCH_MIN_WIDTH}px)`);
  const setters = new Map<string, (_panel: Panel) => void>();
  const fitPanels = () => {
    if (!promptAlways && (!workbench || !wide.matches)) return;
    for (const [tab, set] of setters) if ($(`#tab_${tab}`)?.dataset.lobePanel === 'prompt') set('params');
  };
  wide.addEventListener('change', fitPanels);
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css();
    document.head.append(style);
  }

  // the space the result has: over the prompts in Portrait, over the bar in Canvas; the rest is CSS
  let watch: ResizeObserver | undefined;
  const measure = () => {
    for (const tab of TABS) {
      const tabRoot = $(`#tab_${tab}`);
      const results = $(`#${tab}_results`);
      if (!tabRoot || !results?.offsetHeight) continue;
      const box = tabRoot.getBoundingClientRect();
      const values: Record<string, number> = {
        // what stands above the tab (reForge's preset bar)
        '--lobe-tab-top': Math.max(0, Math.round(box.top + window.scrollY)),
      };
      if (canvas) values['--lobe-result-h'] = results.clientHeight;
      if (portrait) {
        const gallery = $(`#${tab}_gallery`);
        const panel = $(`#${tab}_results_panel`);
        const lab = $(`#tab_${tab} .lobe-lab-row`);
        const last = lab?.offsetHeight ? lab : $(`#${tab}_actions_column`);
        if (gallery && panel && last) {
          const frame = panel.getBoundingClientRect();
          const below = last.getBoundingClientRect().bottom - frame.bottom;
          // the block without its image: the buttons, a progress bar, the Impact ADetailer comparer
          const around = panel.offsetHeight - gallery.offsetHeight;
          // 14 over the block, 66 for the Parameters switch under it
          const status = Number.parseFloat(getComputedStyle(root).getPropertyValue('--lobe-statusbar-h')) || 0;
          const room = window.innerHeight - values['--lobe-tab-top'] - 14 - around - below - 66 - status;
          const most = results.clientWidth * 1.35;
          // a phone scrolls anyway: there the image keeps a good part of the screen
          const least = window.innerWidth > 1000 ? 320 : Math.min(window.innerHeight * 0.55, most);
          const info = document.querySelector<HTMLElement>(`#${tab}_results_panel > :has(#html_info_${tab})`);
          values['--lobe-below'] = Math.round(below);
          values['--lobe-gallery-h'] = Math.round(Math.max(least, Math.min(room, most)));
          const dock = panel.querySelector<HTMLElement>('#iad-dock');
          values['--lobe-dock-h'] = dock?.offsetHeight ? dock.offsetHeight + 10 : 0;
          values['--lobe-info-h'] = (info?.offsetHeight ? info.offsetHeight + 10 : 0) + values['--lobe-dock-h'];
          if (dock) watch?.observe(dock);
          // the image gives the prompts their room: they grow at their upper edge (promptResize.ts)
          tabRoot.toggleAttribute('data-lobe-prompt-up', room > least && room < most);
          if (info) watch?.observe(info);
          if (lab) watch?.observe(lab);
        }
      }
      for (const [name, value] of Object.entries(values)) {
        if (tabRoot.style.getPropertyValue(name) !== `${value}px`) tabRoot.style.setProperty(name, `${value}px`);
      }
      tabRoot.toggleAttribute('data-lobe-narrow', canvas && tabRoot.clientWidth < 1080);
      // the WebUI puts Generate under the image where it takes the window for a phone:
      // these layouts have a place for it
      const generate = $(`#${tab}_generate_box`);
      if ((portrait || short || tabRoot.clientWidth >= COLUMNS_WIDTH) && generate?.parentElement === results) $(`#${tab}_actions_column`)?.prepend(generate);
    }
  };
  watch = new ResizeObserver(measure);
  const stopMeasuring = lookEvery(measure, 1000, 3000);

  const setComposer = (height?: number) => {
    if (height) root.style.setProperty('--lobe-canvas-composer', `${height}px`);
    else root.style.removeProperty('--lobe-canvas-composer');
    try {
      if (height) localStorage.setItem(COMPOSER_STORE, String(height));
      else localStorage.removeItem(COMPOSER_STORE);
    } catch {
      /* private window */
    }
  };
  const fitComposer = (height: number) =>
    Math.round(Math.max(COMPOSER_MIN, Math.min(height, window.innerHeight - 380)));
  if (canvas) {
    const kept = Number(localStorage.getItem(COMPOSER_STORE));
    if (kept > 0) setComposer(fitComposer(kept));
  }
  const makeComposerGrip = (tab: (typeof TABS)[number]) => {
    const grip = document.createElement('div');
    grip.className = 'lobe-composer-grip';
    grip.title = text.resize;
    let drag: { height: number; y: number } | undefined;
    grip.addEventListener('pointerdown', (event) => {
      const bar = $(`#${tab}_prompt_container`);
      if (event.button !== 0 || !bar) return;
      event.preventDefault();
      grip.setPointerCapture(event.pointerId);
      drag = { height: bar.offsetHeight, y: event.clientY };
      grip.dataset.active = '';
    });
    grip.addEventListener('pointermove', (event) => {
      if (drag) setComposer(fitComposer(drag.height + drag.y - event.clientY));
    });
    const stop = () => {
      drag = undefined;
      delete grip.dataset.active;
    };
    grip.addEventListener('pointerup', stop);
    grip.addEventListener('pointercancel', stop);
    grip.addEventListener('dblclick', () => setComposer());
    return grip;
  };

  const switches: HTMLElement[] = [];
  const install = (tab: (typeof TABS)[number]) => {
    const tabRoot = $(`#tab_${tab}`);
    const actions = $(`#${tab}_actions_column`);
    if (!tabRoot || !actions || tabRoot.querySelector('.lobe-studio-switch')) return !!tabRoot?.querySelector('.lobe-studio-switch');
    const bar = document.createElement('div');
    bar.className = 'lobe-studio-switch';
    bar.setAttribute('role', 'group');
    const set = (panel: Panel) => {
      tabRoot.dataset.lobePanel = panel;
      for (const button of bar.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.panel === panel));
      }
      try {
        localStorage.setItem(STORE, JSON.stringify({ ...readStore(), [tab]: panel }));
      } catch {
        /* private window */
      }
    };
    for (const [panel, svg, label] of [
      ['prompt', PenLine, text.prompt],
      ['params', SlidersHorizontal, text.parameters],
      ['ext', Puzzle, text.extensions],
    ] as [Panel, string, string][]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.panel = panel;
      button.title = label;
      button.innerHTML = `${icon(svg)}<span></span>`;
      (button.querySelector('span') as HTMLElement).textContent = label;
      button.addEventListener('click', () => set(panel));
      bar.append(button);
    }
    if (canvas) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'lobe-drawer-toggle';
      toggle.title = text.drawer;
      toggle.innerHTML = icon(PanelLeft);
      const setDrawer = (open: boolean, keep = true) => {
        tabRoot.dataset.lobeDrawer = open ? 'open' : 'closed';
        toggle.setAttribute('aria-pressed', 'false');
        if (!keep) return;
        try {
          localStorage.setItem(DRAWER_STORE, open ? 'open' : 'closed');
        } catch {
          /* private window */
        }
      };
      toggle.addEventListener('click', () => setDrawer(tabRoot.dataset.lobeDrawer === 'closed'));
      bar.prepend(toggle);
      // on an upright tablet the image needs the width: folded until it is opened
      const kept = localStorage.getItem(DRAWER_STORE);
      setDrawer(kept ? kept === 'open' : window.innerWidth > 1000, false);
    }
    // inside the tab's first wrapper, which the grid flattens: a grid item like the rest
    (tabRoot.querySelector(':scope > :is(.gap, .column)') || tabRoot).prepend(bar);
    switches.push(bar);
    if (canvas) {
      const grip = makeComposerGrip(tab);
      bar.before(grip);
      switches.push(grip);
    }
    for (const id of canvas ? ['results'] : ['prompt_container', 'actions_column', 'results']) {
      const element = $(`#${tab}_${id}`);
      if (element) watch?.observe(element);
    }
    measure();
    setters.set(tab, set);
    set(readStore()[tab] || 'prompt');
    fitPanels();
    return true;
  };

  const done = new Set<string>();
  let timer: number | undefined;
  const tick = () => {
    for (const tab of TABS) if (!done.has(tab) && install(tab)) done.add(tab);
    if (done.size === TABS.length) window.clearInterval(timer);
  };
  timer = window.setInterval(tick, 500);
  tick();

  return () => {
    window.clearInterval(timer);
    wide.removeEventListener('change', fitPanels);
    watch?.disconnect();
    stopMeasuring();
    root.style.removeProperty('--lobe-canvas-composer');
    root.classList.remove(HTML_CLASS, MIRROR_CLASS, WORKBENCH_CLASS, CANVAS_CLASS, PORTRAIT_CLASS, SHORT_CLASS);
    for (const bar of switches) bar.remove();
    for (const tab of TABS) {
      $(`#tab_${tab}`)?.removeAttribute('data-lobe-panel');
      $(`#tab_${tab}`)?.removeAttribute('data-lobe-drawer');
      $(`#tab_${tab}`)?.removeAttribute('data-lobe-narrow');
      $(`#tab_${tab}`)?.removeAttribute('data-lobe-prompt-up');
      for (const name of ['--lobe-tab-top', '--lobe-result-h', '--lobe-below', '--lobe-gallery-h', '--lobe-info-h', '--lobe-dock-h']) {
        $(`#tab_${tab}`)?.style.removeProperty(name);
      }
    }
    document.getElementById(STYLE_ID)?.remove();
  };
};
