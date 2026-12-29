/** In the Lab's row: advice for the loaded model, and the settings that are not at their defaults. */
import { Button, Empty, Popover, Tooltip } from 'antd';
import { createStyles } from 'antd-style';
import { Lightbulb, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type Arch, getModel } from '@/features/Tools/api';
import { currentArch } from '@/features/Tools/loraData';
import { hiresEnabled } from '@/features/Tools/presets';
import { guessArch, sliderMax, sliderStep } from '@/features/Tools/sizeTools';
import { lookEvery } from '@/scripts/pace';
import { $, type GenTab, negativeBox, numberInput, promptBox, readDropdown, readNumber, setDropdown, setInputValue } from '@/scripts/webui';

import { type Advice, adviceFor } from './advice';
import { type Changed, drawDots, resetControl, revealControl, scanChanged } from './changed';

const useStyles = createStyles(({ css, token }) => ({
  advice: css`
    display: inline-flex;
    align-items: center;

    height: 24px;

    font-size: 12px;
    color: ${token.colorText};

    background: ${token.colorWarningBg};
    border: 1px solid ${token.colorWarningBorder};
    border-radius: 12px;

    & > button {
      cursor: pointer;

      display: inline-flex;
      gap: 5px;
      align-items: center;

      min-width: 0;
      height: 100%;
      padding: 0 4px 0 8px;

      font-size: 12px;
      color: inherit;

      background: none;
      border: 0;
    }

    & > button svg {
      flex: none;
      color: ${token.colorWarning};
    }

    & > button:disabled {
      cursor: default;
    }

    & > button:last-child {
      padding: 0 7px 0 3px;
      opacity: 0.55;

      &:hover {
        opacity: 1;
      }
    }
  `,
  head: css`
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: space-between;
    margin-block-end: 8px;
  `,
  list: css`
    overflow: auto;
    display: flex;
    flex-direction: column;
    width: min(420px, 82vw);
    max-height: min(420px, 60vh);
  `,
  row: css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 8px;
    align-items: center;

    padding-block: 5px;

    font-size: 12px;

    border-block-end: 1px solid ${token.colorBorderSecondary};

    & > button:first-child {
      cursor: pointer;

      overflow: hidden;

      min-width: 0;
      padding: 0;

      font-size: 12px;
      color: ${token.colorText};
      text-align: start;
      text-overflow: ellipsis;
      white-space: nowrap;

      background: none;
      border: 0;

      &:hover {
        color: ${token.colorPrimary};
      }
    }

    & small {
      margin-inline-end: 6px;
      color: ${token.colorTextTertiary};
    }

    & > span {
      overflow: hidden;

      max-width: 190px;

      font-variant-numeric: tabular-nums;
      color: ${token.colorTextSecondary};
      text-overflow: ellipsis;
      white-space: nowrap;

      & s {
        margin-inline-end: 6px;
        color: ${token.colorTextTertiary};
      }
    }
  `,
}));

// ------------------------------------------------------------------ advice

const HIDDEN_KEY = 'lobe-advice-hidden';
const loadHidden = (): string[] => {
  try {
    const list = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const applyFix = async(tab: GenTab, { fix }: Advice) => {
  if (!fix) return;
  if (fix.size) {
    setInputValue(numberInput(`${tab}_width`), String(fix.size[0]));
    setInputValue(numberInput(`${tab}_height`), String(fix.size[1]));
  }
  if (fix.cfg !== undefined) setInputValue(numberInput(`${tab}_cfg_scale`), String(fix.cfg));
  if (fix.steps !== undefined) setInputValue(numberInput(`${tab}_steps`), String(fix.steps));
  if (fix.hiresDenoise !== undefined) setInputValue(numberInput('txt2img_denoising_strength'), String(fix.hiresDenoise));
  if (fix.scheduler) await setDropdown(`${tab}_scheduler`, fix.scheduler);
};

export const AdviceChips = memo<{ tab: GenTab }>(({ tab }) => {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const [list, setList] = useState<Advice[]>([]);
  const [hidden, setHidden] = useState(loadHidden);
  const model = useRef<{ arch: Arch; checkpoint: string }>({ arch: 'unknown', checkpoint: '' });

  const read = useCallback(() => {
    if (document.hidden) return;
    const next = adviceFor({
      ...model.current,
      cfg: readNumber(`${tab}_cfg_scale`),
      height: readNumber(`${tab}_height`),
      hires:
        tab === 'txt2img' && hiresEnabled()
          ? { denoise: readNumber('txt2img_denoising_strength'), upscaler: readDropdown('txt2img_hr_upscaler') }
          : undefined,
      max: sliderMax(tab),
      negative: negativeBox(tab)?.value || '',
      prompt: promptBox(tab)?.value || '',
      scheduler: readDropdown(`${tab}_scheduler`),
      step: sliderStep(tab),
      steps: readNumber(`${tab}_steps`),
      width: readNumber(`${tab}_width`),
    });
    setList((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  }, [tab]);

  useEffect(() => {
    let stopped = false;
    let timer = 0;
    const follow = async() => {
      if (!document.hidden) {
        const [arch, server] = await Promise.all([currentArch(), getModel()]);
        const checkpoint = ($<HTMLInputElement>('#setting_sd_model_checkpoint input')?.value || server.checkpoint || '').trim();
        model.current = { arch: arch === 'unknown' ? guessArch(checkpoint) : arch, checkpoint };
      }
      if (!stopped) timer = window.setTimeout(follow, 4000);
    };
    follow().then(read, () => undefined);
    const stopReading = lookEvery(read, 1000, 4000);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      stopReading();
    };
  }, [read]);

  // hidden for this family only
  const keyOf = (a: Advice) => `${model.current.arch}/${a.id}`;
  const hide = (a: Advice) => {
    const next = [...new Set([...hidden, keyOf(a)])];
    setHidden(next);
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(next));
  };

  return list
    .filter((a) => !hidden.includes(keyOf(a)))
    .map((a) => (
      <span className={styles.advice} data-advice={a.id} key={a.id}>
        <Tooltip title={t(`lab.advice.${a.id}.why` as any, a.values) as string}>
          <button disabled={!a.fix} onClick={() => applyFix(tab, a).then(() => window.setTimeout(read, 150))} type={'button'}>
            <Lightbulb size={13} />
            {t(`lab.advice.${a.id}.text` as any, a.values) as string}
          </button>
        </Tooltip>
        <button aria-label={t('lab.advice.hide')} onClick={() => hide(a)} title={t('lab.advice.hide')} type={'button'}>
          <X size={12} />
        </button>
      </span>
    ));
});

// ------------------------------------------------------------------ changed settings

export const ChangedButton = memo<{ tab: GenTab }>(({ tab }) => {
  const { styles, theme } = useStyles();
  const { t } = useTranslation();
  const [list, setList] = useState<Changed[]>([]);
  const signature = useRef('');

  const show = useCallback(
    (value: string) => (value === 'true' ? t('lab.changed.on') : value === 'false' ? t('lab.changed.off') : value || '""'),
    [t],
  );

  const read = useCallback(() => {
    if (document.hidden || !$(`#${tab}_settings`)) return;
    const next = scanChanged(tab);
    drawDots(tab, next, (c) => t('lab.changed.dot', { value: show(c.from) }));
    const now = JSON.stringify(next.map((c) => [c.key, c.from, c.to]));
    if (now === signature.current) return;
    signature.current = now;
    setList(next);
  }, [tab, show]);

  useEffect(() => {
    document.documentElement.style.setProperty('--lobe-changed', theme.colorWarning);
  }, [theme.colorWarning]);

  useEffect(() => {
    read();
    const stopReading = lookEvery(read, 700);
    return () => {
      stopReading();
      drawDots(tab, [], () => '');
    };
  }, [read]);

  const reset = async(items: Changed[]) => {
    // one after the other: a dropdown has to open and close
    for (const item of items) await resetControl(item);
    window.setTimeout(read, 150);
  };

  return (
    <Popover
      content={
        list.length === 0 ? (
          <Empty description={t('lab.changed.empty')} image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <>
            <div className={styles.head}>
              <b>{t('lab.changed.title')}</b>
              <Button icon={<RotateCcw size={13} />} onClick={() => reset(list)} size={'small'}>
                {t('lab.changed.resetAll')}
              </Button>
            </div>
            <div className={styles.list}>
              {list.map((c) => (
                <div className={styles.row} key={c.key}>
                  <button onClick={() => revealControl(c.element)} title={t('lab.changed.reveal')} type={'button'}>
                    {c.section && <small>{c.section}</small>}
                    {c.label}
                  </button>
                  <span title={`${show(c.from)} → ${show(c.to)}`}>
                    <s>{show(c.from)}</s>
                    {show(c.to)}
                  </span>
                  <Button
                    aria-label={t('lab.changed.reset')}
                    icon={<RotateCcw size={12} />}
                    onClick={() => reset([c])}
                    size={'small'}
                    title={t('lab.changed.reset')}
                    type={'text'}
                  />
                </div>
              ))}
            </div>
          </>
        )
      }
      placement={'bottomLeft'}
      trigger={'click'}
    >
      <Button data-lobe-changed-button icon={<SlidersHorizontal size={13} />} size={'small'} title={t('lab.changed.tip')}>
        {t('lab.changed.button')}
        {list.length ? ` · ${list.length}` : ''}
      </Button>
    </Popover>
  );
});
