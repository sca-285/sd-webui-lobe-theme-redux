/**
 * The Lab's row under Generate: the VRAM guess for the next job, and the
 * buttons that open its tools, and advice for the loaded model.
 */
import { Button, Tooltip } from 'antd';
import { createStyles } from 'antd-style';
import { Film, GitCompareArrows, ListOrdered, Network } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type Arch, getModel } from '@/features/Tools/api';
import { bus } from '@/features/Tools/bus';
import { $, type GenTab } from '@/scripts/webui';

import { AdviceChips, ChangedButton } from './Helpers';
import { type Estimate, estimate, readPasses } from './estimate';
import { useQueue } from './queue';

const useStyles = createStyles(({ css, token }) => ({
  badge: css`
    cursor: default;

    display: inline-flex;
    gap: 6px;
    align-items: center;

    height: 24px;
    padding-inline: 8px;

    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: ${token.colorTextSecondary};
    white-space: nowrap;

    background: ${token.colorFillQuaternary};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: 12px;

    & > i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
    }

    &.danger {
      color: ${token.colorError};
      border-color: ${token.colorErrorBorder};
      animation: lobe-oom-pulse 1.8s ease-in-out infinite;
    }

    &.warn {
      color: ${token.colorWarning};
    }

    @keyframes lobe-oom-pulse {
      50% {
        box-shadow: 0 0 0 3px ${token.colorErrorBg};
      }
    }

    @media (prefers-reduced-motion: reduce) {
      &.danger {
        animation: none;
      }
    }
  `,
  row: css`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;

    width: 100%;
    margin-block-start: 8px;

    & .ant-btn {
      height: 24px;
      padding-inline: 8px;
      font-size: 12px;
    }
  `,
  tip: css`
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
    font-variant-numeric: tabular-nums;

    & b {
      font-weight: 600;
    }
  `,
}));

interface GpuGauge {
  free: number;
  total: number;
  webui?: number;
}

const fmt = (gb: number) => gb.toFixed(gb >= 10 ? 0 : 1);

/** The VRAM guess for the tab's next job; nothing without an NVIDIA/CUDA GPU. */
const OomBadge = memo<{ tab: GenTab }>(({ tab }) => {
  const { cx, styles, theme } = useStyles();
  const { t } = useTranslation();
  const [gpu, setGpu] = useState<GpuGauge | null>(null);
  const [arch, setArch] = useState<Arch>('unknown');
  const [est, setEst] = useState<Estimate>();
  const gpuRef = useRef(gpu);
  gpuRef.current = gpu;
  const archRef = useRef(arch);
  archRef.current = arch;

  useEffect(() => {
    let stopped = false;
    let n = 0;
    const tick = async() => {
      if (!document.hidden) {
        try {
          const res = await fetch('/lobe/memory/status');
          if (res.ok) {
            const status = await res.json();
            // while a job runs, the free VRAM is the job's own: keep the reading from before it
            if (!status.generating) setGpu(status.gauges?.gpu || null);
          }
        } catch {
          // the server is restarting
        }
        if (n++ % 3 === 0) {
          const model = await getModel();
          setArch(model.arch);
        }
      }
      if (!stopped) window.setTimeout(tick, 5000);
    };
    tick();
    return () => {
      stopped = true;
    };
  }, []);

  // the inputs change without telling anyone: read them once a second
  useEffect(() => {
    const read = () => {
      if (document.hidden || !gpuRef.current) return;
      const next = estimate(readPasses(tab), archRef.current, gpuRef.current);
      setEst((old) => (old && JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    read();
    const timer = window.setInterval(read, 1000);
    return () => window.clearInterval(timer);
  }, [tab, gpu, arch]);

  useEffect(() => {
    const generate = $(`#${tab}_generate`);
    generate?.classList.toggle('lobe-oom-danger', est?.level === 'danger');
    return () => generate?.classList.remove('lobe-oom-danger');
  }, [est?.level, tab]);

  if (!gpu || !est) return null;
  const color = est.level === 'danger' ? theme.colorError : est.level === 'warn' ? theme.colorWarning : theme.colorSuccess;
  const tips: string[] = [];
  if (est.level !== 'ok' && est.vaePeak) tips.push(t('lab.oom.tipTiled'));
  if (est.fitBatch) tips.push(t('lab.oom.tipBatch', { n: est.fitBatch }));
  if (est.fitScale) tips.push(t('lab.oom.tipScale', { scale: est.fitScale }));

  return (
    <Tooltip
      placement={'bottomLeft'}
      title={
        <div className={styles.tip}>
          <b>{t(`lab.oom.${est.level}`)}</b>
          {est.passes.map((p) => (
            <span key={p.label}>
              {t(`lab.oom.${p.label}`)} {p.width}×{p.height}
              {p.batch > 1 ? ` ×${p.batch}` : ''}: {t('lab.oom.denoise')} ≈ {fmt(p.denoise)} GB · VAE ≈ {fmt(p.decode)} GB
            </span>
          ))}
          {est.weights > 0 && <span>{t('lab.oom.weights', { gb: fmt(est.weights) })}</span>}
          <span>{t('lab.oom.free', { free: fmt(est.free), total: fmt(gpu.total / 1024 ** 3) })}</span>
          {tips.map((tip) => (
            <span key={tip}>• {tip}</span>
          ))}
          <span style={{ opacity: 0.65 }}>{t('lab.oom.rough')}</span>
        </div>
      }
    >
      <span className={cx(styles.badge, est.level !== 'ok' && est.level)}>
        <i style={{ background: color }} />
        VRAM ≈ {fmt(est.need)} / {fmt(est.free)} GB
      </span>
    </Tooltip>
  );
});

export interface LabFlags {
  advice: boolean;
  changed: boolean;
  compare: boolean;
  lineage: boolean;
  oom: boolean;
  queue: boolean;
  timelapse: boolean;
}

const Row = memo<{ flags: LabFlags; tab: GenTab }>(({ flags, tab }) => {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const q = useQueue();
  const left = q.jobs.filter((j) => j.status === 'waiting' || j.status === 'running').length;
  return (
    <div className={styles.row}>
      {flags.oom && <OomBadge tab={tab} />}
      {flags.changed && <ChangedButton tab={tab} />}
      {flags.compare && (
        <Button icon={<GitCompareArrows size={13} />} onClick={() => bus.emit('open:lab', { tool: 'compare' })} size={'small'} title={t('lab.compare.tip')}>
          A/B
        </Button>
      )}
      {flags.lineage && (
        <Button icon={<Network size={13} />} onClick={() => bus.emit('open:lab', { tool: 'lineage' })} size={'small'} title={t('lab.lineage.tip')}>
          {t('lab.lineage.button')}
        </Button>
      )}
      {flags.timelapse && (
        <Button icon={<Film size={13} />} onClick={() => bus.emit('open:lab', { tool: 'timelapse' })} size={'small'} title={t('lab.timelapse.tip')}>
          {t('lab.timelapse.button')}
        </Button>
      )}
      {flags.queue && (
        <Button
          icon={<ListOrdered size={13} />}
          onClick={() => bus.emit('open:lab', { tool: 'queue' })}
          size={'small'}
          title={t('lab.queue.tip')}
          type={q.running ? 'primary' : 'default'}
        >
          {t('lab.queue.button')}
          {left ? ` · ${q.running ? `${q.index + 1}/${q.jobs.length}` : left}` : ''}
        </Button>
      )}
      {flags.advice && <AdviceChips tab={tab} />}
    </div>
  );
});

export default Row;
