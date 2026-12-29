import { describe, expect, it } from 'vitest';

import { type AdviceInput, adviceFor } from './advice';

const xl: AdviceInput = { arch: 'xl', cfg: 6, checkpoint: 'juggernautXL.safetensors', height: 1216, max: 2048, negative: 'bad', prompt: 'a cat', scheduler: 'Karras', step: 8, steps: 28, width: 832 };
const flux: AdviceInput = { ...xl, arch: 'flux', cfg: 1, checkpoint: 'flux1-dev.safetensors', height: 1024, negative: '', scheduler: 'Simple', width: 1024 };
const ids = (i: Partial<AdviceInput>, base = xl) => adviceFor({ ...base, ...i }).map((a) => a.id);

describe('advice for the model', () => {
  it('says nothing about settings that suit the family', () => {
    expect(ids({})).toEqual([]);
    expect(ids({}, flux)).toEqual([]);
    expect(ids({ arch: 'unknown', cfg: 30, width: 64 })).toEqual([]);
  });

  it('keeps the shape when it corrects a size', () => {
    const [a] = adviceFor({ ...xl, height: 768, width: 512 });
    expect(a.id).toBe('sizeSmall');
    expect(a.fix?.size).toEqual([832, 1216]);
    expect(ids({ height: 2048, width: 1536 })).toEqual(['sizeLarge']);
    expect(ids({ height: 1536, width: 1536 }, flux)).toEqual([]);
  });

  it('knows fast variants from the checkpoint or a LoRA', () => {
    expect(ids({ checkpoint: 'dreamshaperXL_lightning' })).toEqual(['cfgFast', 'stepsMany']);
    expect(ids({ cfg: 1.5, prompt: 'a cat <lora:sdxl_lightning_8step:1>', steps: 8 })).toEqual([]);
    expect(ids({ cfg: 1.5, steps: 8 })).toEqual(['cfgLow', 'stepsFew']);
  });

  it('knows distilled guidance and flow matching', () => {
    expect(ids({ cfg: 7, scheduler: 'Karras' }, flux)).toEqual(['cfgDistilled', 'scheduler']);
    expect(ids({ cfg: 4, checkpoint: 'chroma-v1' }, flux)).toEqual([]);
    expect(ids({ negative: 'blurry' }, flux)).toEqual(['negative']);
  });

  it('checks the hires denoising against the upscaler', () => {
    expect(ids({ hires: { denoise: 0.3, upscaler: 'Latent' } })).toEqual(['hiresLatent']);
    expect(ids({ hires: { denoise: 0.75, upscaler: 'R-ESRGAN 4x+' } })).toEqual(['hiresHigh']);
    expect(ids({ hires: { denoise: 0.35, upscaler: 'R-ESRGAN 4x+' } })).toEqual([]);
  });
});
