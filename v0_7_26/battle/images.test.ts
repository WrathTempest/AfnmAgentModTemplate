// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { avatarVfxBounds } from '../screens/combat/vfx/avatarVfxBounds';
import { BattleImages } from './images';

vi.mock('../screens/combat/vfx/avatarVfxBounds', () => ({ avatarVfxBounds: vi.fn() }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function fixture() {
  const image = document.createElement('img');
  let decoded: () => void = () => {};
  let failed: (reason: Error) => void = () => {};
  const ready = new Promise<void>((resolve, reject) => {
    decoded = resolve;
    failed = reject;
  });
  const decode = vi.fn(() => ready);
  Object.defineProperty(image, 'decode', { value: decode });
  const create = vi.fn(function () {
    return image;
  });
  vi.stubGlobal('Image', create);
  return { images: new BattleImages(), image, create, decode, decoded, failed };
}

describe('battle image readiness', () => {
  it('decodes uploaded portraits through a readable blob URL', async () => {
    const { images, image, decoded } = fixture();
    const createObjectURL = vi.fn(() => 'blob:uploaded-portrait');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, blob: async () => new Blob(['portrait']) })),
    );

    expect(images.get('customimg://portrait.webp')).toBeUndefined();
    await vi.waitFor(() => expect(image.src).toBe('blob:uploaded-portrait'));
    expect(fetch).toHaveBeenCalledWith('customimg://portrait.webp');
    image.onload?.call(image, new Event('load'));
    decoded();
    await Promise.resolve();

    expect(images.get('customimg://portrait.webp')?.image).toBe(image);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:uploaded-portrait');
  });

  it('waits for decoding before allowing a synchronous canvas draw', async () => {
    const { images, image, create, decode, decoded } = fixture();
    expect(images.get('sprite.webp')).toBeUndefined();
    image.onload?.call(image, new Event('load'));
    expect(decode).toHaveBeenCalledOnce();
    expect(images.get('sprite.webp')).toBeUndefined();
    expect(create).toHaveBeenCalledOnce();
    decoded();
    await Promise.resolve();
    expect(images.get('sprite.webp')?.image).toBe(image);
    expect(image.decoding).toBe('async');
    expect(create).toHaveBeenCalledOnce();
  });

  it('measures cropped poses after decoding, once per loaded image', async () => {
    const { images, image, decoded } = fixture();
    vi.mocked(avatarVfxBounds).mockReturnValue({ left: 2, top: 3, right: 11, bottom: 22 });
    const url = 'mod://portraits/pose.webp';
    images.get(url, true);
    expect(image.crossOrigin).toBe('anonymous');
    image.onload?.call(image, new Event('load'));
    expect(avatarVfxBounds).not.toHaveBeenCalled();
    decoded();
    await Promise.resolve();
    expect(images.get(url, true)?.bounds).toEqual({ x: 2, y: 3, width: 10, height: 20 });
    expect(avatarVfxBounds).toHaveBeenCalledOnce();
  });

  it('keeps failed images out of the draw path without repeated requests', async () => {
    const { images, image, create, failed } = fixture();
    images.get('broken.webp');
    image.onload?.call(image, new Event('load'));
    failed(new Error('decode failed'));
    await Promise.resolve();
    expect(images.get('broken.webp')).toBeUndefined();
    expect(create).toHaveBeenCalledOnce();
  });
});
