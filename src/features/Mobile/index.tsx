/**
 * The bar at the bottom of a phone's screen: the model and LoRA sheets, the
 * prompt, the result, and Generate, always under the thumb. While a job runs
 * Generate shows how far it is and stops it.
 */
import { createStyles } from 'antd-style';
import { Box, Image as ImageIcon, Layers, PenLine, Square } from 'lucide-react';
import { type ReactNode, memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { bus } from '@/features/Tools/bus';
import { useCompact } from '@/hooks/useCompact';
import { $, currentGenTab, promptBox } from '@/scripts/webui';
import { selectors, useAppStore } from '@/store';

import { BAR_HEIGHT, PhoneStyle } from './style';

type Sheet = 'quick' | 'networks' | undefined;

const useStyles = createStyles(({ css, token }) => ({
  bar: css`
    position: fixed;
    z-index: 950;
    inset: auto 0 0;

    display: grid;
    grid-template-columns: 1fr 1fr minmax(112px, 1.9fr) 1fr 1fr;
    gap: 4px;
    align-items: center;

    box-sizing: border-box;
    height: calc(${BAR_HEIGHT}px + env(safe-area-inset-bottom, 0px));
    padding: 0 max(8px, env(safe-area-inset-right, 0px)) env(safe-area-inset-bottom, 0px)
      max(8px, env(safe-area-inset-left, 0px));

    background: ${token.colorBgElevated};
    border-block-start: 1px solid ${token.colorBorderSecondary};
  `,
  generate: css`
    cursor: pointer;

    position: relative;

    overflow: hidden;
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: center;

    height: 48px;
    padding: 0 8px;

    font: inherit;
    font-size: 15px;
    font-weight: 600;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    color: var(--button-primary-text-color);

    background: var(--button-primary-background-fill);
    border: 0;
    border-radius: 12px;

    &.running {
      color: ${token.colorText};
      background: ${token.colorFillSecondary};
    }

    &:disabled {
      opacity: 0.4;
    }

    > i {
      position: absolute;
      inset: auto 0 0;
      transform-origin: left;

      height: 4px;

      background: ${token.colorPrimary};

      transition: transform 400ms linear;
    }
  `,
  item: css`
    cursor: pointer;

    display: flex;
    flex-direction: column;
    gap: 3px;
    align-items: center;
    justify-content: center;

    min-width: 0;
    height: 52px;
    padding: 0;

    font: inherit;
    font-size: 11px;
    line-height: 1.2;
    color: ${token.colorTextSecondary};

    background: none;
    border: 0;
    border-radius: 10px;

    &.on {
      color: ${token.colorText};
      background: ${token.colorFillSecondary};
    }

    &:disabled {
      opacity: 0.4;
    }

    > span {
      overflow: hidden;
      max-width: 100%;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `,
}));

/** The tab on screen, if it has a Generate button. */
const tabInFront = (): 'txt2img' | 'img2img' | 'extras' | undefined => {
  for (const id of ['txt2img', 'img2img', 'extras'] as const) {
    if ($(`#tab_${id}`)?.offsetHeight) return id;
  }
  return undefined;
};

const show = (element: Element | null) => element?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const close = () => bus.emit('open:sheet', undefined);

const Bar = memo(() => {
  const { styles, cx } = useStyles();
  const { t } = useTranslation();
  const currentTab = useAppStore(selectors.currentTab);
  const [sheet, setSheet] = useState<Sheet>();
  const [job, setJob] = useState<{ id: string; progress: number; tab: string } | undefined>();
  const [tab, setTab] = useState(tabInFront);

  // the store hears of a tab change before Gradio shows it, and Gradio 6 mounts panels late
  useEffect(() => {
    setTab(tabInFront());
    const timer = window.setInterval(() => setTab(tabInFront()), 700);
    return () => window.clearInterval(timer);
  }, [currentTab]);

  // the WebUI's Interrupt and Skip lie over its Generate button, which has to keep its place then
  const busy = Boolean(job);
  useEffect(() => {
    document.documentElement.classList.toggle('lobe-phone-busy', busy);
    return () => document.documentElement.classList.remove('lobe-phone-busy');
  }, [busy]);

  useEffect(() => {
    const offs = [
      bus.on('open:sheet', setSheet),
      bus.on('gen:start', ({ id, tab }) => setJob({ id, progress: 0, tab })),
      bus.on('gen:progress', ({ id, info }) =>
        setJob((now) => (now?.id === id ? { ...now, progress: info.progress } : now)),
      ),
      bus.on('gen:end', ({ id }) => setJob((now) => (now?.id === id ? undefined : now))),
    ];
    return () => {
      for (const off of offs) off();
    };
  }, []);

  const toggle = (name: Exclude<Sheet, undefined>) => bus.emit('open:sheet', sheet === name ? undefined : name);

  const generate = () => {
    close();
    (document.activeElement as HTMLElement | null)?.blur?.();
    if (job) {
      $<HTMLButtonElement>(`#${job.tab}_interrupt`)?.click();
      return;
    }
    if (!tab) return;
    $<HTMLButtonElement>(`#${tab}_generate`)?.click();
    const results = $(`#${tab}_results`);
    show(results);
    // the new image and its text move the page: go back to it, unless the user went elsewhere meanwhile
    let moved = false;
    const onMove = () => {
      moved = true;
    };
    window.addEventListener('pointerdown', onMove, { once: true });
    const off = bus.on('gen:result', () => {
      off();
      window.removeEventListener('pointerdown', onMove);
      if (!moved) show(results);
    });
  };

  const item = (icon: ReactNode, label: string, onClick: () => void, on?: boolean, disabled?: boolean) => (
    <button
      aria-pressed={on}
      className={cx(styles.item, on && 'on')}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  const setting = useAppStore(selectors.currentSetting);
  const generation = tab === 'txt2img' || tab === 'img2img';

  return (
    <nav aria-label={t('mobile.bar')} className={cx(styles.bar, 'lobe-phone-bar')}>
      {item(<Box size={20} />, t('mobile.model'), () => toggle('quick'), sheet === 'quick', !setting.enableSidebar)}
      {item(
        <Layers size={20} />,
        t('mobile.networks'),
        () => toggle('networks'),
        sheet === 'networks',
        !setting.enableExtraNetworkSidebar || !generation,
      )}
      <button
        className={cx(styles.generate, job && 'running')}
        disabled={!job && !tab}
        onClick={generate}
        type="button"
      >
        {job ? (
          <>
            <Square fill="currentColor" size={12} />
            <span>
              {t('mobile.stop')} · {Math.round(job.progress * 100)}%
            </span>
            <i style={{ transform: `scaleX(${job.progress})` }} />
          </>
        ) : (
          t('mobile.generate')
        )}
      </button>
      {item(
        <PenLine size={20} />,
        t('mobile.prompt'),
        () => {
          close();
          // the Studio columns may show the parameters in its place
          if (promptBox(currentGenTab())?.offsetParent === null) {
            $(`#tab_${tab} .lobe-studio-switch > button[data-panel="prompt"]`)?.click();
          }
          const box = promptBox(currentGenTab());
          box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          box?.focus({ preventScroll: true });
        },
        false,
        !generation,
      )}
      {item(
        <ImageIcon size={20} />,
        t('mobile.result'),
        () => {
          close();
          if (tab) show($(`#${tab}_results`));
        },
        false,
        !tab,
      )}
    </nav>
  );
});

const MobileBar = memo<{ bar: boolean }>(({ bar }) => {
  const compact = useCompact();
  return (
    <>
      <PhoneStyle />
      {compact && bar && <Bar />}
    </>
  );
});

export default MobileBar;
