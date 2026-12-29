/**
 * A slim machine status bar: CPU, RAM, GPU load, VRAM, temperature, power
 * and disk, from /lobe/system (the same reading the System card uses; the
 * server caches it, so both cost one reading). Along the bottom of the page,
 * or as a small floating pill. Polls only while the page is visible.
 * With the Memory Keeper on it also carries its buttons: free RAM, free VRAM,
 * free both, the VRAM mode, and the full Memory Keeper in a popover.
 */
import { Popover } from 'antd';
import { createStyles } from 'antd-style';
import { MemoryStick } from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { MemoryControls, VRAM_MODES, type VramMode, useMemoryKeeper } from '@/features/QuickSettingSidebar/MemoryKeeper';
import { isRemote, sharedJson } from '@/scripts/pace';
import type { WebuiSetting } from '@/store';

type Item = WebuiSetting['statusBarItems'][number];

interface Stats {
  cpu: number | null;
  disk: { total: number; used: number } | null;
  gpus: {
    name: string;
    power: number | null;
    power_limit: number | null;
    temp: number | null;
    util: number | null;
    vram_total: number;
    vram_used: number;
  }[];
  ram: { total: number; used: number } | null;
}

const INTERVAL = 2000;
export const STATUS_BAR_HEIGHT = 26;

const useStyles = createStyles(({ css, token }) => ({
  bar: css`
    position: fixed;
    z-index: 900;
    inset-block-end: 0;
    inset-inline: 0;

    display: flex;
    gap: 18px;
    align-items: center;

    height: ${STATUS_BAR_HEIGHT}px;
    padding-inline: 14px;

    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    color: ${token.colorTextSecondary};

    background: color-mix(in srgb, ${token.colorBgLayout} 88%, transparent);
    backdrop-filter: blur(10px) saturate(1.3);
    border-block-start: 1px solid ${token.colorBorderSecondary};
  `,
  chip: css`
    cursor: pointer;

    display: inline-flex;
    align-items: center;

    height: 18px;
    padding-inline: 7px;

    font: inherit;
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    color: ${token.colorTextSecondary};

    background: ${token.colorFillTertiary};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: 9px;

    transition:
      background 150ms,
      color 150ms;

    &:hover:not(:disabled) {
      color: ${token.colorText};
      background: ${token.colorFillSecondary};
    }

    &:disabled {
      cursor: default;
      opacity: 0.45;
    }

    &.danger:not(:disabled) {
      color: ${token.colorError};
    }

    &.active {
      color: ${token.colorPrimaryText};
      background: ${token.colorPrimaryBg};
      border-color: ${token.colorPrimaryBorder};
    }
  `,
  floating: css`
    position: fixed;
    z-index: 900;
    inset-block-end: 12px;
    inset-inline-start: 50%;
    transform: translateX(-50%);

    display: flex;
    gap: 14px;
    align-items: center;

    height: 30px;
    padding-inline: 14px;

    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    color: ${token.colorTextSecondary};

    background: color-mix(in srgb, ${token.colorBgElevated} 85%, transparent);
    backdrop-filter: blur(12px) saturate(1.4);
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: 999px;
    box-shadow: ${token.boxShadowSecondary};
  `,
  gpu: css`
    overflow: hidden;
    margin-inline-start: auto;
    color: ${token.colorTextTertiary};
    text-overflow: ellipsis;
    white-space: nowrap;
  `,
  group: css`
    display: inline-flex;
    gap: 3px;
    align-items: center;
  `,
  item: css`
    display: flex;
    gap: 6px;
    align-items: center;
    white-space: nowrap;
  `,
  label: css`
    font-weight: 600;
    color: ${token.colorTextTertiary};
    letter-spacing: 0.02em;
  `,
  memory: css`
    display: flex;
    gap: 8px;
    align-items: center;

    padding-inline-start: 12px;

    white-space: nowrap;

    border-inline-start: 1px solid ${token.colorBorderSecondary};
  `,
  message: css`
    overflow: hidden;
    max-width: 260px;
    color: ${token.colorTextTertiary};
    text-overflow: ellipsis;
  `,
  meter: css`
    position: relative;

    overflow: hidden;

    width: 34px;
    height: 4px;

    background: ${token.colorFillSecondary};
    border-radius: 2px;

    & > i {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      border-radius: 2px;
      transition:
        width 600ms ${token.motionEaseOut},
        background 600ms;
    }
  `,
  pop: css`
    width: 340px;
  `,
  value: css`
    min-width: 30px;
    color: ${token.colorText};
  `,
}));

const gb = (bytes: number) => (bytes / 1024 ** 3).toFixed(bytes >= 100 * 1024 ** 3 ? 0 : 1);

interface StatusBarProps {
  items: Item[];
  memory?: boolean;
  position: 'bottom' | 'floating';
  warnTemp: number;
}

/** The Memory Keeper on the bar: one-click frees, the VRAM mode, and the whole card in a popover. */
const MemoryStrip = memo(() => {
  const { cx, styles } = useStyles();
  const { t } = useTranslation();
  const mk = useMemoryKeeper(true);
  const { busy, free, message, missing, setOpen, setVramMode, status } = mk;
  const [note, setNote] = useState('');
  const [open, setPop] = useState(false);

  // the popover shows the Memory Keeper with its list open, which asks for the full reading
  useEffect(() => setOpen(open), [open]);

  // the outcome of a click stays for a few seconds, then the bar is quiet again
  useEffect(() => {
    setNote(message);
    if (!message) return;
    const timer = window.setTimeout(() => setNote(''), 8000);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (missing || !status) return null;
  const mode = status.vram_mode;

  return (
    <span className={styles.memory}>
      <span className={styles.group}>
        <button className={styles.chip} disabled={Boolean(busy)} onClick={() => free('ram')} title={t('sidebar.memory.freeRamTip')} type={'button'}>
          {t('sidebar.memory.freeRam')}
        </button>
        <button className={styles.chip} disabled={Boolean(busy)} onClick={() => free('vram')} title={t('sidebar.memory.freeVramTip')} type={'button'}>
          {t('sidebar.memory.freeVram')}
        </button>
        <button className={cx(styles.chip, 'danger')} disabled={Boolean(busy)} onClick={() => free('all')} title={t('sidebar.memory.freeAllTip')} type={'button'}>
          {t('sidebar.memory.freeAll')}
        </button>
      </span>
      {mode?.can && (
        <span className={styles.group} title={t('sidebar.memory.modeTip')}>
          {VRAM_MODES.map((m: VramMode) => (
            <button
              className={cx(styles.chip, mode.mode === m && 'active')}
              disabled={Boolean(busy) || status.generating}
              key={m}
              onClick={() => mode.mode !== m && setVramMode(m)}
              title={t(`sidebar.memory.modeTips.${m}`)}
              type={'button'}
            >
              {t(`sidebar.memory.modes.${m}`)}
            </button>
          ))}
        </span>
      )}
      <Popover
        arrow={false}
        content={
          <div className={styles.pop}>
            <MemoryControls mk={mk} />
          </div>
        }
        onOpenChange={setPop}
        open={open}
        placement={'topRight'}
        trigger={'click'}
      >
        <button className={cx(styles.chip, open && 'active')} title={t('statusBar.details')} type={'button'}>
          <MemoryStick size={12} />
        </button>
      </Popover>
      {(busy.trim() || note) && !open && <span className={styles.message}>{busy.trim() || note}</span>}
    </span>
  );
});

const StatusBar = memo<StatusBarProps>(({ items, memory, position, warnTemp }) => {
  const { styles, theme } = useStyles();
  const { t } = useTranslation();
  const [stats, setStats] = useState<Stats>();

  useEffect(() => {
    let timer: number | undefined;
    let stopped = false;
    const tick = async() => {
      if (!document.hidden) {
        try {
          setStats(await sharedJson<Stats>('/lobe/system', 1000));
        } catch {
          // the server is restarting: try again next time
        }
      }
      if (!stopped) timer = window.setTimeout(tick, isRemote ? INTERVAL * 2 : INTERVAL);
    };
    tick();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (position !== 'bottom') return;
    document.body.classList.add('lobe-statusbar');
    return () => document.body.classList.remove('lobe-statusbar');
  }, [position]);

  const level = (percent: number) =>
    percent >= 90 ? theme.colorError : percent >= 70 ? theme.colorWarning : theme.colorSuccess;

  const gpu = stats?.gpus[0];
  const cells: { color?: string, key: Item; label: string; percent?: number; text: string; }[] = [];
  for (const key of items) {
    if (!stats) break;
    switch (key) {
      case 'cpu': {
        if (stats.cpu !== null) cells.push({ key, label: 'CPU', percent: stats.cpu, text: `${Math.round(stats.cpu)}%` });
        break;
      }
      case 'ram': {
        if (stats.ram) {
          cells.push({
            key,
            label: 'RAM',
            percent: (stats.ram.used / stats.ram.total) * 100,
            text: `${gb(stats.ram.used)}/${gb(stats.ram.total)} GB`,
          });
        }
        break;
      }
      case 'gpu': {
        if (gpu && gpu.util !== null) cells.push({ key, label: 'GPU', percent: gpu.util, text: `${gpu.util}%` });
        break;
      }
      case 'vram': {
        if (gpu && gpu.vram_total) {
          cells.push({
            key,
            label: 'VRAM',
            percent: (gpu.vram_used / gpu.vram_total) * 100,
            text: `${gb(gpu.vram_used)}/${gb(gpu.vram_total)} GB`,
          });
        }
        break;
      }
      case 'temp': {
        if (gpu && gpu.temp !== null) {
          const color =
            gpu.temp >= warnTemp ? theme.colorError : gpu.temp >= warnTemp - 10 ? theme.colorWarning : undefined;
          cells.push({ color, key, label: t('statusBar.temp'), text: `${gpu.temp}°C` });
        }
        break;
      }
      case 'power': {
        if (gpu && gpu.power !== null) {
          cells.push({
            key,
            label: t('statusBar.power'),
            percent: gpu.power_limit ? (gpu.power / gpu.power_limit) * 100 : undefined,
            text: `${Math.round(gpu.power)} W`,
          });
        }
        break;
      }
      case 'disk': {
        if (stats.disk) {
          cells.push({
            key,
            label: t('statusBar.disk'),
            percent: (stats.disk.used / stats.disk.total) * 100,
            text: `${gb(stats.disk.total - stats.disk.used)} GB ${t('statusBar.free')}`,
          });
        }
        break;
      }
    }
  }

  return (
    <div className={position === 'bottom' ? styles.bar : styles.floating} id={'lobe-statusbar'}>
      {!stats && <span>{t('statusBar.waiting')}</span>}
      {cells.map((c) => (
        <span className={styles.item} key={c.key}>
          <span className={styles.label}>{c.label}</span>
          {c.percent !== undefined && (
            <span className={styles.meter}>
              <i style={{ background: level(c.percent), width: `${Math.min(100, Math.max(2, c.percent))}%` }} />
            </span>
          )}
          <span className={styles.value} style={c.color ? { color: c.color, fontWeight: 600 } : undefined}>
            {c.text}
          </span>
        </span>
      ))}
      {position === 'bottom' && gpu && <span className={styles.gpu}>{gpu.name}</span>}
      {position === 'bottom' && stats && !gpu && <span className={styles.gpu}>{t('statusBar.noGpu')}</span>}
      {memory && <MemoryStrip />}
    </div>
  );
});

export default StatusBar;
