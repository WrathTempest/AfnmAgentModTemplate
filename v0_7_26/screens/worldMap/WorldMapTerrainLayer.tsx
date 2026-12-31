import { memo, useEffect, useRef, useState } from 'react';
import { useStore, useStoreApi, useViewport } from 'reactflow';
import {
  worldMapTerrainAssets,
  worldMapTerrainPreview,
} from '../../assets/worldMap/worldMapTerrainAssets';
import type { GameLocation } from '../../types/location';
import { loadWorldMapTerrainBuffer } from '../../assets/worldMap/terrainBufferCache';
import { preloadWorldMapFallback } from '../../assets/worldMap/worldMapTerrainPreload';
import type { VfxQuality } from '../../components/contexts/vfx/vfxContext';
import { acquireGLContext, releaseGLContext } from '../../components/contexts/vfx/webglGate';
import { createMapTextureUploadQueue } from './mapTextureUploadQueue';
import { getWorldMapArtworkTexture } from '../../assets/worldMap/worldMapArtworkTextures';
import { getWorldMapTerrainImage } from '../../assets/worldMap/worldMapTerrainImages';

const tileSize = 1280;
const tileHalfSize = tileSize / 2;
const fadeDuration = 250;
type TerrainPixels = 320 | 640 | 1280;
const ascendingMips: readonly TerrainPixels[] = [320, 640, 1280];
const descendingMips: readonly TerrainPixels[] = [1280, 640, 320];
const fullTextureUv: readonly [number, number, number, number] = [0, 0, 1, 1];

interface Props {
  gridCenter: { x: number; y: number };
  quality: VfxQuality;
  visibleLocations: GameLocation[];
}

interface TerrainQualitySettings {
  loadLimit: number;
  textureBudget: number;
}

interface Rectangle {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

interface Viewport {
  height: number;
  width: number;
  x: number;
  y: number;
  zoom: number;
}

interface TextureSource {
  kind: 'image' | 'ktx';
  pixels: number;
  url: string;
}

interface TextureEntry {
  bytes: number;
  image?: HTMLImageElement;
  lastRequested: number;
  lastUsed: number;
  priority: number;
  readyAt: number;
  source: TextureSource;
  status: 'failed' | 'loading' | 'queued' | 'ready';
  texture?: WebGLTexture;
}

function terrainMip(url: string, pixels: TerrainPixels): { key: string; source: TextureSource } {
  return { key: `${url}:${pixels}`, source: { kind: 'ktx', url, pixels } };
}

// Resolve immutable mip keys and request descriptors once, rather than making
// arrays, Sets, strings and descriptors for every tile on every camera frame.
const terrainTiles = worldMapTerrainAssets.map((asset) => ({
  asset,
  image: getWorldMapTerrainImage(asset.x, asset.y),
  mips: {
    320: terrainMip(asset.texture, 320),
    640: terrainMip(asset.texture, 640),
    1280: terrainMip(asset.texture, 1280),
  },
}));
type PreparedTerrainTile = (typeof terrainTiles)[number];

interface Renderer {
  activeLoads: number;
  canvas: HTMLCanvasElement;
  cache: Map<string, TextureEntry>;
  compressedFormat: number;
  dirty: boolean;
  disposed: boolean;
  frame: number;
  gl: WebGL2RenderingContext;
  loadLimit: number;
  opacity: WebGLUniformLocation | null;
  offset: WebGLUniformLocation | null;
  program: WebGLProgram;
  queue: TextureEntry[];
  rect: WebGLUniformLocation | null;
  sampler: WebGLUniformLocation | null;
  uvRect: WebGLUniformLocation | null;
  vao: WebGLVertexArrayObject;
  viewport: WebGLUniformLocation | null;
  zoom: WebGLUniformLocation | null;
  uploads: ReturnType<typeof createMapTextureUploadQueue>;
  visibleTiles: PreparedTerrainTile[];
}

// Only an unmounted map is retained. Active maps never share a canvas or WebGL context.
let idleRenderer: Renderer | undefined;

function textureKey(source: TextureSource): string {
  return source.kind === 'ktx' ? `${source.url}:${source.pixels}` : source.url;
}

function terrainPixels(zoom: number): TerrainPixels {
  return zoom <= 0.25 ? 320 : zoom <= 0.5 ? 640 : 1280;
}

function artworkPixels(
  baked: NonNullable<ReturnType<typeof getWorldMapArtworkTexture>>,
  region: { width: number; height: number },
  zoom: number,
): number {
  // Include transparent padding when selecting a mip. Choose the
  // next larger level so zoomed-out artwork stays sharp without reading 22 MB.
  const projected = Math.max(region.width / baked.uv[2], region.height / baked.uv[3]) * zoom;
  let pixels = baked.mipPixels[0];
  for (const size of baked.mipPixels) {
    if (size < projected) break;
    pixels = size;
  }
  return pixels;
}

function residentArtwork(
  renderer: Renderer,
  url: string,
  pixels: number,
  mipPixels: readonly number[],
  includeSmaller = false,
): TextureEntry | undefined {
  for (let index = mipPixels.length - 1; index >= 0; index -= 1) {
    const size = mipPixels[index];
    if (size < pixels) continue;
    const entry = renderer.cache.get(`${url}:${size}`);
    if (entry?.status === 'ready') return entry;
  }
  if (includeSmaller) {
    for (const size of mipPixels) {
      if (size >= pixels) continue;
      const entry = renderer.cache.get(`${url}:${size}`);
      if (entry?.status === 'ready') return entry;
    }
  }
  return undefined;
}

function terrainQualitySettings(quality: VfxQuality): TerrainQualitySettings {
  switch (quality) {
    case 'off':
      return {
        loadLimit: 2,
        textureBudget: 0,
      };
    case 'low':
      return {
        loadLimit: 2,
        textureBudget: 24 * 1024 * 1024,
      };
    case 'medium':
      return {
        loadLimit: 4,
        textureBudget: 48 * 1024 * 1024,
      };
    case 'high':
      return {
        loadLimit: 6,
        textureBudget: 72 * 1024 * 1024,
      };
  }
}

const vertexSource = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_quad;
uniform vec4 u_rect;
uniform vec4 u_uv_rect;
uniform vec2 u_viewport;
uniform vec2 u_offset;
uniform float u_zoom;
out vec2 v_uv;
void main() {
  vec2 screen = (u_rect.xy + a_quad * u_rect.zw) * u_zoom + u_offset;
  gl_Position = vec4(
    screen.x / u_viewport.x * 2.0 - 1.0,
    1.0 - screen.y / u_viewport.y * 2.0,
    0.0,
    1.0
  );
  v_uv = u_uv_rect.xy + a_quad * u_uv_rect.zw;
}`;

const fragmentSource = `#version 300 es
precision mediump float;
uniform sampler2D u_image;
uniform float u_opacity;
in vec2 v_uv;
out vec4 colour;
void main() {
  vec4 sampled = texture(u_image, v_uv);
  float alpha = sampled.a * u_opacity;
  colour = vec4(sampled.rgb * alpha, alpha);
}`;

function intersects(left: number, top: number, width: number, height: number, area: Rectangle) {
  return (
    left < area.right && left + width > area.left && top < area.bottom && top + height > area.top
  );
}

function visibleWorld(viewport: Viewport, overscan: number): Rectangle {
  const zoom = Math.max(viewport.zoom, 0.01);
  return {
    bottom: (viewport.height - viewport.y) / zoom + overscan,
    left: -viewport.x / zoom - overscan,
    right: (viewport.width - viewport.x) / zoom + overscan,
    top: -viewport.y / zoom - overscan,
  };
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return undefined;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.error('World map terrain shader failed:', gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
  return undefined;
}

function gpuFormat(gl: WebGL2RenderingContext): number {
  const s3tc = gl.getExtension('WEBGL_compressed_texture_s3tc');
  return s3tc?.COMPRESSED_RGBA_S3TC_DXT5_EXT ?? 0;
}

function uploadImage(
  renderer: Renderer,
  entry: TextureEntry,
  image: HTMLImageElement | ImageBitmap,
): void {
  const { gl } = renderer;
  const texture = gl.createTexture();
  if (!texture) throw new Error('Could not create a world map texture');
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  const width = 'naturalWidth' in image ? image.naturalWidth : image.width;
  const height = 'naturalHeight' in image ? image.naturalHeight : image.height;
  entry.bytes = Math.ceil(width * height * 4 * (4 / 3));
  entry.readyAt = performance.now();
  entry.status = 'ready';
  entry.texture = texture;
}

function uploadKtx(renderer: Renderer, entry: TextureEntry, buffer: ArrayBuffer): void {
  const { gl } = renderer;
  const view = new DataView(buffer);
  const identifier = [0xab, 0x4b, 0x54, 0x58, 0x20, 0x31, 0x31, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a];
  if (!identifier.every((byte, index) => view.getUint8(index) === byte)) {
    throw new Error('Invalid KTX terrain texture');
  }
  if (view.getUint32(12, true) !== 0x04030201) throw new Error('Unsupported KTX byte order');
  const internalFormat = view.getUint32(28, true);
  if (internalFormat !== renderer.compressedFormat) throw new Error('Unsupported KTX GPU format');
  let width = view.getUint32(36, true);
  let height = view.getUint32(40, true);
  const levelCount = Math.max(1, view.getUint32(56, true));
  let offset = 64 + view.getUint32(60, true);
  const texture = gl.createTexture();
  if (!texture) throw new Error('Could not create a compressed world map texture');
  gl.bindTexture(gl.TEXTURE_2D, texture);
  let bytes = 0;
  let uploadedLevels = 0;
  for (let level = 0; level < levelCount; level += 1) {
    // BC3 rejects non-block-aligned mip levels, including the 10px/5px tail
    // of existing 1280px terrain textures. Clamp to the last complete level.
    if ((width > 2 && width % 4 !== 0) || (height > 2 && height % 4 !== 0)) break;
    const imageSize = view.getUint32(offset, true);
    offset += 4;
    gl.compressedTexImage2D(
      gl.TEXTURE_2D,
      level,
      internalFormat,
      width,
      height,
      0,
      new Uint8Array(buffer, offset, imageSize),
    );
    bytes += imageSize;
    uploadedLevels += 1;
    offset += imageSize + ((4 - (imageSize % 4)) % 4);
    width = Math.max(1, Math.floor(width / 2));
    height = Math.max(1, Math.floor(height / 2));
  }
  if (uploadedLevels === 0) {
    gl.deleteTexture(texture);
    throw new Error('World map texture dimensions are not block aligned');
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, uploadedLevels - 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  entry.bytes = bytes;
  entry.readyAt = performance.now();
  entry.status = 'ready';
  entry.texture = texture;
}

function createRenderer(canvas: HTMLCanvasElement): Renderer | undefined {
  const gl = acquireGLContext(canvas, 'webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    stencil: false,
  });
  if (!gl) return undefined;
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) return undefined;
  const program = gl.createProgram();
  if (!program) return undefined;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('World map terrain program failed:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return undefined;
  }
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  if (!vao || !buffer) return undefined;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  gl.deleteBuffer(buffer);
  const format = gpuFormat(gl);
  const renderer: Renderer = {
    activeLoads: 0,
    canvas,
    cache: new Map(),
    compressedFormat: format,
    dirty: true,
    disposed: false,
    frame: 0,
    gl,
    loadLimit: 6,
    opacity: gl.getUniformLocation(program, 'u_opacity'),
    offset: gl.getUniformLocation(program, 'u_offset'),
    program,
    queue: [],
    rect: gl.getUniformLocation(program, 'u_rect'),
    sampler: gl.getUniformLocation(program, 'u_image'),
    uvRect: gl.getUniformLocation(program, 'u_uv_rect'),
    vao,
    viewport: gl.getUniformLocation(program, 'u_viewport'),
    zoom: gl.getUniformLocation(program, 'u_zoom'),
    uploads: createMapTextureUploadQueue(),
    visibleTiles: [],
  };
  return renderer;
}

function pump(renderer: Renderer): void {
  while (
    !renderer.disposed &&
    renderer.activeLoads < renderer.loadLimit &&
    renderer.queue.length > 0
  ) {
    renderer.queue.sort((left, right) => right.priority - left.priority);
    const entry = renderer.queue.shift();
    if (!entry || entry.status !== 'queued') continue;
    entry.status = 'loading';
    renderer.activeLoads += 1;
    if (entry.source.kind === 'ktx') {
      void loadWorldMapTerrainBuffer(entry.source.url, entry.priority, entry.source.pixels)
        .then((buffer) =>
          renderer.uploads.enqueue(
            () => entry.priority,
            () => uploadKtx(renderer, entry, buffer),
          ),
        )
        .catch((error: unknown) => {
          console.warn('World map GPU texture failed:', error);
          entry.status = 'failed';
        })
        .finally(() => {
          renderer.activeLoads -= 1;
          renderer.dirty = true;
          pump(renderer);
        });
      continue;
    }
    if (entry.source.url === worldMapTerrainPreview.image) {
      void preloadWorldMapFallback()
        .then((image) => {
          renderer.activeLoads -= 1;
          if (renderer.disposed) return;
          try {
            uploadImage(renderer, entry, image);
          } catch (error) {
            console.warn('World map fallback texture failed:', error);
            entry.status = 'failed';
          }
          renderer.dirty = true;
          pump(renderer);
        })
        .catch((error: unknown) => {
          renderer.activeLoads -= 1;
          entry.status = 'failed';
          console.warn('World map fallback failed:', error);
          pump(renderer);
        });
      continue;
    }
    if (typeof createImageBitmap === 'function') {
      // Blob decoding and alpha conversion happen off the main thread. Passing
      // an HTML image to either createImageBitmap or texImage2D does that work
      // synchronously and stalls camera movement as new artwork comes into view.
      void fetch(entry.source.url)
        .then((response) => {
          if (!response.ok) throw new Error(`Could not load world map artwork: ${response.status}`);
          return response.blob();
        })
        .then((blob) => createImageBitmap(blob, { premultiplyAlpha: 'none' }))
        .then((bitmap) =>
          renderer.uploads
            .enqueue(
              () => entry.priority,
              () => uploadImage(renderer, entry, bitmap),
            )
            .finally(() => bitmap.close()),
        )
        .catch((error: unknown) => {
          console.warn('World map image texture failed:', error);
          entry.status = 'failed';
        })
        .finally(() => {
          renderer.activeLoads -= 1;
          renderer.dirty = true;
          pump(renderer);
        });
      continue;
    }
    const image = new Image();
    image.decoding = 'async';
    entry.image = image;
    image.onload = () => {
      entry.image = undefined;
      renderer.activeLoads -= 1;
      if (renderer.disposed) return;
      try {
        uploadImage(renderer, entry, image);
      } catch (error) {
        console.warn('World map image texture failed:', error);
        entry.status = 'failed';
      }
      renderer.dirty = true;
      pump(renderer);
    };
    image.onerror = () => {
      entry.image = undefined;
      renderer.activeLoads -= 1;
      entry.status = 'failed';
      pump(renderer);
    };
    image.src = entry.source.url;
  }
}

function request(renderer: Renderer, source: TextureSource, priority: number): TextureEntry {
  const key = textureKey(source);
  const existing = renderer.cache.get(key);
  if (existing) {
    existing.lastRequested = renderer.frame;
    // Recompute priority when panning: previously visible tiles may now be prefetches.
    existing.priority = priority;
    return existing;
  }
  const entry: TextureEntry = {
    bytes: 0,
    lastRequested: renderer.frame,
    lastUsed: 0,
    priority,
    readyAt: 0,
    source,
    status: 'queued',
  };
  renderer.cache.set(key, entry);
  renderer.queue.push(entry);
  return entry;
}

function draw(
  renderer: Renderer,
  entry: TextureEntry,
  left: number,
  top: number,
  width: number,
  height: number,
  opacity = 1,
  uv: readonly [number, number, number, number] = fullTextureUv,
): void {
  if (!entry.texture) return;
  entry.lastUsed = renderer.frame;
  const { gl } = renderer;
  gl.uniform4f(renderer.rect, left, top, width, height);
  gl.uniform4f(renderer.uvRect, uv[0], uv[1], uv[2], uv[3]);
  gl.uniform1f(renderer.opacity, opacity);
  gl.bindTexture(gl.TEXTURE_2D, entry.texture);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
}

function evict(renderer: Renderer, textureBudget: number): void {
  let bytes = 0;
  for (const entry of renderer.cache.values()) {
    if (entry.status === 'ready') bytes += entry.bytes;
  }
  if (bytes <= textureBudget) return;
  const candidates = [...renderer.cache.values()]
    .filter(
      (entry) =>
        entry.status === 'ready' &&
        entry.lastUsed !== renderer.frame &&
        entry.lastRequested !== renderer.frame,
    )
    .sort((left, right) => left.lastUsed - right.lastUsed);
  for (const entry of candidates) {
    if (bytes <= textureBudget) break;
    if (entry.texture) renderer.gl.deleteTexture(entry.texture);
    renderer.cache.delete(textureKey(entry.source));
    bytes -= entry.bytes;
  }
}

function terrainDetailOpacity(zoom: number): number {
  const fadeStartZoom = 0.2;
  const fadeEndZoom = 0.25;
  const progress = Math.min(1, Math.max(0, (zoom - fadeStartZoom) / (fadeEndZoom - fadeStartZoom)));
  return progress * progress * (3 - 2 * progress);
}

function render(
  renderer: Renderer,
  viewport: Viewport,
  gridCenter: Props['gridCenter'],
  locations: readonly GameLocation[],
  quality: VfxQuality,
  time: number,
): void {
  renderer.frame += 1;
  renderer.dirty = false;
  const visible = visibleWorld(viewport, tileSize / 8);
  const prefetch = visibleWorld(viewport, tileSize);
  const viewportCentre = {
    x: (viewport.width * 0.5 - viewport.x) / Math.max(viewport.zoom, 0.01),
    y: (viewport.height * 0.5 - viewport.y) / Math.max(viewport.zoom, 0.01),
  };
  const preview = request(
    renderer,
    { kind: 'image', pixels: 2240, url: worldMapTerrainPreview.image },
    10000,
  );
  const qualitySettings = terrainQualitySettings(quality);
  renderer.loadLimit = qualitySettings.loadLimit;
  const detailOpacity = terrainDetailOpacity(viewport.zoom);
  const tiles = renderer.visibleTiles;
  tiles.length = 0;
  const pixels = terrainPixels(viewport.zoom);
  for (const prepared of terrainTiles) {
    const { asset: tile, mips } = prepared;
    const left = gridCenter.x + tile.x * tileSize - tileHalfSize;
    const top = gridCenter.y + tile.y * tileSize - tileHalfSize;
    const onScreen = intersects(left, top, tileSize, tileSize, visible);
    if (!intersects(left, top, tileSize, tileSize, prefetch)) continue;
    const distance = Math.hypot(
      left + tileHalfSize - viewportCentre.x,
      top + tileHalfSize - viewportCentre.y,
    );
    const priority = (onScreen ? 3000 : 1000) + Math.max(0, 200 - distance / tileSize);
    let useTileImage = renderer.compressedFormat === 0;
    if (!useTileImage && detailOpacity > 0) {
      // A larger resident texture can satisfy a smaller request without more I/O.
      let resident: TextureEntry | undefined;
      for (const size of ascendingMips) {
        if (size < pixels) continue;
        const entry = renderer.cache.get(mips[size].key);
        if (entry?.status === 'ready') {
          resident = entry;
          break;
        }
      }
      const entry = request(renderer, resident?.source ?? mips[pixels].source, priority);
      // Full-size image uploads cost more GPU memory. Recover visible tiles on demand.
      useTileImage = onScreen && entry.status === 'failed';
    }
    if (useTileImage && detailOpacity > 0 && prepared.image) {
      request(renderer, { kind: 'image', pixels: tileSize, url: prepared.image }, priority);
    }
    if (onScreen) tiles.push(prepared);
  }
  for (const location of locations) {
    const art = location.worldMap?.art;
    if (!art) continue;
    if (!intersects(art.region.x, art.region.y, art.region.width, art.region.height, prefetch))
      continue;
    const onScreen = intersects(
      art.region.x,
      art.region.y,
      art.region.width,
      art.region.height,
      visible,
    );
    const baked =
      renderer.compressedFormat !== 0 ? getWorldMapArtworkTexture(art.image) : undefined;
    const url = baked?.url ?? art.image;
    // Artwork can cover thousands of world pixels. Warm two smaller levels
    // outside view, then request the full displayed resolution on entry.
    const pixels = baked
      ? artworkPixels(baked, art.region, viewport.zoom * (onScreen ? 1 : 0.25))
      : Math.max(art.region.width, art.region.height);
    const resident = baked ? residentArtwork(renderer, url, pixels, baked.mipPixels) : undefined;
    if (url)
      request(
        renderer,
        resident?.source ?? {
          kind: baked ? 'ktx' : 'image',
          pixels,
          url,
        },
        onScreen ? 4000 : 1000,
      );
  }
  // Discard obsolete work before starting requests, including the first frame after a pan.
  renderer.queue = renderer.queue.filter((entry) => {
    if (entry.lastRequested === renderer.frame) return true;
    renderer.cache.delete(textureKey(entry.source));
    return false;
  });
  pump(renderer);

  const { gl } = renderer;
  const canvas = renderer.canvas;
  const width = Math.max(1, Math.ceil(viewport.width));
  const height = Math.max(1, Math.ceil(viewport.height));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  gl.viewport(0, 0, width, height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(renderer.program);
  gl.bindVertexArray(renderer.vao);
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(renderer.sampler, 0);
  gl.uniform2f(renderer.viewport, width, height);
  gl.uniform2f(renderer.offset, viewport.x, viewport.y);
  gl.uniform1f(renderer.zoom, viewport.zoom);

  const previewColumns = worldMapTerrainPreview.maximumX - worldMapTerrainPreview.minimumX + 1;
  const previewRows = worldMapTerrainPreview.maximumY - worldMapTerrainPreview.minimumY + 1;
  if (preview.status === 'ready') {
    draw(
      renderer,
      preview,
      gridCenter.x + worldMapTerrainPreview.minimumX * tileSize - tileHalfSize,
      gridCenter.y + worldMapTerrainPreview.minimumY * tileSize - tileHalfSize,
      previewColumns * tileSize,
      previewRows * tileSize,
    );
  }
  for (const { asset: tile, mips, image } of tiles) {
    const left = gridCenter.x + tile.x * tileSize - tileHalfSize;
    const top = gridCenter.y + tile.y * tileSize - tileHalfSize;
    // Keep a loaded mip visible while a closer zoom loads its higher-resolution replacement.
    let texture = renderer.cache.get(mips[pixels].key);
    if (texture?.status !== 'ready' && image) texture = renderer.cache.get(image);
    if (texture?.status !== 'ready') texture = undefined;
    let fallback: TextureEntry | undefined;
    for (const size of descendingMips) {
      if (size === pixels) continue;
      const entry = renderer.cache.get(mips[size].key);
      if (entry?.status !== 'ready') continue;
      if (!texture) texture = entry;
      else {
        fallback = entry;
        break;
      }
    }
    const detailed = detailOpacity > 0 && texture?.status === 'ready' ? texture : undefined;
    const linearProgress = detailed ? Math.min(1, (time - detailed.readyAt) / fadeDuration) : 0;
    const progress = linearProgress * linearProgress * (3 - 2 * linearProgress) * detailOpacity;
    if (detailed && linearProgress < 1 && fallback) {
      draw(renderer, fallback, left, top, tileSize + 1, tileSize + 1, detailOpacity);
    }
    if (detailed) draw(renderer, detailed, left, top, tileSize + 1, tileSize + 1, progress);
    if (detailed && linearProgress < 1) renderer.dirty = true;
  }

  for (const location of locations) {
    const art = location.worldMap?.art;
    if (!art) continue;
    if (!intersects(art.region.x, art.region.y, art.region.width, art.region.height, visible))
      continue;
    const baked =
      renderer.compressedFormat !== 0 ? getWorldMapArtworkTexture(art.image) : undefined;
    const texture = baked
      ? residentArtwork(
          renderer,
          baked.url,
          artworkPixels(baked, art.region, viewport.zoom),
          baked.mipPixels,
          true,
        )
      : renderer.cache.get(art.image);
    if (texture?.status === 'ready')
      draw(
        renderer,
        texture,
        art.region.x,
        art.region.y,
        art.region.width,
        art.region.height,
        1,
        baked?.uv,
      );
  }

  gl.bindVertexArray(null);
  evict(renderer, qualitySettings.textureBudget);
}

function destroy(renderer: Renderer): void {
  if (renderer.disposed) return;
  renderer.disposed = true;
  renderer.uploads.dispose();
  for (const entry of renderer.cache.values()) {
    if (entry.image) {
      entry.image.onload = null;
      entry.image.onerror = null;
    }
    if (entry.texture) renderer.gl.deleteTexture(entry.texture);
  }
  renderer.gl.deleteVertexArray(renderer.vao);
  renderer.gl.deleteProgram(renderer.program);
  releaseGLContext(renderer.gl);
}

const DomFallback = memo(function DomFallback({ gridCenter, visibleLocations }: Props) {
  const { x, y, zoom } = useViewport();
  const width = useStore((state) => state.width);
  const height = useStore((state) => state.height);
  const visible = visibleWorld({ width, height, x, y, zoom }, tileSize / 8);
  const detailOpacity = terrainDetailOpacity(zoom);
  const previewColumns = worldMapTerrainPreview.maximumX - worldMapTerrainPreview.minimumX + 1;
  const previewRows = worldMapTerrainPreview.maximumY - worldMapTerrainPreview.minimumY + 1;
  return (
    <div
      aria-hidden="true"
      style={{
        left: 0,
        pointerEvents: 'none',
        position: 'absolute',
        top: 0,
        transform: `translate(${x}px, ${y}px) scale(${zoom})`,
        transformOrigin: '0 0',
        zIndex: 2,
      }}
    >
      <img
        alt=""
        decoding="async"
        draggable={false}
        src={worldMapTerrainPreview.image}
        style={{
          height: previewRows * tileSize,
          left: gridCenter.x + worldMapTerrainPreview.minimumX * tileSize - tileHalfSize,
          maxWidth: 'none',
          objectFit: 'fill',
          position: 'absolute',
          top: gridCenter.y + worldMapTerrainPreview.minimumY * tileSize - tileHalfSize,
          width: previewColumns * tileSize,
        }}
      />
      {detailOpacity > 0 &&
        terrainTiles.map(({ asset: tile, image }) => {
          const left = gridCenter.x + tile.x * tileSize - tileHalfSize;
          const top = gridCenter.y + tile.y * tileSize - tileHalfSize;
          if (!image || !intersects(left, top, tileSize, tileSize, visible)) return null;
          return (
            <img
              key={`${tile.x}:${tile.y}`}
              alt=""
              decoding="async"
              draggable={false}
              src={image}
              style={{
                height: tileSize + 1,
                left,
                maxWidth: 'none',
                opacity: detailOpacity,
                position: 'absolute',
                top,
                width: tileSize + 1,
              }}
            />
          );
        })}
      {visibleLocations.map((location) => {
        const art = location.worldMap?.art;
        const src = art?.image;
        if (
          !art ||
          !src ||
          !intersects(art.region.x, art.region.y, art.region.width, art.region.height, visible)
        )
          return null;
        return (
          <img
            key={`${location.name}:${art.image}`}
            alt=""
            decoding="async"
            draggable={false}
            src={src}
            style={{
              height: art.region.height,
              left: art.region.x,
              maxWidth: 'none',
              objectFit: 'fill',
              position: 'absolute',
              top: art.region.y,
              width: art.region.width,
            }}
          />
        );
      })}
    </div>
  );
});

export const WorldMapTerrainLayer = memo(function WorldMapTerrainLayer({
  gridCenter,
  quality,
  visibleLocations,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<Renderer | undefined>(undefined);
  const propsRef = useRef({ gridCenter, quality, visibleLocations });
  const viewportRef = useRef<Viewport>({ height: 0, width: 0, x: 0, y: 0, zoom: 1 });
  const [fallback, setFallback] = useState(false);
  const store = useStoreApi();
  const width = useStore((state) => state.width);
  const height = useStore((state) => state.height);

  useEffect(() => {
    propsRef.current = { gridCenter, quality, visibleLocations };
    if (rendererRef.current) rendererRef.current.dirty = true;
  }, [gridCenter, quality, visibleLocations]);

  useEffect(() => {
    if (quality === 'off') {
      if (idleRenderer) destroy(idleRenderer);
      idleRenderer = undefined;
      return;
    }

    setFallback(false);
    const container = containerRef.current;
    if (!container) return;
    let renderer = idleRenderer;
    idleRenderer = undefined;
    if (renderer?.gl.isContextLost()) {
      destroy(renderer);
      renderer = undefined;
    }
    renderer ??= createRenderer(document.createElement('canvas'));
    if (!renderer) {
      setFallback(true);
      return;
    }
    // A failed read must be retried on the next map visit, even with a retained renderer.
    for (const [key, entry] of renderer.cache) {
      if (entry.status === 'failed') renderer.cache.delete(key);
    }
    const canvas = renderer.canvas;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);
    rendererRef.current = renderer;
    // Keep this binding stable inside asynchronous callbacks.
    const activeRenderer = renderer;
    const syncViewport = (): void => {
      const state = store.getState();
      viewportRef.current = {
        height: state.height,
        width: state.width,
        x: state.transform[0],
        y: state.transform[1],
        zoom: state.transform[2],
      };
      activeRenderer.dirty = true;
    };
    syncViewport();
    const unsubscribe = store.subscribe((state, previous) => {
      if (
        state.width !== previous.width ||
        state.height !== previous.height ||
        state.transform[0] !== previous.transform[0] ||
        state.transform[1] !== previous.transform[1] ||
        state.transform[2] !== previous.transform[2]
      )
        syncViewport();
    });
    const handleContextLost = (event: Event): void => {
      event.preventDefault();
      destroy(activeRenderer);
      setFallback(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    let frame = 0;
    const renderFrame = (time: number): void => {
      if (activeRenderer.dirty && !activeRenderer.disposed) {
        const props = propsRef.current;
        render(
          activeRenderer,
          viewportRef.current,
          props.gridCenter,
          props.visibleLocations,
          props.quality,
          time,
        );
      }
      frame = requestAnimationFrame(renderFrame);
    };
    frame = requestAnimationFrame(renderFrame);
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      rendererRef.current = undefined;
      canvas.remove();
      // Finish in-flight loads, but don't keep loading off-screen queued work.
      for (const entry of activeRenderer.queue) {
        activeRenderer.cache.delete(textureKey(entry.source));
      }
      activeRenderer.queue = [];
      if (idleRenderer) destroy(idleRenderer);
      idleRenderer = activeRenderer.disposed ? undefined : activeRenderer;
    };
  }, [quality, store]);

  if (quality === 'off') return null;

  if (fallback)
    return (
      <DomFallback gridCenter={gridCenter} quality={quality} visibleLocations={visibleLocations} />
    );
  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        height,
        left: 0,
        pointerEvents: 'none',
        position: 'absolute',
        top: 0,
        width,
        zIndex: 2,
      }}
    />
  );
});
