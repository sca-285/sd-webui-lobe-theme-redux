import { useSyncExternalStore } from 'react';

/**
 * A phone, a tablet held upright, or a narrow window: with both sidebars open
 * less than 400px would be left for the page. Also a phone on its side.
 */
export const COMPACT_QUERY = '(max-width: 1000px), (pointer: coarse) and (max-height: 500px)';

/** Width from which the Studio layouts and Canvas keep their columns; narrower, the page is one phone-like column. */
export const COLUMNS_WIDTH = 701;

/** A phone on its side: no layout fits its height, so all of them show the controls beside the image. */
export const SHORT_QUERY =
  '(min-width: 600px) and (max-width: 1000px) and (max-height: 500px), (min-width: 600px) and (pointer: coarse) and (max-height: 500px)';

const makeHook = (text: string) => {
  const query = typeof matchMedia === 'function' ? matchMedia(text) : undefined;
  const subscribe = (onChange: () => void) => {
    query?.addEventListener('change', onChange);
    return () => query?.removeEventListener('change', onChange);
  };
  return () => useSyncExternalStore(subscribe, () => query?.matches ?? false);
};

export const useCompact = makeHook(COMPACT_QUERY);
export const useShort = makeHook(SHORT_QUERY);
