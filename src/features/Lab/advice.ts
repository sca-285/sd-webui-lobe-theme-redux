/**
 * Settings that do not suit the loaded model, each with a value that does.
 *
 * Only what is wrong for the family is mentioned, never a matter of taste:
 * SDXL far under or over a megapixel, CFG on a distilled model, a dozen steps
 * on a full one. The rules know the family (Forge's UI preset, else the server,
 * else the checkpoint's name) and fast variants by the names of the checkpoint
 * and of the LoRAs in the prompt.
 */
import type { Arch } from '@/features/Tools/api';
import { type Ratio, RATIOS, autoBase, sizeFor, suggestionsFor } from '@/features/Tools/sizeTools';

export interface AdviceInput {
  arch: Arch;
  cfg?: number;
  checkpoint: string;
  height?: number;
  hires?: { denoise?: number; upscaler?: string };
  max: number;
  negative: string;
  prompt: string;
  scheduler?: string;
  step: number;
  steps?: number;
  width?: number;
}

export interface AdviceFix {
  cfg?: number;
  hiresDenoise?: number;
  scheduler?: string;
  size?: [number, number];
  steps?: number;
}

export interface Advice {
  fix?: AdviceFix;
  /** also the text's key: lab.advice.<id> */
  id: 'sizeSmall' | 'sizeLarge' | 'cfgFast' | 'cfgLow' | 'cfgHigh' | 'cfgDistilled' | 'stepsFew' | 'stepsMany' | 'scheduler' | 'negative' | 'hiresLatent' | 'hiresHigh';
  values: Record<string, string | number>;
}

/** Families trained with flow matching: Karras-type schedules space their steps wrongly. */
const FLOW = new Set<Arch>(['flux', 'klein', 'krea', 'sd3', 'qwen', 'lumina', 'zit', 'wan', 'anima']);
const FAST_NAME = /lightning|turbo|hyper|dmd2?|schnell|\blcm\b|[_-]lcm/i;
/** De-distilled Flux models take real CFG */
const REAL_CFG = /chroma|de-?distill|dedistill/i;

const loras = (prompt: string) => [...prompt.matchAll(/<(?:lora|lyco):([^:>]+)/gi)].map((m) => m[1]).join(' ');

const closest = (w: number, h: number): Ratio => {
  const off = ([rw, rh]: Ratio) => Math.abs(Math.log(w / h / (rw / rh)));
  const best = [...RATIOS].sort((a, b) => off(a) - off(b))[0];
  return off(best) < 0.12 ? best : [w, h];
};

export const adviceFor = (i: AdviceInput): Advice[] => {
  if (i.arch === 'unknown') return [];
  const list: Advice[] = [];
  const base = autoBase(i.arch);
  const names = `${i.checkpoint} ${loras(i.prompt)}`;
  const fast = FAST_NAME.test(names);
  const usual = suggestionsFor(i.arch, names);

  // the size, against the size the family was trained at
  if (base && i.width && i.height) {
    const ratio = (i.width * i.height) / (base * base);
    const [w, h] = sizeFor(closest(i.width, i.height), base, i.step, i.max);
    const values = { base, height: h, now: `${i.width} × ${i.height}`, width: w };
    // Flux and the later families take about 2 megapixels; SD and SDXL start to repeat the subject well before
    const most = i.arch === 'sd' || i.arch === 'sd2' ? 1.9 : i.arch === 'xl' ? 1.7 : 2.6;
    const differs = w !== i.width || h !== i.height;
    if (differs && ratio < 0.5) list.push({ fix: { size: [w, h] }, id: 'sizeSmall', values });
    else if (differs && ratio > most) list.push({ fix: { size: [w, h] }, id: 'sizeLarge', values });
  }

  const target = usual[Math.min(1, usual.length - 1)];
  if (target && i.cfg !== undefined) {
    const values = { cfg: target.cfg, now: i.cfg };
    const distilled = target.cfg === 1 && !fast;
    if (distilled) {
      if (i.cfg > 1.5 && !REAL_CFG.test(names)) list.push({ fix: { cfg: 1 }, id: 'cfgDistilled', values });
    } else if (fast) {
      if (i.cfg > Math.max(3, target.cfg + 1)) list.push({ fix: { cfg: target.cfg }, id: 'cfgFast', values });
    } else if (i.cfg < 2) {
      list.push({ fix: { cfg: target.cfg }, id: 'cfgLow', values });
    } else if (i.cfg > 14) {
      list.push({ fix: { cfg: target.cfg }, id: 'cfgHigh', values });
    }
  }

  if (target && i.steps !== undefined) {
    const values = { now: i.steps, steps: target.steps };
    const most = Math.max(...usual.map((s) => s.steps));
    // few steps make sense with a low CFG on a merge whose name does not say it is a fast one: cfgLow covers that
    if (fast && i.steps > most * 2.5) list.push({ fix: { steps: target.steps }, id: 'stepsMany', values });
    else if (!fast && target.steps >= 20 && i.steps < 12) list.push({ fix: { steps: target.steps }, id: 'stepsFew', values });
  }

  if (i.scheduler && FLOW.has(i.arch) && /karras|exponential/i.test(i.scheduler)) {
    list.push({ fix: { scheduler: 'Simple' }, id: 'scheduler', values: { now: i.scheduler, scheduler: 'Simple' } });
  }

  if (i.cfg === 1 && i.negative.trim()) list.push({ id: 'negative', values: {} });

  if (i.hires?.denoise !== undefined) {
    const latent = /^latent/i.test(i.hires.upscaler || '');
    const now = i.hires.denoise;
    if (latent && now < 0.5) list.push({ fix: { hiresDenoise: 0.55 }, id: 'hiresLatent', values: { denoise: 0.55, now } });
    else if (!latent && now > 0.65) list.push({ fix: { hiresDenoise: 0.4 }, id: 'hiresHigh', values: { denoise: 0.4, now } });
  }
  return list;
};
