// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { WorldMapFogLayer } from './WorldMapFogLayer';
import { acquireGLContext } from '../../components/contexts/vfx/webglGate';
import { prepareGLProgram } from '../../components/contexts/vfx/prepareGLProgram';
import { prepareWorldMapCloudLayers } from './worldMapCloudArt';
import { createMapTextureUploadQueue } from './mapTextureUploadQueue';

vi.mock('../../components/contexts/vfx/webglGate', () => ({ acquireGLContext: vi.fn() }));
vi.mock('../../components/contexts/vfx/prepareGLProgram', () => ({ prepareGLProgram: vi.fn() }));
vi.mock('./mapTextureUploadQueue', () => ({ createMapTextureUploadQueue: vi.fn() }));

vi.mock('reactflow', () => {
  const state = { width: 600, height: 400, transform: [0, 0, 1] };
  return {
    useStore: (selector: (value: typeof state) => number) => selector(state),
    useStoreApi: () => ({ getState: () => state, subscribe: () => () => {} }),
  };
});
vi.mock('../../assets/worldMap/worldMapTerrainAssets', () => ({
  worldMapTerrainAssets: [{ x: 0, y: 0 }],
}));
vi.mock('./worldMapCloudArt', () => ({
  cloudLayerSize: 512,
  cloudLayerCount: 4,
  prepareWorldMapCloudLayers: vi.fn(async () => []),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('resets visibility-mask unpack flags before every queued raw cloud upload', async () => {
  const Context = vi.fn<new () => CanvasRenderingContext2D>();
  const context = new Context();
  context.clearRect = vi.fn();
  context.setTransform = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  const GL = vi.fn<new () => WebGL2RenderingContext>();
  const gl = new GL();
  Object.defineProperties(gl, {
    UNPACK_FLIP_Y_WEBGL: { value: 0x9240 },
    UNPACK_PREMULTIPLY_ALPHA_WEBGL: { value: 0x9241 },
  });
  for (const name of [
    'createVertexArray',
    'createBuffer',
    'createTexture',
    'bindVertexArray',
    'bindBuffer',
    'bufferData',
    'enableVertexAttribArray',
    'vertexAttribPointer',
    'bindTexture',
    'texStorage3D',
    'texParameteri',
    'texImage2D',
    'getUniformLocation',
    'deleteProgram',
    'deleteTexture',
    'deleteBuffer',
    'deleteVertexArray',
  ])
    Object.defineProperty(gl, name, { value: vi.fn(() => ({})) });
  const unpack = new Map<number, number | boolean>();
  gl.pixelStorei = vi.fn((key, value) => {
    unpack.set(key, value);
  });
  gl.texSubImage3D = vi.fn(() => {
    // Model the WebGL validation that rejected the previous raw-buffer uploads.
    expect(unpack.get(gl.UNPACK_FLIP_Y_WEBGL)).toBe(false);
    expect(unpack.get(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL)).toBe(false);
  });
  vi.mocked(acquireGLContext).mockReturnValue(gl);
  vi.mocked(prepareGLProgram).mockResolvedValue({});
  const layers = Array.from({ length: 4 }, () => new Uint8Array(512 * 512 * 4));
  vi.mocked(prepareWorldMapCloudLayers).mockResolvedValue(layers);
  const uploads: (() => void)[] = [];
  vi.mocked(createMapTextureUploadQueue).mockReturnValue({
    setActive: vi.fn(),
    dispose: vi.fn(),
    enqueue: (_priority, run) =>
      new Promise<void>((resolve) =>
        uploads.push(() => {
          run();
          resolve();
        }),
      ),
  });
  render(
    <WorldMapFogLayer
      gridCenter={{ x: 0, y: 0 }}
      visibleLocations={[]}
      visibleEdges={[]}
      quality="medium"
      active={false}
    />,
  );
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  expect(uploads).toHaveLength(4);
  expect(unpack.get(gl.UNPACK_FLIP_Y_WEBGL)).toBe(true);
  for (const upload of uploads) {
    // Visibility updates can occur between the separately queued layers.
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    upload();
  }
  expect(gl.texSubImage3D).toHaveBeenCalledTimes(4);
  const uploadedLayers = vi.mocked(gl.texSubImage3D).mock.calls.map((call) => call[10]);
  expect(uploadedLayers).toHaveLength(layers.length);
  uploadedLayers.forEach((layer, index) => expect(layer).toBe(layers[index]));
});

it('reads the soft mask alpha for both fog and clouds throughout a reveal', () => {
  const Context = vi.fn<new () => CanvasRenderingContext2D>();
  const context = new Context();
  context.clearRect = vi.fn();
  context.setTransform = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  const GL = vi.fn<new () => WebGL2RenderingContext>();
  vi.mocked(acquireGLContext).mockReturnValue(new GL());
  const prepare = vi.mocked(prepareGLProgram).mockClear().mockResolvedValue(null);
  render(
    <WorldMapFogLayer
      gridCenter={{ x: 0, y: 0 }}
      visibleLocations={[]}
      visibleEdges={[]}
      quality="high"
      active={false}
    />,
  );
  expect(prepare).toHaveBeenCalledTimes(2);
  const [base, clouds] = prepare.mock.calls;
  // Unpremultiplied white pixels have red = 1 even at the faintest edge.
  for (const shader of [base[2], clouds[1]]) {
    expect(shader).toMatch(/texture\(u_visibilityFrom, \w+\)\.a/);
    expect(shader).toMatch(/texture\(u_visibilityTo, \w+\)\.a/);
  }
});

it('discards completed fog programs when the map unmounts during shader preparation', async () => {
  const Context = vi.fn<new () => CanvasRenderingContext2D>();
  const context = new Context();
  context.fillRect = vi.fn();
  context.clearRect = vi.fn();
  context.setTransform = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  const GL = vi.fn<new () => WebGL2RenderingContext>();
  const gl = new GL();
  gl.deleteProgram = vi.fn();
  gl.createTexture = vi.fn();
  vi.mocked(acquireGLContext).mockReturnValue(gl);
  const complete: ((program: WebGLProgram) => void)[] = [];
  vi.mocked(prepareGLProgram).mockImplementation(
    () => new Promise((resolve) => complete.push(resolve)),
  );
  const view = render(
    <WorldMapFogLayer
      gridCenter={{ x: 0, y: 0 }}
      visibleLocations={[]}
      visibleEdges={[]}
      quality="medium"
      active={false}
    />,
  );
  expect(complete).toHaveLength(2);
  view.unmount();
  await act(async () => complete.forEach((resolve) => resolve({})));
  expect(gl.deleteProgram).toHaveBeenCalledTimes(2);
  expect(gl.createTexture).not.toHaveBeenCalled();
});

it('freezes the departing map during combat transitions and resumes when active again', () => {
  const Context = vi.fn<new () => CanvasRenderingContext2D>();
  const ctx = new Context();
  ctx.clearRect = vi.fn();
  ctx.setTransform = vi.fn();
  ctx.fillRect = vi.fn();
  ctx.save = vi.fn();
  ctx.restore = vi.fn();
  ctx.translate = vi.fn();
  ctx.scale = vi.fn();
  ctx.drawImage = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  const frames = new Map<number, FrameRequestCallback>();
  let next = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++next, callback);
    return next;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  const props = { gridCenter: { x: 0, y: 0 }, visibleLocations: [], visibleEdges: [] };
  const view = render(<WorldMapFogLayer {...props} quality="low" active />);
  expect(frames.size).toBe(1);
  act(() => {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((callback) => callback(1000));
  });
  expect(ctx.drawImage).toHaveBeenCalledOnce();
  view.rerender(<WorldMapFogLayer {...props} quality="low" active={false} />);
  expect(frames.size).toBe(0);
  expect(ctx.drawImage).toHaveBeenCalledOnce();
  view.rerender(<WorldMapFogLayer {...props} quality="low" active />);
  expect(frames.size).toBe(1);
  view.unmount();
  expect(frames.size).toBe(0);
});
