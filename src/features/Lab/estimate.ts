/**
 * A rough guess, before Generate, of the VRAM the next job needs on top of
 * what is already in use, so a size, batch or hires choice that will run out
 * of memory shows up as amber or red first.
 *
 * Rules of thumb, per megapixel of image and per image in the batch, measured
 * with SDP attention at fp16: the denoiser's activations, and the VAE decode,
 * which is usually the peak (it runs on the full-size image). A checkpoint
 * that is not loaded yet adds its weights. Forge can still move weights out
 * of the way, so red means "likely", not "certain".
 */
import type { Arch } from '@/features/Tools/api';
import { hiresEnabled } from '@/features/Tools/presets';
import { type GenTab, readNumber } from '@/scripts/webui';

const GB = 1024 ** 3;

/** denoiser activations, GB per megapixel per image */
const DENOISE: Partial<Record<Arch, number>> = {
  anima: 2.2,
  flux: 2.4,
  klein: 2,
  krea: 2.4,
  lumina: 2.2,
  qwen: 2.8,
  sd: 1.6,
  sd2: 1.6,
  sd3: 2,
  wan: 2.8,
  xl: 1.3,
  zit: 2.2,
};
/** weights of a model that is not loaded yet, GB (fp16, or fp8 for the large families) */
const WEIGHTS: Partial<Record<Arch, number>> = {
  anima: 5,
  flux: 12,
  klein: 8,
  krea: 12,
  lumina: 6,
  qwen: 20,
  sd: 2.2,
  sd2: 2.6,
  sd3: 6,
  wan: 14,
  xl: 6.9,
  zit: 7,
};
/** VAE decode, GB per megapixel per image */
const VAE_DECODE = 3.1;

export interface Pass {
  batch: number;
  height: number;
  label: 'base' | 'hires';
  width: number;
}

export interface Estimate {
  /** the largest batch size that would fit, if the batch does not */
  fitBatch?: number;
  /** the largest hires scale that would fit, if hires is on and does not fit */
  fitScale?: number;
  /** what the VRAM has free now, GB */
  free: number;
  level: 'ok' | 'warn' | 'danger';
  /** GB the job needs on top of what is in use now */
  need: number;
  passes: (Pass & { decode: number; denoise: number })[];
  /** the VAE decode is the peak: tiled VAE would help */
  vaePeak: boolean;
  weights: number;
}

const mp = (w: number, h: number) => (w * h) / 1e6;

/** The passes the next job will run, from the tab's inputs. */
export const readPasses = (tab: GenTab): Pass[] => {
  const width = readNumber(`${tab}_width`) || 512;
  const height = readNumber(`${tab}_height`) || 512;
  const batch = Math.max(1, readNumber(`${tab}_batch_size`) || 1);
  const passes: Pass[] = [{ batch, height, label: 'base', width }];
  if (tab === 'txt2img' && hiresEnabled()) {
    const rx = readNumber('txt2img_hr_resize_x') || 0;
    const ry = readNumber('txt2img_hr_resize_y') || 0;
    const scale = readNumber('txt2img_hr_scale') || 2;
    const w = rx > 0 ? rx : Math.round(width * scale);
    const h = ry > 0 ? ry : rx > 0 ? Math.round((height * rx) / width) : Math.round(height * scale);
    passes.push({ batch, height: h, label: 'hires', width: w });
  }
  return passes;
};

export const estimate = (
  passes: Pass[],
  arch: Arch,
  gpu: { free: number; total: number; webui?: number },
): Estimate => {
  const per = DENOISE[arch] ?? 1.8;
  // under a GB held by the WebUI: no checkpoint on the GPU yet, its weights come with the job
  const weights = (gpu.webui ?? gpu.total) < GB ? (WEIGHTS[arch] ?? 4) : 0;
  const rows = passes.map((p) => ({
    ...p,
    decode: mp(p.width, p.height) * VAE_DECODE * p.batch,
    denoise: mp(p.width, p.height) * per * p.batch,
  }));
  const peak = Math.max(...rows.map((r) => Math.max(r.decode, r.denoise)));
  const need = peak + weights;
  const free = gpu.free / GB;
  const ratio = need / Math.max(free, 0.01);
  const level = ratio >= 1 ? 'danger' : ratio >= 0.75 ? 'warn' : 'ok';
  const last = rows.at(-1)!;
  const vaePeak = last.decode >= last.denoise;

  let fitBatch: number | undefined;
  let fitScale: number | undefined;
  if (level === 'danger') {
    const perImage = need / last.batch;
    const batch = Math.floor((free * 0.9 - weights) / Math.max(perImage - weights / last.batch, 0.01));
    if (last.batch > 1 && batch >= 1 && batch < last.batch) fitBatch = batch;
    const base = rows[0];
    if (last.label === 'hires') {
      const room = free * 0.9 - weights;
      const perMp = Math.max(VAE_DECODE, per) * base.batch;
      const scale = Math.sqrt(Math.max(room, 0) / perMp / mp(base.width, base.height));
      if (scale >= 1) fitScale = Math.floor(scale * 20) / 20;
    }
  }
  return { fitBatch, fitScale, free, level, need, passes: rows, vaePeak, weights };
};
