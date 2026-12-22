/**
 * The variant queue: a list of jobs that are the current settings with a few
 * values changed (seed, CFG, steps, sampler, scheduler, denoising, a LoRA's
 * weight, words added to the prompt), run one after the other by setting
 * those inputs and pressing Generate, the way a person would. When the queue
 * ends (or is stopped), every input it touched gets its value back.
 */
import { useSyncExternalStore } from 'react';

import { type ServerJob, jobsApi } from '@/features/Tools/api';
import { bus } from '@/features/Tools/bus';
import { makeThumb, resultSignature, waitForResult } from '@/features/Tools/results';
import {
  type GenTab,
  clickGenerate,
  clickInterrupt,
  numberInput,
  promptBox,
  readDropdown,
  readNumber,
  setDropdown,
  setInputValue,
  sleep,
} from '@/scripts/webui';

export type Field = 'seed' | 'cfg' | 'steps' | 'sampler' | 'scheduler' | 'denoise' | 'lora' | 'prompt';
export const FIELDS: Field[] = ['seed', 'cfg', 'steps', 'sampler', 'scheduler', 'denoise', 'lora', 'prompt'];

export interface Axis {
  field: Field;
  /** the LoRA whose weight changes, for field 'lora' */
  lora?: string;
  values: string[];
}

export interface Job {
  error?: string;
  id: string;
  set: { field: Field; lora?: string; value: string }[];
  status: 'waiting' | 'running' | 'done' | 'failed' | 'skipped';
  tab: GenTab;
  thumb?: string;
}

interface State {
  index: number;
  jobs: Job[];
  running: boolean;
  stopping: boolean;
}

let state: State = { index: -1, jobs: [], running: false, stopping: false };
const listeners = new Set<() => void>();
const update = (next: Partial<State>) => {
  state = { ...state, ...next };
  for (const f of listeners) f();
};
const patchJob = (id: string, patch: Partial<Job>) =>
  update({ jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)) });

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
export const useQueue = () => useSyncExternalStore(subscribe, () => state);

const newId = () => Math.random().toString(36).slice(2, 9);

/** Every combination of the axes' values, as jobs for one tab. */
export const expand = (tab: GenTab, axes: Axis[]): Job[] => {
  const used = axes.filter((a) => a.values.length > 0);
  if (!used.length) return [];
  let combos: Job['set'][] = [[]];
  for (const axis of used) {
    const next: Job['set'][] = [];
    for (const combo of combos) {
      for (const value of axis.values) next.push([...combo, { field: axis.field, lora: axis.lora, value }]);
    }
    combos = next;
  }
  return combos.map((set) => ({ id: newId(), set, status: 'waiting', tab }));
};

/** Seeds for an axis: n random ones, or n counting up from the current seed. */
export const seedValues = (tab: GenTab, n: number, mode: 'random' | 'next') => {
  const current = readNumber(`${tab}_seed`) ?? -1;
  const start = current >= 0 ? current : Math.floor(Math.random() * 4_294_967_295);
  return Array.from({ length: n }, (_, i) =>
    String(mode === 'random' ? Math.floor(Math.random() * 4_294_967_295) : start + i),
  );
};

/** The LoRAs named in the prompt, with their weights. */
export const promptLoras = (tab: GenTab) => {
  const text = promptBox(tab)?.value || '';
  return [...text.matchAll(/<lora:([^:>]+)(?::([\d.-]+))?[^>]*>/g)].map((m) => ({ name: m[1], weight: m[2] || '1' }));
};

const escape = (s: string) => s.replaceAll(/[$()*+.?[\\\]^{|}]/g, '\\$&');

const withLoraWeight = (prompt: string, name: string, weight: string) => {
  const re = new RegExp(`<lora:${escape(name)}(?::[\\d.-]+)?([^>]*)>`);
  return re.test(prompt) ? prompt.replace(re, `<lora:${name}:${weight}$1>`) : `${prompt}, <lora:${name}:${weight}>`;
};

/** the inputs a field sets, as `${tab}_${suffix}` */
const NUMBER_SUFFIX: Partial<Record<Field, string>> = {
  cfg: 'cfg_scale',
  denoise: 'denoising_strength',
  seed: 'seed',
  steps: 'steps',
};
const DROPDOWN_SUFFIX: Partial<Record<Field, string>> = {
  sampler: 'sampling',
  scheduler: 'scheduler',
};

/** What the queue's fields are set to now, to put back afterwards. */
const snapshot = (tab: GenTab) => {
  const numbers: Record<string, string> = {};
  for (const suffix of Object.values(NUMBER_SUFFIX)) numbers[`${tab}_${suffix}`] = numberInput(`${tab}_${suffix}`)?.value ?? '';
  const dropdowns: Record<string, string> = {};
  for (const suffix of Object.values(DROPDOWN_SUFFIX)) dropdowns[`${tab}_${suffix}`] = readDropdown(`${tab}_${suffix}`) ?? '';
  return { dropdowns, numbers, prompt: promptBox(tab)?.value ?? '' };
};
type Snapshot = ReturnType<typeof snapshot>;

const restore = async(tab: GenTab, snap: Snapshot) => {
  for (const [id, value] of Object.entries(snap.numbers)) if (numberInput(id)) setInputValue(numberInput(id), value);
  for (const [id, value] of Object.entries(snap.dropdowns)) {
    if (value && readDropdown(id) !== value) await setDropdown(id, value);
  }
  setInputValue(promptBox(tab), snap.prompt);
};

const apply = async(job: Job, snap: Snapshot) => {
  const { tab } = job;
  let prompt = snap.prompt;
  for (const { field, lora, value } of job.set) {
    const num = NUMBER_SUFFIX[field] && `${tab}_${NUMBER_SUFFIX[field]}`;
    const drop = DROPDOWN_SUFFIX[field] && `${tab}_${DROPDOWN_SUFFIX[field]}`;
    if (num) {
      if (!numberInput(num)) throw new Error(`no ${field} input`);
      setInputValue(numberInput(num), value);
    } else if (drop) {
      if (!(await setDropdown(drop, value))) throw new Error(`${value}: not in the ${field} list`);
    } else if (field === 'lora' && lora) {
      prompt = withLoraWeight(prompt, lora, value);
    } else if (field === 'prompt') {
      prompt = value ? `${prompt.replace(/[\s,]+$/, '')}, ${value}` : prompt;
    }
  }
  // every job starts from the prompt as it was, so additions do not pile up
  setInputValue(promptBox(tab), prompt);
};

const running = (tab: GenTab) => {
  const button = document.querySelector<HTMLElement>(`#${tab}_interrupt`);
  return Boolean(button && button.offsetParent !== null && getComputedStyle(button).display !== 'none');
};

/** Resolves when `check` holds, or with false after `ms`. */
const until = async(check: () => boolean, ms: number) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return true;
    await sleep(250);
  }
  return false;
};

type Outcome = { images: string[] } | { error: string };

/**
 * Press Generate and follow the job on the server, which knows when it starts,
 * when it ends, what it made and why it failed.
 */
const runOnServer = async(tab: GenTab, after: number): Promise<Outcome> => {
  const pressed = { id: '' };
  const offStart = bus.on('gen:start', ({ id, tab: t }) => {
    if (t === tab && !pressed.id) pressed.id = id;
  });
  try {
    // Gradio ignores a click while it still delivers the job before: press again if nothing starts
    let job: ServerJob | undefined;
    for (let press = 0; press < 4 && !job; press++) {
      pressed.id = '';
      clickGenerate(tab);
      const end = Date.now() + 8000;
      while (Date.now() < end && !job) {
        await sleep(400);
        const list = await jobsApi.list(after);
        job = list?.jobs.find((j) => j.id === pressed.id) || list?.jobs.at(-1);
      }
    }
    if (!job) return { error: 'Generate did not start a job' };
    const { id, seq } = job;
    let lost = 0;
    for (;;) {
      const list = await jobsApi.list(seq - 1);
      job = list?.jobs.find((j) => j.id === id);
      // no answer: a busy server, or one that restarted
      if (!job && ++lost > 30) return { error: 'lost contact with the WebUI' };
      if (job) lost = 0;
      if (job?.status === 'error') return { error: job.error };
      if (job?.status === 'done') {
        // the next job can only start once the page has this one
        await until(() => !running(tab), 30_000);
        await sleep(300);
        if (job.images.length === 0) return { error: 'the job ended without an image' };
        return { images: job.images.map((_, i) => jobsApi.imageUrl(list!.run, seq, i)) };
      }
      await sleep(700);
    }
  } finally {
    offStart();
  }
};

/**
 * The same from the page alone: started when the hook reports it or
 * Interrupt shows, ended when the hook reports it or Interrupt has been gone for
 * a second, then the new result in the gallery. For a server without the job
 * record (the WebUI was not restarted since the theme was updated).
 */
const runOnPage = async(tab: GenTab): Promise<Outcome> => {
  const before = resultSignature(tab);
  let started = false;
  let ended = false;
  let jobId = '';
  const offStart = bus.on('gen:start', ({ id, tab: t }) => {
    if (t !== tab || started) return;
    started = true;
    jobId = id;
  });
  const offEnd = bus.on('gen:end', ({ id }) => {
    if (id === jobId) ended = true;
  });
  try {
    clickGenerate(tab);
    if (!(await until(() => started || running(tab), 20_000))) return { error: 'Generate did not start a job' };
    started = true;
    let idle = 0;
    // no time limit while it runs: a long job is still a job
    for (;;) {
      if (ended) break;
      idle = running(tab) ? 0 : idle + 1;
      if (idle >= 4) break;
      await sleep(250);
    }
    const result = await waitForResult(tab, before, 45_000);
    return result?.images.length ? { images: result.images } : { error: 'the job ended without a new image' };
  } finally {
    offStart();
    offEnd();
  }
};

const runOne = async(tab: GenTab): Promise<Outcome> => {
  const list = await jobsApi.list();
  return list ? runOnServer(tab, list.seq) : runOnPage(tab);
};

export interface QueueSummary {
  done: number;
  failed: number;
  stopped: boolean;
}

export const queue = {
  add: (jobs: Job[]) => update({ jobs: [...state.jobs, ...jobs] }),
  clear: () => update({ jobs: state.jobs.filter((j) => j.status === 'running') }),
  remove: (id: string) => update({ jobs: state.jobs.filter((j) => j.id !== id || j.status === 'running') }),
  
  async start(onDone?: (summary: QueueSummary) => void) {
    if (state.running) return;
    const first = state.jobs.find((j) => j.status === 'waiting');
    if (!first) return;
    update({ running: true, stopping: false });
    const snaps = new Map<GenTab, Snapshot>();
    let done = 0;
    let failed = 0;
    for (;;) {
      if (state.stopping) break;
      const index = state.jobs.findIndex((j) => j.status === 'waiting');
      if (index < 0) break;
      const job = state.jobs[index];
      if (!snaps.has(job.tab)) snaps.set(job.tab, snapshot(job.tab));
      update({ index });
      patchJob(job.id, { status: 'running' });
      try {
        await apply(job, snaps.get(job.tab)!);
        await sleep(300);
        const result = await runOne(job.tab);
        if ('error' in result) {
          failed++;
          patchJob(job.id, { error: result.error, status: 'failed' });
        } else {
          done++;
          patchJob(job.id, { status: 'done', thumb: result.images[0] ? await makeThumb(result.images[0], 96) : undefined });
        }
      } catch (error: any) {
        failed++;
        patchJob(job.id, { error: error?.message || String(error), status: 'failed' });
      }
    }
    for (const [tab, snap] of snaps) await restore(tab, snap);
    const stopped = state.stopping;
    update({ index: -1, running: false, stopping: false });
    onDone?.({ done, failed, stopped });
  },
  /** Stop after the job that runs now, or at once (Interrupt) */
stop: (now = false) => {
    if (!state.running) return;
    update({ stopping: true });
    if (now) clickInterrupt(state.jobs[state.index]?.tab);
  },
};
