import { useEffect } from 'react';

const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/**
 * The sidebars on a touch screen. There is no hovering there, so the handle that
 * opens them is always shown, a tap on it opens and closes, and a tap on the
 * page puts away one that lies over it.
 */
export const useTouchPanel = (floating: boolean, expand: boolean, setExpand: (_open: boolean) => void) => {
  useEffect(() => {
    if (!coarse || !floating || !expand) return;
    const onTap = (event: PointerEvent) => {
      const target = event.target as Element | null;
      // menus and dialogs opened from the sidebar are outside of the page's tabs
      if (target?.closest('#tabs') && !target.closest('aside')) setExpand(false);
    };
    document.addEventListener('pointerdown', onTap);
    return () => document.removeEventListener('pointerdown', onTap);
  }, [floating, expand]);
  return coarse;
};
