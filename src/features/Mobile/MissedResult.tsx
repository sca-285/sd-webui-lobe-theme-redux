/**
 * A phone that sleeps, or loses the network, drops the page's connection. The
 * WebUI finishes the job all the same, but the page never gets the images. This
 * looks the job up on the server when the page is back, and shows them.
 */
import { Modal } from '@lobehub/ui';
import { createStyles } from 'antd-style';
import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type ServerJob, jobsApi } from '@/features/Tools/api';
import { bus } from '@/features/Tools/bus';
import { resultCore } from '@/features/Tools/results';
import { isRemote } from '@/scripts/pace';
import { sleep } from '@/scripts/webui';

const useStyles = createStyles(({ css, token }) => ({
  images: css`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
    gap: 8px;

    img {
      display: block;
      width: 100%;
      border-radius: ${token.borderRadius}px;
    }
  `,
}));

/** Kept for jobs whose result did not show up: long enough for a video, not for ever. */
const LOOK_FOR = 2 * 3600 * 1000;
const GEN_TABS = new Set(['txt2img', 'img2img']);
/** waitForResult() gives the page up to this long to show what it got. */
const PAGE_GRACE = 12_000;

/** The job this page waits for. Phones drop pages from memory, and Gradio 6 reloads after a break. */
const KEY = 'lobe-waiting-for';
const remember = (id?: string) => {
  try {
    if (id) sessionStorage.setItem(KEY, id);
    else sessionStorage.removeItem(KEY);
  } catch {
    // private mode: only the reload case is lost
  }
};
const remembered = () => {
  try {
    return sessionStorage.getItem(KEY) || undefined;
  } catch {
    return undefined;
  }
};

const MissedResult = memo(() => {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const [missed, setMissed] = useState<{ job: ServerJob; run: string } | undefined>();

  useEffect(() => {
    // job id -> whether the page was away at any time while it ran
    const running = new Map<string, boolean>();
    // job id -> what the page showed when it started
    const before = new Map<string, string>();
    const got = new Set<string>();
    let alive = true;

    const away = () => {
      if (!document.hidden && navigator.onLine) return;
      for (const id of running.keys()) running.set(id, true);
    };

    const look = async(id: string, nothingNew = () => true) => {
      await sleep(PAGE_GRACE);
      if (!nothingNew()) return;
      const until = Date.now() + LOOK_FOR;
      while (alive && !got.has(id) && Date.now() < until) {
        if (!document.hidden) {
          const list = await jobsApi.list(0).catch(() => undefined);
          if (list && !list.available) return;
          const job = list?.jobs.find((entry) => entry.id === id);
          if (list && !job) return;
          if (list && job && (job.status === 'done' || job.status === 'error')) {
            remember();
            if (job.images.length > 0 && !got.has(id) && alive) setMissed({ job, run: list.run });
            return;
          }
        }
        await sleep(3000);
      }
    };

    const offs = [
      bus.on('gen:start', ({ id, tab }) => {
        running.set(id, document.hidden || !navigator.onLine);
        before.set(id, resultCore(tab));
        if (GEN_TABS.has(tab)) remember(id);
      }),
      bus.on('gen:result', ({ id }) => {
        got.add(id);
        if (remembered() === id) remember();
      }),
      bus.on('gen:end', ({ id, tab }) => {
        const wasAway = running.get(id) || document.hidden || !navigator.onLine;
        const shown = before.get(id);
        running.delete(id);
        before.delete(id);
        if (wasAway) look(id);
        // weak Wi-Fi or a tunnel breaks connections while the phone still calls itself online:
        // then only the page tells, by showing nothing new
        else if (isRemote && GEN_TABS.has(tab)) look(id, () => resultCore(tab) === shown);
      }),
    ];
    const waiting = remembered();
    if (waiting) look(waiting);
    document.addEventListener('visibilitychange', away);
    window.addEventListener('offline', away);
    return () => {
      alive = false;
      for (const off of offs) off();
      document.removeEventListener('visibilitychange', away);
      window.removeEventListener('offline', away);
    };
  }, []);

  return (
    <Modal
      footer={null}
      onCancel={() => setMissed(undefined)}
      open={Boolean(missed)}
      title={t('mobile.missed.title')}
      width={'min(900px, 94vw)'}
    >
      <p style={{ marginBlock: '0 12px' }}>{t('mobile.missed.desc')}</p>
      <div className={styles.images}>
        {missed?.job.images.map((_, index) => {
          const url = jobsApi.imageUrl(missed.run, missed.job.seq, index);
          return (
            <a href={url} key={index} rel="noreferrer" target="_blank">
              <img alt={''} src={url} />
            </a>
          );
        })}
      </div>
    </Modal>
  );
});

export default MissedResult;
