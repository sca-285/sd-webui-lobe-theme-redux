import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';

import SyntaxHighlighter from './features/SyntaxHighlighter';
import { useStyles } from './style';

interface AppProps {
  parentId: string;
}

/** Everything that decides where a character lands: the coloured text takes it from the box itself. */
const TEXT_STYLES = [
  'direction',
  'fontFamily',
  'fontFeatureSettings',
  'fontKerning',
  'fontSize',
  'fontStretch',
  'fontStyle',
  'fontVariantLigatures',
  'fontVariationSettings',
  'fontWeight',
  'letterSpacing',
  'lineHeight',
  'overflowWrap',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
  'tabSize',
  'textAlign',
  'textIndent',
  'textRendering',
  'textTransform',
  'whiteSpace',
  'wordBreak',
  'wordSpacing',
] as const;

/** Lay `box` exactly over the text area's inside (without its border and scrollbar), scrolled alike. */
const align = (box: HTMLElement, area: HTMLTextAreaElement) => {
  const parent = box.offsetParent;
  if (!parent || area.offsetParent === null) return;
  const from = parent.getBoundingClientRect();
  const to = area.getBoundingClientRect();
  const set = (name: string, value: string) => {
    if ((box.style as any)[name] !== value) (box.style as any)[name] = value;
  };
  set('left', `${to.left - from.left - parent.clientLeft + parent.scrollLeft + area.clientLeft}px`);
  set('top', `${to.top - from.top - parent.clientTop + parent.scrollTop + area.clientTop}px`);
  set('width', `${area.clientWidth}px`);
  set('height', `${area.clientHeight}px`);
  const style = getComputedStyle(area);
  for (const name of TEXT_STYLES) set(name, style[name]);
  if (box.scrollTop !== area.scrollTop) box.scrollTop = area.scrollTop;
  if (box.scrollLeft !== area.scrollLeft) box.scrollLeft = area.scrollLeft;
};

/**
 * The coloured prompt: the text area's own text is transparent, and the same
 * text in colour lies under the caret. The two must never part, or one edits
 * other characters than the ones one sees.
 */
const Index = memo<AppProps>(({ parentId }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState<HTMLTextAreaElement | null>(null);
  const [prompt, setPrompt] = useState('');
  const { styles, theme } = useStyles();

  // follow the text area; Gradio can replace it, and can set its value without an event
  useEffect(() => {
    const find = () => gradioApp().querySelector<HTMLTextAreaElement>(`${parentId} label textarea`);
    setArea(find());
    const timer = window.setInterval(() => setArea(find()), 500);
    return () => window.clearInterval(timer);
  }, [parentId]);

  useEffect(() => {
    if (!area) return;
    const sync = () => {
      setPrompt(area.value);
      if (ref.current) align(ref.current, area);
    };
    sync();
    const events = ['input', 'change', 'scroll', 'compositionupdate', 'compositionend', 'focus', 'blur'];
    for (const name of events) area.addEventListener(name, sync, { passive: true });
    const resize = new ResizeObserver(sync);
    resize.observe(area);
    const mutation = new MutationObserver(sync);
    mutation.observe(area, { attributeFilter: ['class', 'style', 'rows'], attributes: true });
    const timer = window.setInterval(sync, 250);
    return () => {
      for (const name of events) area.removeEventListener(name, sync);
      resize.disconnect();
      mutation.disconnect();
      window.clearInterval(timer);
    };
  }, [area]);

  // new text is laid out: only now can it be scrolled as far as the box
  useLayoutEffect(() => {
    if (area && ref.current) align(ref.current, area);
  }, [area, prompt]);

  useEffect(() => {
    if (!area || !theme) return;
    area.style.color = 'transparent';
    area.style.caretColor = theme.colorSuccess;
    return () => {
      area.style.color = '';
      area.style.caretColor = '';
    };
  }, [area, theme]);

  return (
    <div aria-hidden className={styles.container} data-code-type="highlighter" ref={ref}>
      <SyntaxHighlighter>{prompt}</SyntaxHighlighter>
    </div>
  );
});

export default Index;
