/**
 * The Lab: tools around generating rather than the look of the page.
 *   VRAM guess   before Generate, whether the next job is likely to run out of VRAM
 *   Advice       settings that do not suit the loaded model, with one that does
 *   Changed      which settings are not at their defaults, and putting them back
 *   Lineage      which image each result was made from
 *   A/B compare  two results with a slider, and what differs in their settings
 *   Timelapse    a job's live previews, played and saved as GIF or WebM
 *   Queue        variants of the current settings, run one after the other
 * Its row sits under Generate (after the image buttons when the theme moved
 * them there); it is added next to the WebUI's blocks, nothing is moved.
 */
import { notification } from 'antd';
import { Suspense, lazy, memo, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { COLUMNS_WIDTH } from '@/hooks/useCompact';
import { bus } from '@/features/Tools/bus';
import { playSound } from '@/features/Tools/sound';
import { $, type GenTab } from '@/scripts/webui';
import { selectors, useAppStore } from '@/store';

import { CHANGED_CSS, watchDefaults } from './changed';
import Row, { type LabFlags } from './Row';
import { startLabCapture } from './store';

const CompareModal = lazy(() => import('./CompareModal'));
const LineageModal = lazy(() => import('./LineageModal'));
const TimelapseModal = lazy(() => import('./TimelapseModal'));
const QueueModal = lazy(() => import('./QueueModal'));

const TABS: GenTab[] = ['txt2img', 'img2img'];
const ROW_CLASS = 'lobe-lab-row';

const CSS = `
.${ROW_CLASS} { width: 100%; flex: none !important; }
/* the VRAM guess says this job will likely run out of memory */
.lobe-oom-danger { box-shadow: 0 0 0 2px var(--lobe-oom, #ff4d4f) inset !important; }
${CHANGED_CSS}`;

const WIDE = `(min-width: ${COLUMNS_WIDTH}px)`;
const hasOwnLine = () => {
  const { classList } = document.documentElement;
  return classList.contains('lobe-portrait') || (classList.contains('lobe-canvas') && matchMedia(WIDE).matches);
};

/** Where the row goes: after the image buttons when they sit under Generate, else after the Generate box. */
const place = (tab: GenTab, host: HTMLElement) => {
  // Canvas and Portrait give it a line of its own, across the whole width
  const own = $(`#tab_${tab} .lobe-studio-switch`);
  if (own && hasOwnLine()) {
    if (own.nextElementSibling !== host) own.after(host);
    return true;
  }
  const buttons = $(`#image_buttons_${tab}`);
  const anchor = buttons?.classList.contains('lobe-image-buttons-top') ? buttons : $(`#${tab}_generate_box`);
  if (!anchor) return false;
  if (anchor.nextElementSibling !== host) anchor.after(host);
  return true;
};

type Tool = 'compare' | 'lineage' | 'timelapse' | 'queue';

const Lab = memo<{ flags: LabFlags }>(({ flags }) => {
  const { t } = useTranslation();
  const setting = useAppStore(selectors.currentSetting);
  const [hosts, setHosts] = useState<Partial<Record<GenTab, HTMLElement>>>({});
  const [open, setOpen] = useState<Tool>();
  const [loaded, setLoaded] = useState<Set<Tool>>(new Set());
  const [toast, holder] = notification.useNotification({ placement: 'bottomRight' });
  const any = Object.values(flags).some(Boolean);

  useEffect(() => {
    if (flags.changed) watchDefaults();
  }, [flags.changed]);

  useEffect(() => (flags.compare || flags.timelapse ? startLabCapture() : undefined), [flags.compare, flags.timelapse]);

  useEffect(() => {
    if (!any) return;
    const style = document.createElement('style');
    style.id = 'lobe-lab-style';
    style.textContent = CSS;
    document.head.append(style);
    const made: Partial<Record<GenTab, HTMLElement>> = {};
    for (const tab of TABS) {
      const host = document.createElement('div');
      host.className = ROW_CLASS;
      host.id = `${tab}_lobe_lab`;
      made[tab] = host;
    }
    setHosts(made);
    // the tabs mount late (Gradio 6) and the image buttons move once the UI is up: follow for a while
    let count = 0;
    const timer = window.setInterval(() => {
      for (const tab of TABS) place(tab, made[tab]!);
      if (++count > 60) window.clearInterval(timer);
    }, 1000);
    const placeAll = () => {
      for (const tab of TABS) place(tab, made[tab]!);
    };
    placeAll();
    const wide = matchMedia(WIDE);
    wide.addEventListener('change', placeAll);
    return () => {
      wide.removeEventListener('change', placeAll);
      window.clearInterval(timer);
      style.remove();
      for (const host of Object.values(made)) host?.remove();
      setHosts({});
    };
  }, [any]);

  useEffect(
    () =>
      bus.on('open:lab', ({ tool }) => {
        setLoaded((s) => new Set(s).add(tool));
        setOpen(tool);
      }),
    [],
  );

  const onQueueDone = ({ done, failed, stopped }: { done: number; failed: number; stopped: boolean }) => {
    const message = stopped ? t('lab.queue.stopped') : t('lab.queue.finished');
    const description = t('lab.queue.summary', { done, failed });
    toast[failed && !done ? 'error' : 'success']({ description, message });
    if (setting.soundEnabled) {
      playSound({ customUrl: setting.soundCustomUrl, kind: failed && !done ? 'error' : 'done', name: setting.soundName, volume: setting.soundVolume });
    }
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(message, { body: description, tag: 'lobe-queue' });
      } catch {
        // some browsers only allow notifications from a service worker
      }
    }
  };

  const close = () => setOpen(undefined);

  return (
    <>
      {holder}
      {TABS.map((tab) => hosts[tab] && createPortal(<Row flags={flags} tab={tab} />, hosts[tab]!, tab))}
      <Suspense fallback={null}>
        {loaded.has('compare') && <CompareModal onClose={close} open={open === 'compare'} />}
        {loaded.has('lineage') && <LineageModal onClose={close} open={open === 'lineage'} />}
        {loaded.has('timelapse') && <TimelapseModal onClose={close} open={open === 'timelapse'} />}
        {loaded.has('queue') && <QueueModal onClose={close} onDone={onQueueDone} open={open === 'queue'} />}
      </Suspense>
    </>
  );
});

export default Lab;
