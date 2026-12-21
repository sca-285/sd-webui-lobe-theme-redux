/**
 * Turn a job's live previews (and its final image) into an animated GIF or a
 * WebM video, in the browser: nothing goes to the server.
 */
import { GIFEncoder, applyPalette, quantize } from 'gifenc';

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', () => reject(new Error(`cannot read ${src.slice(0, 40)}`)));
    img.src = src;
  });

/** Frame size: the final image's aspect, at most `max` px on the long side. */
const sizeOf = (img: HTMLImageElement, max: number) => {
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  return { height: Math.round(img.naturalHeight * scale), width: Math.round(img.naturalWidth * scale) };
};

/** The frames in order, the final image held for about a second at the end. */
export const timeline = (frames: string[], final: string | undefined, fps: number) => {
  const list = [...frames];
  if (final) for (let i = 0; i < Math.max(1, Math.round(fps)); i++) list.push(final);
  return list;
};

const draw = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, width: number, height: number) => {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  // previews can be smaller or a different shape than the result: fit them inside
  const s = Math.min(width / img.naturalWidth, height / img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
};

export const toGif = async(sources: string[], fps: number, max = 512, onProgress?: (p: number) => void) => {
  const images = await Promise.all(sources.map(load));
  const { width, height } = sizeOf(images.at(-1)!, max);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const gif = GIFEncoder();
  const delay = Math.round(1000 / fps);
  for (const [i, img] of images.entries()) {
    draw(ctx, img, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), width, height, { delay, palette, repeat: 0 });
    onProgress?.((i + 1) / images.length);
    // let the page breathe between frames
    if (i % 8 === 7) await new Promise<void>((r) => {
      setTimeout(r);
    });
  }
  gif.finish();
  return new Blob([gif.bytes() as unknown as BlobPart], { type: "image/gif" });
};

export const canWebm = () =>
  typeof MediaRecorder !== 'undefined' &&
  ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].some((t) => MediaRecorder.isTypeSupported(t));

export const toWebm = async(sources: string[], fps: number, max = 1024, onProgress?: (p: number) => void) => {
  const images = await Promise.all(sources.map(load));
  const { width, height } = sizeOf(images.at(-1)!, max);
  const canvas = document.createElement('canvas');
  canvas.width = width - (width % 2);
  canvas.height = height - (height % 2);
  const ctx = canvas.getContext('2d')!;
  const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t))!;
  const stream = canvas.captureStream(0);
  const track = stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack;
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6_000_000 });
  const chunks: Blob[] = [];
  recorder.addEventListener('dataavailable', (e) => e.data.size && chunks.push(e.data));
  const stopped = new Promise((r) => {
    recorder.addEventListener('stop', r);
  });
  draw(ctx, images[0], canvas.width, canvas.height);
  recorder.start();
  const step = 1000 / fps;
  for (const [i, img] of images.entries()) {
    draw(ctx, img, canvas.width, canvas.height);
    track.requestFrame();
    onProgress?.((i + 1) / images.length);
    await new Promise<void>((r) => {
      setTimeout(r, step);
    });
  }
  recorder.stop();
  await stopped;
  return new Blob(chunks, { type: 'video/webm' });
};

export const download = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};
