import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { combatDrawSource } from './combatBitmap';
import type { CombatBitmapRequest, CombatBitmapResponse } from './combatBitmap.worker';
import { clearVfxImages, loadVfxImage } from './vfxImages';

class ImageStub {
  static requests: ImageStub[] = [];
  width = 1024;
  height = 1024;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  decode = vi.fn(async () => {});
  private source = '';
  set src(value: string) {
    this.source = value;
    ImageStub.requests.push(this);
  }
  get src() {
    return this.source;
  }
}

beforeEach(() => {
  clearVfxImages();
  ImageStub.requests = [];
  vi.stubGlobal('Image', ImageStub);
});
afterEach(() => {
  clearVfxImages();
  vi.unstubAllGlobals();
});

function finishLastImage(): void {
  const image = ImageStub.requests.at(-1);
  if (!image) throw new Error('No requested image');
  image.onload?.();
}

describe('combat image residency', () => {
  it('shares the worker-prepared drawing source between preload and first paint', async () => {
    const bitmap = { width: 16, height: 16, close: vi.fn() };
    const jobs: CombatBitmapRequest[] = [];
    class Decoder {
      onmessage?: (event: { data: CombatBitmapResponse }) => void;
      postMessage(job: CombatBitmapRequest) {
        jobs.push(job);
        queueMicrotask(() => this.onmessage?.({ data: { id: job.id, bitmap: new ImageBitmap() } }));
      }
      terminate() {}
    }
    vi.stubGlobal(
      'ImageBitmap',
      class {
        width = bitmap.width;
        height = bitmap.height;
        close = bitmap.close;
      },
    );
    vi.stubGlobal('Worker', Decoder);
    const preload = loadVfxImage('pose.png');
    finishLastImage();
    const image = await preload;
    expect(await loadVfxImage('pose.png')).toBe(image);
    expect(jobs).toHaveLength(1);
    expect(combatDrawSource(image)).toBeInstanceOf(ImageBitmap);
    expect(ImageStub.requests[0].decode).not.toHaveBeenCalled();
    clearVfxImages();
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(combatDrawSource(image)).toBe(image);
  });

  it('decodes uploaded portraits through a readable blob and releases its URL', async () => {
    const create = vi.fn(() => 'blob:uploaded-portrait');
    const revoke = vi.fn();
    vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: revoke });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(new Blob(['portrait']))),
    );
    const ready = loadVfxImage('customimg://portrait.webp');
    await vi.waitFor(() => expect(ImageStub.requests).toHaveLength(1));
    expect(ImageStub.requests[0].src).toBe('blob:uploaded-portrait');
    expect(fetch).toHaveBeenCalledWith('customimg://portrait.webp');
    finishLastImage();
    await ready;
    expect(revoke).toHaveBeenCalledWith('blob:uploaded-portrait');
    expect(loadVfxImage('customimg://portrait.webp')).toBe(ready);
  });

  it('keeps pose decodes resident while large sprite sheets cycle through their own budget', async () => {
    const pose = loadVfxImage('pose.png');
    finishLastImage();
    await pose;
    for (const name of ['sheet-a.png', 'sheet-b.png', 'sheet-c.png']) {
      const ready = loadVfxImage(name, 'sprite');
      const image = ImageStub.requests.at(-1);
      if (!image) throw new Error('Missing sprite sheet');
      image.width = image.height = 4096;
      finishLastImage();
      await ready;
      expect(loadVfxImage('pose.png')).toBe(pose);
    }
    expect(ImageStub.requests).toHaveLength(4);
    const evicted = loadVfxImage('sheet-a.png', 'sprite');
    expect(ImageStub.requests).toHaveLength(5);
    finishLastImage();
    await evicted;
  });

  it('shares a URL requested both as ordinary art and a sprite sheet', async () => {
    const image = loadVfxImage('shared.png');
    expect(loadVfxImage('shared.png', 'sprite')).toBe(image);
    finishLastImage();
    await image;
    expect(loadVfxImage('shared.png')).toBe(image);
    expect(ImageStub.requests).toHaveLength(1);
  });

  it('shares concurrent decodes', async () => {
    const first = loadVfxImage('pose.png');
    expect(loadVfxImage('pose.png')).toBe(first);
    expect(ImageStub.requests).toHaveLength(1);
    finishLastImage();
    await first;
  });

  it('evicts older decoded images when their byte budget is exceeded', async () => {
    const first = loadVfxImage('old.png');
    const image = ImageStub.requests.at(-1);
    if (!image) throw new Error('Missing image');
    image.width = image.height = 4096;
    finishLastImage();
    await first;
    const second = loadVfxImage('new.png');
    const next = ImageStub.requests.at(-1);
    if (!next) throw new Error('Missing image');
    next.width = next.height = 4096;
    finishLastImage();
    await second;
    expect(loadVfxImage('new.png')).toBe(second);
    const reloaded = loadVfxImage('old.png');
    expect(reloaded).not.toBe(first);
    finishLastImage();
    await reloaded;
  });

  it('releases a finished fight without allowing its pending loads into the next cache', async () => {
    const old = loadVfxImage('pose.png');
    const oldImage = ImageStub.requests[0];
    clearVfxImages();
    const current = loadVfxImage('pose.png');
    finishLastImage();
    await current;
    const decoder = vi.fn();
    vi.stubGlobal('Worker', decoder);
    oldImage.onload?.();
    await old;
    expect(decoder).not.toHaveBeenCalled();
    vi.stubGlobal('Worker', undefined);
    expect(oldImage.onload).toBeNull();
    expect(oldImage.onerror).toBeNull();
    expect(loadVfxImage('pose.png')).toBe(current);
    clearVfxImages();
    const reloaded = loadVfxImage('pose.png');
    expect(reloaded).not.toBe(current);
    finishLastImage();
    await reloaded;
  });

  it('allows failed images to be retried', async () => {
    const failed = loadVfxImage('retry.png');
    const rejection = expect(failed).rejects.toThrow('Combat VFX image failed');
    ImageStub.requests[0].onerror?.();
    await rejection;
    const retry = loadVfxImage('retry.png');
    finishLastImage();
    await retry;
    expect(ImageStub.requests).toHaveLength(2);
  });
});
