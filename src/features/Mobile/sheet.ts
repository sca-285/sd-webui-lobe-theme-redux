/** The class of a sidebar shown as a sheet on phones; the rules are in ./style.ts. */
export const cxSheet = (open: boolean, side: 'left' | 'right') =>
  `lobe-sheet lobe-sheet-${side}${open ? ' lobe-sheet-open' : ''}`;

const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

/**
 * A window where both sidebars would leave too little for the page (a tablet on
 * its side, a small laptop): they start folded there.
 */
export const isTight = (preset: string) =>
  window.innerWidth < (preset === 'classic' && !isTouch() ? 1280 : 1500);

/** On a tablet an opened sidebar lies over the page instead of squeezing it; the pin still fixes it. */
export const startsFloating = (preset: string) => isTouch() && isTight(preset);
