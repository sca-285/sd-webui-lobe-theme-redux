/**
 * A/B compare: two results over each other with a slider between them (or
 * side by side), and what differs between their settings: the parameters
 * that changed, and the words added to or gone from the prompts.
 */
import { Alert, Button, Empty, Modal, Segmented, Spin } from 'antd';
import { createStyles } from 'antd-style';
import { ArrowLeftRight } from 'lucide-react';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type HistoryEntry, historyApi } from '@/features/Tools/api';
import { parseInfotext } from '@/scripts/webui';

import { useLabResults } from './store';

interface Pick {
  infotext: string;
  key: string;
  thumb?: string;
  time: number;
  url: string;
}

const useStyles = createStyles(({ css, token }) => ({
  add: css`
    color: ${token.colorSuccess};
  `,
  body: css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: 16px;
    height: min(76vh, 900px);
  `,
  del: css`
    color: ${token.colorError};
    text-decoration: line-through;
  `,
  diff: css`
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;

    font-size: 12px;

    & h4 {
      margin: 0 0 4px;
      font-size: 12px;
      font-weight: 600;
      color: ${token.colorTextSecondary};
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    & table {
      table-layout: fixed;
      width: 100%;
      border-collapse: collapse;
      font-variant-numeric: tabular-nums;
    }

    & td {
      overflow-wrap: anywhere;
      padding: 3px 4px;
      vertical-align: top;
      border-block-end: 1px solid ${token.colorBorderSecondary};
    }

    & td:first-child {
      width: 34%;
      color: ${token.colorTextTertiary};
    }
  `,
  gone: css`
    position: absolute;
    inset: 0;

    display: flex;
    align-items: center;
    justify-content: center;

    padding: 16px;

    color: ${token.colorTextSecondary};
    text-align: center;
  `,
  handle: css`
    pointer-events: none;

    position: absolute;
    inset-block: 0;

    width: 2px;

    background: #fff;
    box-shadow: 0 0 0 1px rgb(0 0 0 / 35%);

    &::after {
      content: '';

      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      transform: translate(-50%, -50%);

      width: 26px;
      height: 26px;

      background: #fff;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgb(0 0 0 / 40%);
    }
  `,
  label: css`
    position: absolute;
    inset-block-start: 8px;

    padding: 2px 8px;

    font-size: 12px;
    font-weight: 700;
    color: #fff;

    background: rgb(0 0 0 / 55%);
    border-radius: 6px;
  `,
  pickers: css`
    display: flex;
    flex-direction: column;
    gap: 8px;
  `,
  side: css`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    min-height: 0;

    & > div {
      position: relative;
      min-height: 0;
      background: ${token.colorFillQuaternary};
      border-radius: ${token.borderRadiusLG}px;
    }

    & img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  `,
  stage: css`
    touch-action: none;
    cursor: ew-resize;
    user-select: none;

    position: relative;

    overflow: hidden;

    min-height: 0;

    background: repeating-conic-gradient(${token.colorFillTertiary} 0 25%, transparent 0 50%) 0 0 / 20px 20px;
    border-radius: ${token.borderRadiusLG}px;

    & img {
      position: absolute;
      inset: 0;

      width: 100%;
      height: 100%;

      object-fit: contain;
    }
  `,
  strip: css`
    overflow-x: auto;
    display: flex;
    gap: 6px;
    padding-block-end: 4px;

    & button {
      cursor: pointer;

      position: relative;

      flex: none;

      width: 58px;
      height: 58px;
      padding: 0;

      background: ${token.colorFillTertiary};
      border: 2px solid transparent;
      border-radius: 8px;
    }

    & button img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 6px;
    }

    & button[aria-pressed='true'] {
      border-color: ${token.colorPrimary};
    }
  `,
  stripLabel: css`
    display: flex;
    gap: 8px;
    align-items: center;

    font-size: 12px;
    font-weight: 600;
    color: ${token.colorTextSecondary};
  `,
  view: css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 10px;
    min-width: 0;
    min-height: 0;
  `,
}));

/** Prompt words as a set: split on commas and line breaks, weights kept. */
const words = (prompt: string) =>
  prompt
    .split(/[\n,]/)
    .map((w) => w.trim())
    .filter(Boolean);

const wordDiff = (a: string, b: string) => {
  const wa = words(a);
  const wb = words(b);
  return { added: wb.filter((w) => !wa.includes(w)), removed: wa.filter((w) => !wb.includes(w)) };
};

/** Where to load a result from, best first: through the theme's server, as the gallery had it, its thumbnail. */
const sourcesOf = (p: Pick) =>
  [
    /file=/.test(p.url) ? `/lobe/image?src=${encodeURIComponent(p.url)}` : '',
    p.url,
    p.thumb || '',
  ].filter(Boolean);

/** An image that tries the next source when one fails. */
const Img = memo<{ alt: string; gone?: React.ReactNode; pick: Pick; style?: React.CSSProperties }>(({ alt, gone = null, pick, style }) => {
  const sources = useMemo(() => sourcesOf(pick), [pick.url, pick.thumb]);
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [sources]);
  if (i >= sources.length) return gone;
  return (
    <img
      alt={alt}
      draggable={false}
      onError={() => setI((n) => n + 1)}
      src={sources[i]}
      style={style}
    />
  );
});

const CompareModal = memo<{ onClose: () => void; open: boolean }>(({ open, onClose }) => {
  const { cx, styles } = useStyles();
  const { t } = useTranslation();
  const { results: session, server } = useLabResults(open);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [a, setA] = useState<string>();
  const [b, setB] = useState<string>();
  const [mode, setMode] = useState<'slider' | 'side'>('slider');
  const [pos, setPos] = useState(50);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    historyApi
      .list({ limit: 40 })
      .then((r) => setHistory(r.items))
      .catch(() => setHistory([]));
  }, [open]);

  // every image of this session's results, then the history's, newest first, each once
  const picks = useMemo(() => {
    const list: Pick[] = [];
    const seen = new Set<string>();
    const infotexts = new Set<string>();
    for (const r of session) {
      infotexts.add(r.infotext);
      for (const [index, url] of r.images.entries()) {
        if (seen.has(url)) continue;
        seen.add(url);
        list.push({ infotext: r.infotexts?.[index] || r.infotext, key: url, time: r.time, url });
      }
    }
    for (const h of history) {
      // the same job, which the session already has at full size
      if (infotexts.has(h.infotext)) continue;
      for (const img of h.images) {
        if (seen.has(img.url)) continue;
        seen.add(img.url);
        list.push({
          infotext: h.infotext,
          key: img.url,
          thumb: img.thumb ? historyApi.thumbUrl(img.thumb) : undefined,
          time: h.time,
          url: img.url,
        });
      }
    }
    return list.sort((x, y) => y.time - x.time);
  }, [session, history]);

  // newest as B, the one before as A, unless chosen
  const pb = picks.find((p) => p.key === b) || picks[0];
  const pa = picks.find((p) => p.key === a) || picks.find((p) => p !== pb);

  const diff = useMemo(() => {
    if (!pa || !pb) return;
    const ia = parseInfotext(pa.infotext);
    const ib = parseInfotext(pb.infotext);
    const ma = new Map(ia.parameters);
    const mb = new Map(ib.parameters);
    const keys = [...new Set([...ma.keys(), ...mb.keys()])];
    const params = keys
      .filter((k) => ma.get(k) !== mb.get(k))
      .map((k) => ({ a: ma.get(k) ?? '—', b: mb.get(k) ?? '—', key: k }));
    return { negative: wordDiff(ia.negative, ib.negative), params, prompt: wordDiff(ia.prompt, ib.prompt) };
  }, [pa, pb]);

  const move = (e: React.PointerEvent) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    setPos(Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100)));
  };

  const gone = <span className={styles.gone}>{t('lab.compare.gone')}</span>;

  const strip = (label: string, value: string | undefined, set: (k: string) => void) => (
    <div>
      <div className={styles.stripLabel}>{label}</div>
      <div className={styles.strip}>
        {picks.map((p) => (
          <button aria-pressed={p.key === value} key={p.key} onClick={() => set(p.key)} title={new Date(p.time).toLocaleTimeString()} type={'button'}>
            {p.thumb ? <img alt={''} loading={'lazy'} src={p.thumb} /> : <Img alt={''} pick={p} />}
          </button>
        ))}
      </div>
    </div>
  );

  const wordList = (d: { added: string[]; removed: string[] }) =>
    d.added.length + d.removed.length === 0 ? (
      <span style={{ opacity: 0.6 }}>{t('lab.compare.same')}</span>
    ) : (
      <div>
        {d.removed.map((w) => (
          <div className={styles.del} key={`-${w}`}>
            − {w}
          </div>
        ))}
        {d.added.map((w) => (
          <div className={styles.add} key={`+${w}`}>
            + {w}
          </div>
        ))}
      </div>
    );

  return (
    <Modal centered destroyOnClose footer={null} onCancel={onClose} open={open} title={t('lab.compare.title')} width={'min(1500px, 94vw)'}>
      {server === false && <Alert message={t('lab.restart')} showIcon style={{ marginBottom: 12 }} type={'warning'} />}
      {server === undefined ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <Spin />
        </div>
      ) : picks.length < 2 ? (
        <Empty description={t('lab.compare.empty')} />
      ) : (
        <div className={styles.body}>
          <div className={styles.view}>
            {mode === 'slider' ? (
              <div
                className={styles.stage}
                onPointerDown={(e) => {
                  (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                  move(e);
                }}
                onPointerMove={(e) => e.buttons && move(e)}
                ref={stage}
              >
                {pb && <Img alt={'B'} gone={gone} pick={pb} />}
                {pa && <Img alt={'A'} gone={gone} pick={pa} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />}
                <span className={styles.handle} style={{ left: `calc(${pos}% - 1px)` }} />
                <span className={styles.label} style={{ left: 8 }}>
                  A
                </span>
                <span className={styles.label} style={{ right: 8 }}>
                  B
                </span>
              </div>
            ) : (
              <div className={styles.side}>
                <div>
                  {pa && <Img alt={'A'} gone={gone} pick={pa} />}
                  <span className={styles.label} style={{ left: 8 }}>
                    A
                  </span>
                </div>
                <div>
                  {pb && <Img alt={'B'} gone={gone} pick={pb} />}
                  <span className={styles.label} style={{ left: 8 }}>
                    B
                  </span>
                </div>
              </div>
            )}
            <div className={styles.pickers}>
              {strip('A', pa?.key, setA)}
              {strip('B', pb?.key, setB)}
            </div>
          </div>
          <div className={styles.diff}>
            <Segmented
              block
              onChange={(v) => setMode(v as 'slider' | 'side')}
              options={[
                { label: t('lab.compare.slider'), value: 'slider' },
                { label: t('lab.compare.side'), value: 'side' },
              ]}
              value={mode}
            />
            <Button
              icon={<ArrowLeftRight size={13} />}
              onClick={() => {
                setA(pb?.key);
                setB(pa?.key);
              }}
              size={'small'}
            >
              {t('lab.compare.swap')}
            </Button>
            {diff && (
              <>
                <div>
                  <h4>{t('lab.compare.params')}</h4>
                  {diff.params.length === 0 ? (
                    <span style={{ opacity: 0.6 }}>{t('lab.compare.same')}</span>
                  ) : (
                    <table>
                      <tbody>
                        {diff.params.map((p) => (
                          <tr key={p.key}>
                            <td>{p.key}</td>
                            <td className={cx(p.a !== '—' && styles.del)}>{p.a}</td>
                            <td className={styles.add}>{p.b}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <div>
                  <h4>{t('lab.compare.prompt')}</h4>
                  {wordList(diff.prompt)}
                </div>
                <div>
                  <h4>{t('lab.compare.negative')}</h4>
                  {wordList(diff.negative)}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
});

export default CompareModal;
