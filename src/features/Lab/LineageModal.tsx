/**
 * Image lineage: the images a result came from and the ones made from it, as a
 * tree from left to right, with what changed at each step.
 */
import { Alert, Button, Empty, Modal, Popconfirm, Spin, message } from 'antd';
import { createStyles } from 'antd-style';
import { ExternalLink, Trash2, Undo2 } from 'lucide-react';
import { memo, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type LineageNode, lineageApi } from '@/features/Tools/api';
import { currentGenTab, pasteParameters } from '@/scripts/webui';

import { type WordDiff, infotextDiff } from './diff';

const useStyles = createStyles(({ css, token }) => ({
  add: css`
    color: ${token.colorSuccess};
  `,
  body: css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 16px;
    height: min(76vh, 900px);

    @media (max-width: 800px) {
      grid-template-columns: minmax(0, 1fr);
      height: auto;
    }
  `,
  branch: css`
    display: flex;
    align-items: center;
  `,
  card: css`
    cursor: pointer;

    flex: none;

    width: 124px;
    padding: 4px;

    font-size: 11px;
    line-height: 1.4;
    color: ${token.colorTextSecondary};
    text-align: start;

    background: ${token.colorFillQuaternary};
    border: 2px solid transparent;
    border-radius: ${token.borderRadiusLG}px;

    & img {
      display: block;
      width: 100%;
      height: 116px;
      object-fit: cover;
      border-radius: ${token.borderRadius}px;
    }

    & b {
      display: block;
      margin-block-start: 4px;
      font-weight: 600;
      color: ${token.colorText};
    }

    &:hover {
      border-color: ${token.colorBorder};
    }

    &[aria-pressed='true'] {
      border-color: ${token.colorPrimary};
    }
  `,
  children: css`
    display: flex;
    flex-direction: column;
    gap: 10px;
  `,
  del: css`
    color: ${token.colorError};
    text-decoration: line-through;
  `,
  detail: css`
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;

    min-height: 0;

    font-size: 12px;

    & > img {
      width: 100%;
      max-height: 300px;
      object-fit: contain;
      background: ${token.colorFillQuaternary};
      border-radius: ${token.borderRadiusLG}px;
    }

    & h4 {
      margin: 0 0 4px;
      font-size: 12px;
      font-weight: 600;
      color: ${token.colorTextSecondary};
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
      width: 36%;
      color: ${token.colorTextTertiary};
    }
  `,
  link: css`
    position: relative;

    /* the line from a parent to each of its children */
    padding-inline-start: 36px;

    &::before {
      content: '';

      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 18px;

      width: 18px;

      border-block-start: 2px solid ${token.colorTextQuaternary};
    }

    &::after {
      content: '';

      position: absolute;
      inset-block: -5px;
      inset-inline-start: 18px;

      border-inline-start: 2px solid ${token.colorTextQuaternary};
    }

    &:first-child::after {
      inset-block-start: 50%;
    }

    &:last-child::after {
      inset-block-end: calc(50% - 2px);
    }

    &:only-child::after {
      display: none;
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

    & button i {
      position: absolute;
      inset-block-end: 3px;
      inset-inline-end: 3px;

      width: 9px;
      height: 9px;

      background: ${token.colorPrimary};
      border: 2px solid ${token.colorBgElevated};
      border-radius: 50%;
    }
  `,
  stub: css`
    flex: none;
    width: 18px;
    margin-inline-end: -18px;
    border-block-start: 2px solid ${token.colorTextQuaternary};
  `,
  tree: css`
    overflow: auto;

    display: flex;

    min-height: 0;
    padding: 16px;

    background: ${token.colorFillQuaternary};
    border-radius: ${token.borderRadiusLG}px;

    & > div {
      margin: auto;
    }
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

const hasWords = (d: WordDiff) => d.added.length + d.removed.length > 0;

const LineageModal = memo<{ onClose: () => void; open: boolean }>(({ open, onClose }) => {
  const { cx, styles } = useStyles();
  const { t } = useTranslation();
  const [toast, holder] = message.useMessage();
  // undefined while loading, null when the server has no lineage (not restarted since the update)
  const [recent, setRecent] = useState<LineageNode[] | null>();
  const [family, setFamily] = useState<LineageNode[]>([]);
  const [selected, setSelected] = useState<number>();

  useEffect(() => {
    if (!open) return;
    let stopped = false;
    const load = () =>
      lineageApi.recent().then(
        (items) => {
          if (stopped) return;
          setRecent((old) => (JSON.stringify(old) === JSON.stringify(items) ? old : items));
          setSelected((id) => id ?? items[0]?.id);
        },
        () => !stopped && setRecent((old) => old ?? null),
      );
    load();
    const timer = window.setInterval(load, 3000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      setSelected(undefined);
    };
  }, [open]);

  useEffect(() => {
    if (selected === undefined) return;
    let stopped = false;
    lineageApi.family(selected).then((items) => !stopped && setFamily(items), () => undefined);
    return () => {
      stopped = true;
    };
  }, [selected, recent]);

  const children = useMemo(() => {
    const map = new Map<number, LineageNode[]>();
    for (const node of family) if (node.parent !== null) map.set(node.parent, [...(map.get(node.parent) || []), node]);
    return map;
  }, [family]);

  const node = family.find((n) => n.id === selected);
  const parent = node && family.find((n) => n.id === node.parent);
  const diff = useMemo(
    () => (node?.infotext && parent?.infotext ? infotextDiff(parent.infotext, node.infotext) : undefined),
    [node, parent],
  );

  const kind = (n: LineageNode) => t(`lab.lineage.kind.${n.kind}` as any) as string;

  const draw = (n: LineageNode) => {
    const kids = children.get(n.id) || [];
    return (
      <div className={styles.branch} key={n.id}>
        <button aria-pressed={n.id === selected} className={styles.card} onClick={() => setSelected(n.id)} type={'button'}>
          <img alt={''} loading={'lazy'} src={lineageApi.thumbUrl(n.id)} />
          <b>{kind(n)}</b>
          {n.width} × {n.height}
        </button>
        {kids.length > 0 && (
          <>
            <span className={styles.stub} />
            <div className={styles.children}>
              {kids.map((k) => (
                <div className={styles.link} key={k.id}>
                  {draw(k)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const wordList = (d: WordDiff) => (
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
    <Modal centered destroyOnClose footer={null} onCancel={onClose} open={open} title={t('lab.lineage.title')} width={'min(1500px, 94vw)'}>
      {holder}
      {recent === null ? (
        <Alert message={t('lab.restart')} showIcon type={'warning'} />
      ) : recent === undefined ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <Spin />
        </div>
      ) : recent.length === 0 ? (
        <Empty description={t('lab.lineage.empty')} />
      ) : (
        <div className={styles.body}>
          <div className={styles.view}>
            <div className={styles.tree} data-lobe-lineage-tree>
              {family[0] && draw(family[0])}
            </div>
            <div className={styles.strip}>
              {recent.map((n) => (
                <button aria-pressed={n.id === selected} key={n.id} onClick={() => setSelected(n.id)} title={`${kind(n)} · ${new Date(n.time).toLocaleString()}`} type={'button'}>
                  <img alt={''} loading={'lazy'} src={lineageApi.thumbUrl(n.id)} />
                  {n.related && <i />}
                </button>
              ))}
            </div>
          </div>
          {node && (
            <div className={styles.detail}>
              <img alt={''} src={node.file ? lineageApi.imageUrl(node.id) : lineageApi.thumbUrl(node.id)} />
              <div>
                <b>{kind(node)}</b> · {node.width} × {node.height} · {new Date(node.time).toLocaleString()}
                {node.kind !== 'source' && !node.file && <div style={{ opacity: 0.65 }}>{t('lab.lineage.gone')}</div>}
                {node.kind === 'source' && <div style={{ opacity: 0.65 }}>{t('lab.lineage.source')}</div>}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {/Steps:\s*\d/.test(node.infotext) && (
                  <Button
                    icon={<Undo2 size={13} />}
                    onClick={async() => {
                      if (await pasteParameters(currentGenTab(), node.infotext)) toast.success(t('tools.history.applied'));
                    }}
                    size={'small'}
                  >
                    {t('lab.lineage.reuse')}
                  </Button>
                )}
                {node.file && (
                  <Button href={lineageApi.imageUrl(node.id)} icon={<ExternalLink size={13} />} size={'small'} target={'_blank'}>
                    {t('lab.lineage.open')}
                  </Button>
                )}
                <Popconfirm
                  description={t('lab.lineage.clearHint')}
                  onConfirm={async() => {
                    await lineageApi.clear();
                    setFamily([]);
                    setRecent([]);
                    setSelected(undefined);
                  }}
                  title={t('lab.lineage.clearConfirm')}
                >
                  <Button danger icon={<Trash2 size={13} />} size={'small'} type={'text'}>
                    {t('lab.lineage.clear')}
                  </Button>
                </Popconfirm>
              </div>
              {diff && (
                <div>
                  <h4>{t('lab.lineage.changes')}</h4>
                  {diff.params.length > 0 && (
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
                  {diff.params.length === 0 && !hasWords(diff.prompt) && !hasWords(diff.negative) && <span style={{ opacity: 0.6 }}>{t('lab.compare.same')}</span>}
                </div>
              )}
              {diff && hasWords(diff.prompt) && (
                <div>
                  <h4>{t('lab.compare.prompt')}</h4>
                  {wordList(diff.prompt)}
                </div>
              )}
              {diff && hasWords(diff.negative) && (
                <div>
                  <h4>{t('lab.compare.negative')}</h4>
                  {wordList(diff.negative)}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
});

export default LineageModal;
