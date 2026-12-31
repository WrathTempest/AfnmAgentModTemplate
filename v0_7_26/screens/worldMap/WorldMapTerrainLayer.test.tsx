// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTerrainTestFixture } from '../../test/terrainTextureFixture';
import type { GameLocation } from '../../types/location';
import type { VfxQuality } from '../../components/contexts/vfx/vfxContext';

let WorldMapTerrainLayer: typeof import('./WorldMapTerrainLayer').WorldMapTerrainLayer;

const state = vi.hoisted(() => ({
  viewport: { width: 600, height: 600, transform: [300, 300, 1] },
  notify: () => {},
  uploads: vi.fn(),
  imageUploads: vi.fn(),
  contexts: vi.fn(),
  contextLost: false,
  webglAvailable: true,
  compressedAvailable: true,
  draws: vi.fn(),
  release: vi.fn(),
  bakedArtwork: false,
  artworkMips: [4096, 2048, 1024, 512, 256, 128, 64, 32, 16, 8, 4, 2, 1],
  textureParameters: vi.fn(),
  uniforms: vi.fn(),
}));

vi.mock('../../assets/worldMap/worldMapArtworkTextures', () => ({
  getWorldMapArtworkTexture: (image: string) =>
    state.bakedArtwork
      ? { url: `${image}.ktx`, mipPixels: state.artworkMips, uv: [0, 0, 0.75, 0.5] }
      : undefined,
}));

vi.mock('../../assets/worldMap/worldMapTerrainImages', () => ({
  getWorldMapTerrainImage: (x: number, y: number) => `${x}_${y}.png`,
}));

vi.mock('reactflow', () => {
  const store = {
    getState: () => state.viewport,
    subscribe: (
      listener: (next: typeof state.viewport, previous: typeof state.viewport) => void,
    ) => {
      state.notify = () => listener(state.viewport, { ...state.viewport, transform: [] });
      return () => {};
    },
  };
  return {
    useStoreApi: () => store,
    useStore: (selector: (value: typeof state.viewport) => number) => selector(state.viewport),
    useViewport: () => ({
      x: state.viewport.transform[0],
      y: state.viewport.transform[1],
      zoom: state.viewport.transform[2],
    }),
  };
});

vi.mock('../../assets/worldMap/worldMapTerrainAssets', () => ({
  worldMapTerrainPreview: {
    image: 'preview.webp',
    minimumX: 0,
    maximumX: 10,
    minimumY: 0,
    maximumY: 0,
  },
  worldMapTerrainAssets: [
    { texture: 'centre.ktx', x: 0, y: 0 },
    { texture: 'nearby.ktx', x: 1, y: 0 },
    { texture: 'distant.ktx', x: 10, y: 0 },
  ],
}));

vi.mock('../../components/contexts/vfx/webglGate', () => ({
  releaseGLContext: state.release,
  acquireGLContext: (canvas: HTMLCanvasElement) => {
    state.contexts();
    if (!state.webglAvailable) return null;
    return {
      canvas,
      isContextLost: () => state.contextLost,
      createShader: () => ({}),
      shaderSource: () => {},
      compileShader: () => {},
      getShaderParameter: () => true,
      createProgram: () => ({}),
      attachShader: () => {},
      linkProgram: () => {},
      deleteShader: () => {},
      getProgramParameter: () => true,
      createVertexArray: () => ({}),
      createBuffer: () => ({}),
      bindVertexArray: () => {},
      bindBuffer: () => {},
      bufferData: () => {},
      enableVertexAttribArray: () => {},
      vertexAttribPointer: () => {},
      deleteBuffer: () => {},
      getExtension: () =>
        state.compressedAvailable ? { COMPRESSED_RGBA_S3TC_DXT5_EXT: 0x83f3 } : null,
      getUniformLocation: () => null,
      viewport: () => {},
      clearColor: () => {},
      clear: () => {},
      disable: () => {},
      enable: () => {},
      blendFunc: () => {},
      useProgram: () => {},
      activeTexture: () => {},
      uniform1i: () => {},
      uniform2f: () => {},
      uniform1f: () => {},
      uniform4f: state.uniforms,
      createTexture: () => ({}),
      bindTexture: () => {},
      compressedTexImage2D: state.uploads,
      pixelStorei: () => {},
      texImage2D: state.imageUploads,
      generateMipmap: () => {},
      texParameteri: state.textureParameters,
      TEXTURE_MAX_LEVEL: 0x813d,
      drawArrays: state.draws,
      deleteTexture: () => {},
      deleteVertexArray: () => {},
      deleteProgram: () => {},
    };
  },
}));

const frames = new Map<number, FrameRequestCallback>();
const imageRequests: string[] = [];
let nextFrame = 0;
const fetchMock = vi.fn<typeof fetch>();

function location(image: string, x: number): GameLocation {
  return {
    name: image,
    description: '',
    image: '',
    icon: '',
    screenEffect: 'sun',
    music: 'Sect',
    ambience: 'Wind',
    position: { x, y: 0 },
    size: 'normal',
    unlocks: [],
    worldMap: {
      generation: 'variant',
      art: { image: `${image}.png`, region: { x, y: 0, width: 100, height: 100 } },
    },
  };
}

function mount(locations: GameLocation[] = [], quality: VfxQuality = 'low') {
  return render(
    <WorldMapTerrainLayer
      gridCenter={{ x: 0, y: 0 }}
      quality={quality}
      visibleLocations={locations}
    />,
  );
}

async function frame() {
  await act(async () => {
    const callbacks = [...frames.values()];
    frames.clear();
    callbacks.forEach((callback) => callback(performance.now()));
  });
}

function textureResponse(): Response {
  const buffer = new ArrayBuffer(84);
  new Uint8Array(buffer).set([
    0xab, 0x4b, 0x54, 0x58, 0x20, 0x31, 0x31, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  const view = new DataView(buffer);
  for (const [offset, value] of [
    [12, 0x04030201],
    [28, 0x83f3],
    [36, 4],
    [40, 4],
    [52, 1],
    [56, 1],
    [64, 16],
  ]) {
    view.setUint32(offset, value, true);
  }
  return new Response(buffer);
}

function artworkResponse(): Response {
  const response = new Response();
  vi.spyOn(response, 'blob').mockResolvedValue(new Blob(['artwork']));
  return response;
}

beforeEach(async () => {
  vi.resetModules();
  WorldMapTerrainLayer = (await import('./WorldMapTerrainLayer')).WorldMapTerrainLayer;
  state.viewport = { width: 600, height: 600, transform: [300, 300, 1] };
  state.uploads.mockClear();
  state.imageUploads.mockClear();
  state.contexts.mockClear();
  state.contextLost = false;
  state.webglAvailable = true;
  state.compressedAvailable = true;
  state.bakedArtwork = false;
  state.artworkMips = [4096, 2048, 1024, 512, 256, 128, 64, 32, 16, 8, 4, 2, 1];
  state.textureParameters.mockClear();
  state.uniforms.mockClear();
  state.draws.mockClear();
  state.release.mockClear();
  fetchMock.mockReset();
  imageRequests.length = 0;
  frames.clear();
  vi.stubGlobal('React', React);
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal(
    'Image',
    class {
      set src(url: string) {
        imageRequests.push(url);
      }
    },
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('terrain loading', () => {
  it('loads detailed terrain at the reported map zoom on low VFX', async () => {
    state.viewport = { width: 600, height: 600, transform: [300, 300, 0.648] };
    fetchMock.mockImplementation(async () => new Response(createTerrainTestFixture()));
    mount([], 'low');
    await frame();
    await frame();
    expect(state.uploads.mock.calls.some((call) => call[3] === 1280)).toBe(true);
  });

  it('selects and draws the baked non-power-of-two artwork mips across zoom changes', async () => {
    state.bakedArtwork = true;
    state.artworkMips = [2432, 1216, 608, 304, 152, 76];
    state.viewport = { width: 600, height: 600, transform: [300, 300, 0.5] };
    const terrain = createTerrainTestFixture();
    const artwork = createTerrainTestFixture(2432);
    fetchMock.mockImplementation(async (url, options) => {
      const source = url === 'aligned.png.ktx' ? artwork : terrain;
      const range = new Headers(options?.headers).get('Range')?.match(/^bytes=(\d+)-(\d+)$/);
      return new Response(range ? source.slice(Number(range[1]), Number(range[2]) + 1) : source);
    });
    mount(
      [
        {
          ...location('aligned', 0),
          worldMap: {
            generation: 'variant',
            art: {
              image: 'aligned.png',
              region: { x: 0, y: 0, width: 900, height: 500 },
            },
          },
        },
      ],
      'high',
    );
    await frame();
    await frame();
    await frame();
    expect(state.uploads.mock.calls.some((call) => call[3] === 608)).toBe(true);
    expect(state.uniforms).toHaveBeenCalledWith(null, 0, 0, 0.75, 0.5);
    state.viewport = { ...state.viewport, transform: [300, 300, 1] };
    state.notify();
    await frame();
    await frame();
    await frame();
    expect(state.uploads.mock.calls.some((call) => call[3] === 1216)).toBe(true);
    expect(state.uploads.mock.calls.some((call) => call[3] === 38)).toBe(false);
  });

  it('warms the large island artwork with 1.4 MB instead of its full 22 MB while it is offscreen', async () => {
    state.bakedArtwork = true;
    state.viewport = { width: 600, height: 600, transform: [300, 300, 0.511] };
    const tile = createTerrainTestFixture();
    const artwork = createTerrainTestFixture(4096);
    let artworkBytes = 0;
    fetchMock.mockImplementation(async (url, options) => {
      const isArtwork = url === 'island.png.ktx';
      const source = isArtwork ? artwork : tile;
      const range = new Headers(options?.headers).get('Range')?.match(/^bytes=(\d+)-(\d+)$/);
      const bytes = range ? source.slice(Number(range[1]), Number(range[2]) + 1) : source;
      if (isArtwork) artworkBytes += bytes.byteLength;
      return new Response(bytes);
    });
    mount(
      [
        {
          ...location('island', 1000),
          worldMap: {
            generation: 'variant',
            art: {
              image: 'island.png',
              region: { x: 1000, y: 0, width: 2386, height: 2386 },
            },
          },
        },
      ],
      'high',
    );
    await frame();
    await frame();
    await frame();
    expect(artworkBytes).toBeGreaterThan(1024 * 1024);
    expect(artworkBytes).toBeLessThan(1.5 * 1024 * 1024);
  });

  it('streams artwork at its displayed resolution and keeps its previous mip visible during zoom', async () => {
    state.bakedArtwork = true;
    state.viewport = { width: 600, height: 600, transform: [300, 300, 0.5] };
    const tile = createTerrainTestFixture();
    const artwork = createTerrainTestFixture(4096);
    let artworkBytes = 0;
    let blockArtwork = false;
    let finish: (() => void) | undefined;
    fetchMock.mockImplementation(async (url, options) => {
      const isArtwork = url === 'baked.png.ktx';
      const source = isArtwork ? artwork : tile;
      const range = new Headers(options?.headers).get('Range')?.match(/^bytes=(\d+)-(\d+)$/);
      const bytes = range ? source.slice(Number(range[1]), Number(range[2]) + 1) : source;
      if (isArtwork) artworkBytes += bytes.byteLength;
      if (isArtwork && blockArtwork && range?.[1] === '0') {
        return new Promise<Response>((resolve) => {
          finish = () => resolve(new Response(bytes));
        });
      }
      return new Response(bytes);
    });
    mount([location('baked', 0)], 'high');
    await frame();
    await frame();
    await frame();
    expect(artworkBytes).toBeLessThan(32 * 1024);
    expect(state.uploads.mock.calls.some((call) => call[3] === 128)).toBe(true);
    expect(state.uniforms).toHaveBeenCalledWith(null, 0, 0, 0.75, 0.5);
    blockArtwork = true;
    state.viewport = { ...state.viewport, transform: [300, 300, 1] };
    state.uniforms.mockClear();
    state.notify();
    await frame();
    expect(finish).toBeDefined();
    expect(state.uniforms).toHaveBeenCalledWith(null, 0, 0, 0.75, 0.5);
    await act(async () => {
      finish?.();
    });
    await frame();
    await frame();
    expect(state.uploads.mock.calls.some((call) => call[3] === 256)).toBe(true);
    fetchMock.mockClear();
    state.viewport = { ...state.viewport, transform: [300, 300, 0.25] };
    state.notify();
    await frame();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(imageRequests).not.toContain('baked.png');
  });

  it('uploads baked artwork directly as compressed mip levels without image decoding', async () => {
    state.bakedArtwork = true;
    fetchMock.mockImplementation(async () => textureResponse());
    mount([location('baked', 0)]);
    await frame();
    await frame();
    state.draws.mockClear();
    state.viewport = { ...state.viewport, transform: [280, 300, 1] };
    state.notify();
    await frame();
    expect(fetchMock.mock.calls.map(([url]) => url)).toContain('baked.png.ktx');
    expect(imageRequests).not.toContain('baked.png');
    expect(state.imageUploads).not.toHaveBeenCalled();
    expect(state.uploads).toHaveBeenCalled();
    expect(state.draws).toHaveBeenCalled();
    expect(state.uniforms).toHaveBeenCalledWith(null, 0, 0, 0.75, 0.5);
  });

  it('clamps BC3 mip chains before their first invalid block size', async () => {
    fetchMock.mockImplementation(async () => new Response(createTerrainTestFixture()));
    mount([], 'high');
    await frame();
    await frame();
    expect(state.uploads.mock.calls.map((call) => call[3])).not.toContain(10);
    expect(state.uploads.mock.calls.map((call) => call[3])).not.toContain(5);
    expect(state.textureParameters).toHaveBeenCalledWith(undefined, 0x813d, 6);
  });

  it('decodes artwork blobs before uploading and releases each bitmap afterwards', async () => {
    const bitmap: ImageBitmap = { width: 100, height: 100, close: vi.fn() };
    const decode = vi.fn(async () => bitmap);
    vi.stubGlobal('createImageBitmap', decode);
    fetchMock.mockImplementation(async (url) =>
      url === 'nearby.png' ? artworkResponse() : textureResponse(),
    );
    mount([location('nearby', 0)]);
    await frame();
    expect(decode).toHaveBeenCalledWith(expect.any(Blob), { premultiplyAlpha: 'none' });
    expect(state.imageUploads).not.toHaveBeenCalled();
    expect(bitmap.close).not.toHaveBeenCalled();
    await frame();
    expect(state.imageUploads.mock.calls[0][5]).toBe(bitmap);
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(imageRequests).not.toContain('nearby.png');
    state.viewport = { ...state.viewport, transform: [280, 300, 1] };
    state.notify();
    await frame();
    expect(decode).toHaveBeenCalledOnce();
    expect(state.imageUploads).toHaveBeenCalledOnce();
  });

  it('releases a bitmap that finishes decoding after its renderer has been destroyed', async () => {
    const bitmap: ImageBitmap = { width: 100, height: 100, close: vi.fn() };
    let finish: ((bitmap: ImageBitmap) => void) | undefined;
    vi.stubGlobal(
      'createImageBitmap',
      () =>
        new Promise<ImageBitmap>((resolve) => {
          finish = resolve;
        }),
    );
    fetchMock.mockImplementation(async (url) =>
      url === 'nearby.png' ? artworkResponse() : textureResponse(),
    );
    const first = mount([location('nearby', 0)]);
    await frame();
    expect(finish).toBeDefined();
    first.unmount();
    mount([], 'off');
    await act(async () => {
      finish?.(bitmap);
    });
    expect(state.imageUploads).not.toHaveBeenCalled();
    expect(bitmap.close).toHaveBeenCalledOnce();
  });

  it('retries a failed artwork decode on the next map visit', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const bitmap: ImageBitmap = { width: 100, height: 100, close: vi.fn() };
    const decode = vi
      .fn()
      .mockRejectedValueOnce(new Error('Decode failed'))
      .mockResolvedValue(bitmap);
    vi.stubGlobal('createImageBitmap', decode);
    fetchMock.mockImplementation(async (url) =>
      url === 'nearby.png' ? artworkResponse() : textureResponse(),
    );
    const first = mount([location('nearby', 0)]);
    await frame();
    expect(state.imageUploads).not.toHaveBeenCalled();
    first.unmount();
    mount([location('nearby', 0)]);
    await frame();
    expect(decode).toHaveBeenCalledTimes(2);
    await frame();
    expect(state.imageUploads).toHaveBeenCalledOnce();
    expect(bitmap.close).toHaveBeenCalledOnce();
  });

  it('prioritises visible tiles over nearby artwork and never requests distant artwork', async () => {
    let finish: ((response: Response) => void) | undefined;
    fetchMock.mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    const map = mount([location('nearby', 1000), location('distant', 12800)]);
    await frame();
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['centre.ktx']);
    expect(imageRequests).not.toContain('nearby.png');
    expect(imageRequests).not.toContain('distant.png');

    // Pan while the first tile is loading. Its old prefetch must not start afterwards.
    state.viewport = { ...state.viewport, transform: [300 - 25600, 300, 1] };
    state.notify();
    await frame();
    await act(async () => {
      finish?.(textureResponse());
    });
    expect(imageRequests).not.toContain('nearby.png');
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['centre.ktx']);

    state.viewport = { ...state.viewport, transform: [300 - 12800, 300, 1] };
    state.notify();
    await frame();
    expect(imageRequests).toContain('distant.png');
    map.unmount();
  });

  it('reuses the GPU textures and canvas without reads or uploads when the map is reopened', async () => {
    fetchMock.mockImplementation(async () => textureResponse());
    const first = mount();
    await frame();
    await frame();
    await frame();
    expect(state.uploads).toHaveBeenCalled();
    const canvas = first.container.querySelector('canvas');
    first.unmount();
    fetchMock.mockClear();
    state.uploads.mockClear();
    const second = mount();
    await frame();
    expect(second.container.querySelector('canvas')).toBe(canvas);
    expect(state.contexts).toHaveBeenCalledTimes(1);
    expect(state.uploads).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reuses a larger resident mip when zooming out without more I/O or uploads', async () => {
    fetchMock.mockImplementation(async () => new Response(createTerrainTestFixture()));
    mount([], 'high');
    await frame();
    await frame();
    await frame();
    fetchMock.mockClear();
    state.uploads.mockClear();
    state.draws.mockClear();
    state.viewport = { ...state.viewport, transform: [50, 50, 0.25] };
    state.notify();
    await frame();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(state.uploads).not.toHaveBeenCalled();
    expect(state.draws).toHaveBeenCalled();
  });

  it('recreates a lost GPU context using cached buffers', async () => {
    fetchMock.mockImplementation(async () => textureResponse());
    const first = mount();
    await frame();
    await frame();
    await frame();
    first.unmount();
    state.contextLost = true;
    fetchMock.mockClear();
    state.uploads.mockClear();
    mount();
    await frame();
    expect(state.contexts).toHaveBeenCalledTimes(2);
    await frame();
    expect(state.uploads).toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('requests smaller mips when zoomed out and keeps them visible during an upgrade', async () => {
    const tile = createTerrainTestFixture();
    fetchMock.mockImplementation(async (_url, options) => {
      const match = new Headers(options?.headers).get('Range')?.match(/^bytes=(\d+)-(\d+)$/);
      return new Response(match ? tile.slice(Number(match[1]), Number(match[2]) + 1) : tile);
    });
    state.viewport = { width: 100, height: 100, transform: [50, 50, 0.25] };
    mount([], 'high');
    await frame();
    await frame();
    expect(state.uploads.mock.calls[0][3]).toBe(320);
    expect(
      fetchMock.mock.calls.every(([, options]) => new Headers(options?.headers).has('Range')),
    ).toBe(true);

    fetchMock.mockImplementation(() => new Promise<Response>(() => {}));
    state.draws.mockClear();
    state.viewport = { ...state.viewport, transform: [50, 50, 1] };
    state.notify();
    await frame();
    expect(state.draws).toHaveBeenCalled();
    expect(
      fetchMock.mock.calls.filter(
        ([url, options]) =>
          url === 'centre.ktx' && new Headers(options?.headers).get('Range') === 'bytes=0-63',
      ),
    ).toHaveLength(2);
  });

  it('releases the retained context when terrain rendering is disabled', async () => {
    fetchMock.mockImplementation(async () => textureResponse());
    const first = mount();
    await frame();
    first.unmount();
    mount([], 'off');
    expect(state.release).toHaveBeenCalledTimes(1);
  });

  it('retries failed tile reads on the next visit instead of retaining the failure', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error('Temporary file read failure'));
    const first = mount();
    await frame();
    first.unmount();
    fetchMock.mockClear();
    fetchMock.mockImplementation(async () => textureResponse());
    mount();
    await frame();
    expect(fetchMock).toHaveBeenCalled();
    await frame();
    expect(state.uploads).toHaveBeenCalled();
    expect(state.contexts).toHaveBeenCalledTimes(1);
  });

  it('draws the full-resolution tile image when its compressed texture fails on high quality', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const zoom = 0.722845;
    state.viewport = { width: 600, height: 600, transform: [300 - 1280 * zoom, 300, zoom] };
    const tile = createTerrainTestFixture();
    const bitmap: ImageBitmap = { width: 1280, height: 1280, close: vi.fn() };
    vi.stubGlobal('createImageBitmap', async () => bitmap);
    fetchMock.mockImplementation(async (url) => {
      if (url === 'centre.ktx') throw new Error('Tile read failed');
      return url === '0_0.png' ? artworkResponse() : new Response(tile);
    });
    mount([], 'high');
    for (let i = 0; i < 4; i += 1) await frame();
    expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain('0_0.png');

    state.viewport = { width: 1276, height: 860, transform: [300, 300, zoom] };
    state.notify();
    for (let i = 0; i < 3; i += 1) await frame();

    const urls = fetchMock.mock.calls.map(([url]) => url);
    expect(urls.filter((url) => url === 'centre.ktx')).toHaveLength(1);
    expect(urls.filter((url) => url === '0_0.png')).toHaveLength(1);
    expect(urls).not.toContain('1_0.png');
    expect(state.imageUploads.mock.calls.some((call) => call[5] === bitmap)).toBe(true);
    expect(state.uploads.mock.calls.some((call) => call[3] === 1280)).toBe(true);
    expect(state.uniforms).toHaveBeenCalledWith(null, -640, -640, 1281, 1281);
    expect(state.uniforms).toHaveBeenCalledWith(null, 640, -640, 1281, 1281);
  });
});

describe('terrain without GPU support', () => {
  it('shows full-resolution visible terrain while WebGL is unavailable', () => {
    state.webglAvailable = false;
    const view = mount();
    const sources = [...view.container.querySelectorAll('img')].map((image) =>
      image.getAttribute('src'),
    );
    expect(sources).toContain('preview.webp');
    expect(sources).toContain('0_0.png');
    expect(sources).not.toContain('1_0.png');
    expect(sources).not.toContain('10_0.png');
    expect(view.container.querySelector('canvas')).toBeNull();
    expect(state.uploads).not.toHaveBeenCalled();
  });

  it('updates visible tiles after panning and avoids loading detail when zoomed out', () => {
    state.webglAvailable = false;
    const view = mount();
    state.viewport = { ...state.viewport, transform: [300 - 12800, 300, 1] };
    view.rerender(
      <WorldMapTerrainLayer gridCenter={{ x: 0, y: 0 }} quality="low" visibleLocations={[]} />,
    );
    const sources = () =>
      [...view.container.querySelectorAll('img')].map((image) => image.getAttribute('src'));
    expect(sources()).toContain('10_0.png');
    expect(sources()).not.toContain('0_0.png');
    state.viewport = { ...state.viewport, transform: [300, 300, 0.1] };
    view.rerender(
      <WorldMapTerrainLayer gridCenter={{ x: 0, y: 0 }} quality="low" visibleLocations={[]} />,
    );
    expect(sources()).toEqual(['preview.webp']);
  });

  it('retains terrain detail with WebGL but without compressed-texture support', async () => {
    state.compressedAvailable = false;
    mount([], 'high');
    await frame();
    expect(imageRequests).toContain('0_0.png');
    expect(state.uploads).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
