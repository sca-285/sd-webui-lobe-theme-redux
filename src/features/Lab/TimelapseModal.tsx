/**
 * Timelapse: the live previews a job sent while it ran, played back from
 * noise to the final image, and saved as a GIF or a WebM video.
 */
import { Alert, Button, Empty, Modal, Progress, Select, Slider, Spin } from 'antd';
import { createStyles } from 'antd-style';
import { Download, Pause, Play } from 'lucide-react';
import { memo, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { canWebm, download, timeline, toGif, toWebm } from './encode';
import { useLabResults } from './store';

const useStyles = createStyles(({ css, token }) => ({
  bar: css`
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  `,
  stage: css`
    display: flex;
    align-items: center;
    justify-content: center;

    height: min(62vh, 760px);

    background: ${token.colorFillQuaternary};
    border-radius: ${token.borderRadiusLG}px;

    & img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  `,
  wrap: css`
    display: flex;
    flex-direction: column;
    gap: 12px;
  `,
}));

const TimelapseModal = memo<{ onClose: () => void; open: boolean }>(({ open, onClose }) => {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { previews, results, server } = useLabResults(open);
  const withFrames = results.filter((r) => r.frames.length > 0);
  const [id, setId] = useState<string>();
  const [fps, setFps] = useState(12);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [busy, setBusy] = useState<{ kind: string; p: number }>();

  const current = withFrames.find((r) => r.id === id) || withFrames[0];
  const list = useMemo(() => (current ? timeline(current.frames, current.images[0], fps) : []), [current, fps]);

  useEffect(() => setFrame(0), [current?.id]);

  // the frames come from the server one by one: load them all first, so playback does not flicker
  const [loaded, setLoaded] = useState<HTMLImageElement[]>([]);
  useEffect(() => {
    let stopped = false;
    setLoaded([]);
    if (!open) return;
    const all = [...new Set(list)].map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
    Promise.allSettled(all.map((img) => img.decode())).then(() => !stopped && setLoaded(all));
    return () => {
      stopped = true;
    };
  }, [open, list]);
  const ready = loaded.length > 0;

  useEffect(() => {
    if (!open || !playing || !ready || list.length < 2) return;
    const timer = window.setInterval(() => setFrame((f) => (f + 1) % list.length), 1000 / fps);
    return () => window.clearInterval(timer);
  }, [open, playing, ready, list.length, fps]);

  const save = async(kind: 'gif' | 'webm') => {
    if (!current || busy) return;
    setBusy({ kind, p: 0 });
    try {
      const onProgress = (p: number) => setBusy({ kind, p });
      const blob = kind === 'gif' ? await toGif(list, fps, 512, onProgress) : await toWebm(list, fps, 1024, onProgress);
      download(blob, `timelapse-${new Date(current.time).toISOString().replaceAll(/[.:]/g, '-')}.${kind}`);
    } catch (error) {
      console.error('[lobe] timelapse', error);
    }
    setBusy(undefined);
  };

  return (
    <Modal centered destroyOnClose footer={null} onCancel={onClose} open={open} title={t('lab.timelapse.title')} width={'min(980px, 94vw)'}>
      {withFrames.length === 0 ? (
        <div className={styles.wrap}>
          <Empty description={t('lab.timelapse.empty')} />
          {server === false && <Alert message={t('lab.restart')} showIcon type={'warning'} />}
          <Alert
            message={previews === false ? t('lab.timelapse.off') : t('lab.timelapse.howto')}
            showIcon
            type={previews === false ? 'warning' : 'info'}
          />
        </div>
      ) : (
        <div className={styles.wrap}>
          <div className={styles.bar}>
            <Select
              onChange={setId}
              options={withFrames.map((r) => ({
                label: `${new Date(r.time).toLocaleTimeString()} ${r.tab ? ` · ${r.tab}` : ''} · ${t('lab.timelapse.frames', { n: r.frames.length })}`,
                value: r.id,
              }))}
              style={{ minWidth: 280 }}
              value={current?.id}
            />
            <Button icon={playing ? <Pause size={14} /> : <Play size={14} />} onClick={() => setPlaying(!playing)} />
            <span style={{ fontSize: 12, opacity: 0.7 }}>{t('lab.timelapse.speed')}</span>
            <Slider max={30} min={2} onChange={setFps} style={{ flex: '1 1 160px' }} value={fps} />
            <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{fps} fps</span>
          </div>
          <div className={styles.stage}>{ready ? list[frame] && <img alt={''} src={list[frame]} /> : <Spin />}</div>
          <Slider
            max={Math.max(0, list.length - 1)}
            min={0}
            onChange={(v) => {
              setPlaying(false);
              setFrame(v);
            }}
            tooltip={{ formatter: (v) => `${(v ?? 0) + 1} / ${list.length}` }}
            value={frame}
          />
          <div className={styles.bar} style={{ justifyContent: 'flex-end' }}>
            {busy && <Progress percent={Math.round(busy.p * 100)} size={'small'} style={{ flex: 1, margin: 0 }} />}
            <Button disabled={Boolean(busy)} icon={<Download size={14} />} onClick={() => save('gif')}>
              GIF
            </Button>
            {canWebm() && (
              <Button disabled={Boolean(busy)} icon={<Download size={14} />} onClick={() => save('webm')} type={'primary'}>
                WebM
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
});

export default TimelapseModal;
