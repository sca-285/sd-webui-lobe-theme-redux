/** Client for the theme's own server routes (scripts/lib/api.py). */

import { isRemote, sharedJson } from '@/scripts/pace';

export interface HistoryImage {
  thumb: string | null;
  url: string;
}
export interface HistoryEntry {
  id: string;
  images: HistoryImage[];
  infotext: string;
  tab: string;
  time: number;
}
export interface LoraInfo {
  alias: string;
  arch: Arch;
  name: string;
  triggerWords: string[];
}
/** Model families, named after Forge Classic (Neo)'s UI presets (plus sd2 and sd3). */
export type Arch =
  | 'sd'
  | 'sd2'
  | 'xl'
  | 'sd3'
  | 'flux'
  | 'klein'
  | 'qwen'
  | 'lumina'
  | 'zit'
  | 'wan'
  | 'anima'
  | 'ernie'
  | 'pid'
  | 'krea'
  | 'unknown';
export interface Choices {
  checkpoints: string[];
  samplers: string[];
  schedulers: string[];
}

const json = async <T,>(input: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(input, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!response.ok) throw new Error(`${input}: ${response.status}`);
  return response.json();
};

/** One generation as the server recorded it (scripts/lib/jobs.py). */
export interface ServerJob {
  error: string;
  /** how many live previews it kept */
  frames: number;
  id: string;
  images: { infotext: string }[];
  infotext: string;
  seq: number;
  status: 'queued' | 'running' | 'done' | 'error';
  time: number;
}
export interface JobList {
  available: boolean;
  jobs: ServerJob[];
  /** whether the WebUI makes live previews at all */
  previews: boolean;
  run: string;
  seq: number;
}

export const jobsApi = {
  frameUrl: (run: string, seq: number, index: number) => `/lobe/jobs/${seq}/frame/${index}?run=${run}`,
  imageUrl: (run: string, seq: number, index: number) => `/lobe/jobs/${seq}/image/${index}?run=${run}`,
  /** The jobs since `after`; undefined when this server has no such route (WebUI not restarted since the update). */
  list: async(after = 0): Promise<JobList | undefined> => {
    try {
      const list = await json<JobList>(`/lobe/jobs?after=${after}`);
      return list.available ? list : undefined;
    } catch {
      return undefined;
    }
  },
};

/** An image in the lineage (scripts/lib/lineage.py). */
export interface LineageNode {
  /** its file is still where it was saved */
  file: boolean;
  height: number;
  id: number;
  infotext: string;
  kind: 'txt2img' | 'img2img' | 'hires' | 'extras' | 'source';
  parent: number | null;
  /** has a parent or children (only in the list of recent ones) */
  related?: boolean;
  time: number;
  width: number;
}

export const lineageApi = {
  clear: () => json<{ deleted: number }>('/lobe/lineage', { method: 'DELETE' }),
  /** the first ancestor, then everything that came from it, nearest first */
  family: (id: number) => json<{ items: LineageNode[] }>(`/lobe/lineage/${id}`).then((r) => r.items),
  imageUrl: (id: number) => `/lobe/lineage/${id}/image`,
  recent: () => json<{ items: LineageNode[] }>('/lobe/lineage').then((r) => r.items),
  thumbUrl: (id: number) => `/lobe/lineage/${id}/thumb`,
};

export const historyApi = {
  add: (entry: { images: { thumb?: string; url: string }[]; infotext: string; tab: string; time: number }) =>
    json<HistoryEntry>('/lobe/history', { body: JSON.stringify(entry), method: 'POST' }),
  clear: () => json<{ deleted: number }>('/lobe/history', { method: 'DELETE' }),
  list: (parameters: { limit?: number; offset?: number; q?: string; tab?: string } = {}) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(parameters)) {
      if (value !== undefined && value !== '') query.set(key, String(value));
    }
    return json<{ items: HistoryEntry[]; total: number }>(`/lobe/history?${query}`);
  },
  remove: (id: string) => json<{ deleted: number }>(`/lobe/history/${id}`, { method: 'DELETE' }),
  thumbUrl: (name: string) => `/lobe/history/thumbs/${name}`,
};

/** Small lists kept on the server (favourite LoRAs, presets, ...). */
export const userdata = {
  get: async <T,>(key: string, fallback: T): Promise<T> => {
    try {
      const { value } = await json<{ value: T | null }>(`/lobe/userdata/${key}`);
      return value ?? fallback;
    } catch {
      return fallback;
    }
  },
  set: (key: string, value: unknown) =>
    json(`/lobe/userdata/${key}`, { body: JSON.stringify({ value }), method: 'PUT' }),
};

export const getLoras = () => json<LoraInfo[]>('/lobe/loras').catch(() => [] as LoraInfo[]);
/** The loaded model. Several parts follow it: they share one answer. */
export const getModel = () =>
  sharedJson<{ arch: Arch; checkpoint: string }>('/lobe/model', isRemote ? 10_000 : 3500).catch(() => ({ arch: 'unknown' as Arch, checkpoint: '' }));
export const getChoices = () =>
  json<Choices>('/lobe/choices').catch(() => ({ checkpoints: [], samplers: [], schedulers: [] }) as Choices);

/** Use from other machines (scripts/lib/remote.py). */
export interface RemoteState {
  addresses: { ip: string; kind: 'lan' | 'tailscale'; name: string; url: string }[];
  devices: { address: string; device: string; id: string; seen: number }[];
  enabled: boolean;
  error: string;
  hasPassword: boolean;
  /** only the browser of the PC that runs the WebUI may change it */
  manageable: boolean;
  openWithoutPassword: boolean;
  port: number;
  /** this page itself came through the door */
  remote: boolean;
  running: boolean;
  windows: boolean;
}

const remoteCall = async<T,>(url: string, method: string, body?: unknown): Promise<T> => {
  const response = await fetch(url, {
    body: body === undefined ? undefined : JSON.stringify(body),
    // a page of another site cannot send this header, so it cannot open the door
    headers: { 'Content-Type': 'application/json', 'X-Lobe': '1' },
    method,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `${url}: ${response.status}`);
  return data;
};

export const remoteApi = {
  change: (change: { enabled?: boolean; password?: string; port?: number }) =>
    remoteCall<RemoteState>('/lobe/remote', 'POST', change),
  forget: (id = '') => remoteCall<RemoteState>(`/lobe/remote/devices?id=${encodeURIComponent(id)}`, 'DELETE'),
  get: () => remoteCall<RemoteState>('/lobe/remote', 'GET'),
  pair: () => remoteCall<{ code: string; seconds: number }>('/lobe/remote/pair', 'POST', {}),
  signOut: () => remoteCall('/lobe-remote/logout', 'POST', {}),
};
