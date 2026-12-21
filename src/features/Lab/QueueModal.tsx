/**
 * The variant queue's window: build variants from the current settings (one
 * or two things to vary, every combination becomes a job), then run them.
 */
import { Button, Empty, InputNumber, Modal, Segmented, Select, Tag } from 'antd';
import { createStyles } from 'antd-style';
import { Play, Plus, Square, Trash2, X } from 'lucide-react';
import { memo, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getChoices } from '@/features/Tools/api';
import { type GenTab, currentGenTab, readDropdown, readNumber } from '@/scripts/webui';

import { type Axis, FIELDS, type Field, expand, promptLoras, queue, seedValues, useQueue } from './queue';

const useStyles = createStyles(({ css, token }) => ({
  axis: css`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;

    padding: 10px;

    background: ${token.colorFillQuaternary};
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
  `,
  body: css`
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: 16px;
    min-height: 420px;
  `,
  col: css`
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  `,
  h: css`
    font-size: 12px;
    font-weight: 600;
    color: ${token.colorTextSecondary};
    text-transform: uppercase;
    letter-spacing: 0.04em;
  `,
  hint: css`
    font-size: 12px;
    color: ${token.colorTextTertiary};
  `,
  job: css`
    display: flex;
    gap: 8px;
    align-items: center;

    padding: 6px;

    font-size: 12px;

    border-radius: 8px;

    &[data-status='running'] {
      background: ${token.colorPrimaryBg};
    }

    & img,
    & .ph {
      flex: none;

      width: 40px;
      height: 40px;

      object-fit: cover;

      background: ${token.colorFillTertiary};
      border-radius: 6px;
    }

    & .what {
      overflow: hidden;
      flex: 1;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    & .err {
      display: block;
      overflow: hidden;
      color: ${token.colorError};
      text-overflow: ellipsis;
    }
  `,
  jobs: css`
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 52vh;
  `,
  row: css`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  `,
}));

interface AxisDraft {
  field: Field;
  lora?: string;
  /** sampler / scheduler picks */
  picks: string[];
  seedCount: number;
  seedMode: 'random' | 'next';
  /** comma-separated values; seeds use count + mode instead */
  text: string;
}

const newAxis = (field: Field = 'seed'): AxisDraft => ({ field, picks: [], seedCount: 4, seedMode: 'random', text: '' });

const splitValues = (text: string, field: Field) =>
  text
    .split(field === 'prompt' ? '|' : ',')
    .map((v) => v.trim())
    .filter((v) => v.length > 0 && (field === 'prompt' || Number.isFinite(Number(v))));

const QueueModal = memo<{ onClose: () => void; onDone: Parameters<typeof queue.start>[0]; open: boolean }>(
  ({ open, onClose, onDone }) => {
    const { styles } = useStyles();
    const { t } = useTranslation();
    const q = useQueue();
    const [tab, setTab] = useState<GenTab>('txt2img');
    const [axes, setAxes] = useState<AxisDraft[]>([newAxis('seed')]);
    const [choices, setChoices] = useState<{ samplers: string[]; schedulers: string[] }>({ samplers: [], schedulers: [] });
    const [loras, setLoras] = useState<{ name: string; weight: string }[]>([]);

    useEffect(() => {
      if (!open) return;
      setTab(currentGenTab());
      getChoices().then((c) => setChoices({ samplers: c.samplers, schedulers: c.schedulers }));
    }, [open]);
    useEffect(() => {
      if (open) setLoras(promptLoras(tab));
    }, [open, tab]);

    const built: Axis[] = useMemo(
      () =>
        axes.map((a) => ({
          field: a.field,
          lora: a.lora,
          values:
            a.field === 'seed'
              ? Array.from({ length: a.seedCount }, () => '')
              : a.field === 'sampler' || a.field === 'scheduler'
                ? a.picks
                : a.field === 'lora' && !a.lora
                  ? []
                  : splitValues(a.text, a.field),
        })),
      [axes],
    );
    const count = built.reduce((n, a) => (a.values.length ? n * a.values.length : n), built.some((a) => a.values.length) ? 1 : 0);

    const add = () => {
      // seeds are rolled when the jobs are made, so each press gives new ones
      const real = built.map((a, i) => (a.field === 'seed' ? { ...a, values: seedValues(tab, axes[i].seedCount, axes[i].seedMode) } : a));
      queue.add(expand(tab, real));
    };

    const setAxis = (i: number, patch: Partial<AxisDraft>) => setAxes(axes.map((a, j) => (j === i ? { ...a, ...patch } : a)));

    const current = (field: Field) => {
      switch (field) {
        case 'cfg': {
          return readNumber(`${tab}_cfg_scale`);
        }
        case 'steps': {
          return readNumber(`${tab}_steps`);
        }
        case 'denoise': {
          return readNumber(`${tab}_denoising_strength`);
        }
        case 'sampler': {
          return readDropdown(`${tab}_sampling`);
        }
        case 'scheduler': {
          return readDropdown(`${tab}_scheduler`);
        }
        default: {
          return undefined;
        }
      }
    };

    const describe = (set: { field: Field; lora?: string; value: string }[]) =>
      set.map((s) => `${s.field === 'lora' ? s.lora : t(`lab.queue.fields.${s.field}`)}: ${s.value}`).join(' · ');

    const pending = q.jobs.filter((j) => j.status === 'waiting').length;

    return (
      <Modal centered footer={null} onCancel={onClose} open={open} title={t('lab.queue.title')} width={'min(1100px, 94vw)'}>
        <div className={styles.body}>
          <div className={styles.col}>
            <div className={styles.row}>
              <span className={styles.h}>{t('lab.queue.build')}</span>
              <Segmented
                onChange={(v) => setTab(v as GenTab)}
                options={['txt2img', 'img2img']}
                size={'small'}
                value={tab}
              />
            </div>
            <span className={styles.hint}>{t('lab.queue.hint')}</span>
            {axes.map((a, i) => (
              <div className={styles.axis} key={i}>
                <Select
                  onChange={(field: Field) => setAxis(i, { ...newAxis(field) })}
                  options={FIELDS.map((f) => ({ label: t(`lab.queue.fields.${f}`), value: f }))}
                  style={{ width: 150 }}
                  value={a.field}
                />
                {a.field === 'seed' && (
                  <>
                    <InputNumber max={64} min={1} onChange={(v) => setAxis(i, { seedCount: Number(v) || 1 })} style={{ width: 70 }} value={a.seedCount} />
                    <Segmented
                      onChange={(v) => setAxis(i, { seedMode: v as 'random' | 'next' })}
                      options={[
                        { label: t('lab.queue.seedRandom'), value: 'random' },
                        { label: t('lab.queue.seedNext'), value: 'next' },
                      ]}
                      size={'small'}
                      value={a.seedMode}
                    />
                  </>
                )}
                {(a.field === 'sampler' || a.field === 'scheduler') && (
                  <Select
                    mode={'multiple'}
                    onChange={(picks: string[]) => setAxis(i, { picks })}
                    options={(a.field === 'sampler' ? choices.samplers : choices.schedulers).map((v) => ({ label: v, value: v }))}
                    placeholder={current(a.field)}
                    style={{ flex: 1, minWidth: 200 }}
                    value={a.picks}
                  />
                )}
                {a.field === 'lora' && (
                  <Select
                    notFoundContent={t('lab.queue.noLora')}
                    onChange={(lora: string) => setAxis(i, { lora })}
                    options={loras.map((l) => ({ label: `${l.name} (${l.weight})`, value: l.name }))}
                    placeholder={t('lab.queue.pickLora')}
                    style={{ minWidth: 180 }}
                    value={a.lora}
                  />
                )}
                {!['seed', 'sampler', 'scheduler'].includes(a.field) && (
                  <input
                    className={'ant-input'}
                    onChange={(e) => setAxis(i, { text: e.target.value })}
                    placeholder={
                      a.field === 'prompt'
                        ? t('lab.queue.promptPlaceholder')
                        : `${t('lab.queue.valuesPlaceholder')}${current(a.field) === undefined ? '' : ` (${t('lab.queue.now')} ${current(a.field)})`}`
                    }
                    style={{ flex: 1, minWidth: 180 }}
                    value={a.text}
                  />
                )}
                {axes.length > 1 && <Button icon={<X size={14} />} onClick={() => setAxes(axes.filter((_, j) => j !== i))} size={'small'} type={'text'} />}
              </div>
            ))}
            <div className={styles.row}>
              {axes.length < 3 && (
                <Button icon={<Plus size={14} />} onClick={() => setAxes([...axes, newAxis('cfg')])} size={'small'}>
                  {t('lab.queue.addAxis')}
                </Button>
              )}
              <span style={{ flex: 1 }} />
              <Button disabled={count === 0} icon={<Plus size={14} />} onClick={add} type={'primary'}>
                {t('lab.queue.addJobs', { n: count })}
              </Button>
            </div>
          </div>
          <div className={styles.col}>
            <div className={styles.row}>
              <span className={styles.h}>{t('lab.queue.list')}</span>
              <span style={{ flex: 1 }} />
              {q.running ? (
                <>
                  <Button disabled={q.stopping} onClick={() => queue.stop()} size={'small'}>
                    {t('lab.queue.stopAfter')}
                  </Button>
                  <Button danger icon={<Square size={12} />} onClick={() => queue.stop(true)} size={'small'}>
                    {t('lab.queue.stopNow')}
                  </Button>
                </>
              ) : (
                <>
                  <Button disabled={q.jobs.length === 0} icon={<Trash2 size={13} />} onClick={() => queue.clear()} size={'small'}>
                    {t('lab.queue.clear')}
                  </Button>
                  <Button disabled={pending === 0} icon={<Play size={13} />} onClick={() => queue.start(onDone)} size={'small'} type={'primary'}>
                    {t('lab.queue.run', { n: pending })}
                  </Button>
                </>
              )}
            </div>
            {q.jobs.length === 0 ? (
              <Empty description={t('lab.queue.empty')} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <div className={styles.jobs}>
                {q.jobs.map((j, i) => (
                  <div className={styles.job} data-status={j.status} key={j.id} title={j.error}>
                    {j.thumb ? <img alt={''} src={j.thumb} /> : <span className={'ph'} />}
                    <span style={{ opacity: 0.5, width: 22 }}>{i + 1}</span>
                    <span className={'what'}>
                      {j.tab === 'img2img' ? 'img2img · ' : ''}
                      {describe(j.set.map((s) => (s.field === 'seed' && !s.value ? { ...s, value: '?' } : s)))}
                      {j.error && <span className={'err'}>{j.error}</span>}
                    </span>
                    <Tag color={j.status === 'done' ? 'success' : j.status === 'failed' ? 'error' : j.status === 'running' ? 'processing' : 'default'}>
                      {t(`lab.queue.status.${j.status}`)}
                    </Tag>
                    {j.status !== 'running' && <Button icon={<X size={13} />} onClick={() => queue.remove(j.id)} size={'small'} type={'text'} />}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    );
  },
);

export default QueueModal;
