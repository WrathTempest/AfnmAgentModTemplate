import { memo, useEffect, useMemo, useRef } from 'react';
import { type Edge, useStore, useStoreApi } from 'reactflow';
import { cloudLayerSize, cloudLayerCount, prepareWorldMapCloudLayers } from './worldMapCloudArt';
import { createMapTextureUploadQueue } from './mapTextureUploadQueue';
import { worldMapTerrainAssets } from '../../assets/worldMap/worldMapTerrainAssets';
import type { VfxQuality } from '../../components/contexts/vfx/vfxContext';
import { acquireGLContext } from '../../components/contexts/vfx/webglGate';
import { prepareGLProgram } from '../../components/contexts/vfx/prepareGLProgram';
import type { GameLocation } from '../../types/location';
import { getLocationCenter, getLocationSize } from '../../util/getLocationSize';
import { getMapRoutePoints } from '../../components/mui/graph/mapRoute';

const tileWorldSize = 1280;
const fogBoundsPadding = tileWorldSize;
const visibilityPixelsPerWorldUnit = 1 / 12;
const routeRevealWidth = 975;
const locationRevealMargin = 400;
const locationRevealScale = 1.5;
const locationRevealFadeWidth = 500;
const revealDurationMs = 1800;

interface CloudPass {
  brightness: number;
  driftAmount: number;
  driftSpeed: number;
  opacity: number;
  seedOffset: number;
  size: number;
  spacing: number;
  textureMode: number;
}

const cloudPasses: readonly CloudPass[] = [
  {
    brightness: 0.88,
    driftAmount: 22,
    driftSpeed: 0.035,
    opacity: 0.56,
    seedOffset: 0,
    size: 900,
    spacing: 380,
    textureMode: 0,
  },
  {
    brightness: 0.94,
    driftAmount: 30,
    driftSpeed: 0.05,
    opacity: 0.92,
    seedOffset: 4009,
    size: 600,
    spacing: 130,
    textureMode: 1,
  },
  {
    brightness: 1,
    driftAmount: 38,
    driftSpeed: 0.04,
    opacity: 0.86,
    seedOffset: 9011,
    size: 620,
    spacing: 285,
    textureMode: 2,
  },
];

const vertexShaderSource = `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_quad;

uniform vec2 u_viewportSize;
uniform vec2 u_viewOffset;
uniform float u_zoom;
uniform float u_time;
uniform vec2 u_cloudMin;
uniform float u_cloudSpacing;
uniform float u_cloudSize;
uniform float u_columns;
uniform float u_seedOffset;
uniform float u_driftAmount;
uniform float u_driftSpeed;
uniform float u_textureMode;
uniform sampler2D u_visibilityFrom;
uniform sampler2D u_visibilityTo;
uniform vec2 u_visibilityMin;
uniform vec2 u_visibilitySpan;
uniform float u_revealProgress;

out vec3 v_cloudUv;
flat out float v_renderCloud;

float hash(float value) {
  return fract(sin(value * 91.3458 + 17.123) * 47453.5453);
}

void main() {
  float gridInstance = float(gl_InstanceID);
  float column = mod(gridInstance, u_columns);
  float row = floor(gridInstance / u_columns);
  vec2 gridCell = floor(u_cloudMin / u_cloudSpacing) + vec2(column, row);
  float instance = dot(gridCell, vec2(127.1, 311.7)) + u_seedOffset;
  float seedA = hash(instance + 1.0);
  float seedB = hash(instance + 19.0);
  float seedC = hash(instance + 47.0);
  float phase = seedC * 6.2831853;
  vec2 anchor = (gridCell + 0.5) * u_cloudSpacing;
  anchor += (vec2(seedA, seedB) - 0.5) * u_cloudSpacing * 0.72;
  vec2 drift = vec2(
    sin(u_time * u_driftSpeed * mix(0.75, 1.25, seedA) + phase),
    cos(u_time * u_driftSpeed * mix(0.65, 1.15, seedB) + phase)
  ) * vec2(u_driftAmount, u_driftAmount * 0.38);
  vec2 centre = anchor + drift;
  vec2 visibilityUv = (anchor - u_visibilityMin) / u_visibilitySpan;
  visibilityUv.y = 1.0 - visibilityUv.y;
  float visibility = 0.0;
  if (
    visibilityUv.x >= 0.0 && visibilityUv.x <= 1.0 &&
    visibilityUv.y >= 0.0 && visibilityUv.y <= 1.0
  ) {
    float fromVisibility = texture(u_visibilityFrom, visibilityUv).a;
    float toVisibility = texture(u_visibilityTo, visibilityUv).a;
    visibility = mix(fromVisibility, toVisibility, u_revealProgress);
  }
  float size = u_cloudSize * mix(0.82, 1.3, hash(instance + 73.0));
  vec2 world = centre + (a_quad - 0.5) * size;
  vec2 screen = world * u_zoom + u_viewOffset;
  vec2 clip = vec2(screen.x / u_viewportSize.x * 2.0 - 1.0, 1.0 - screen.y / u_viewportSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  float flippedX = mix(a_quad.x, 1.0 - a_quad.x, step(0.5, hash(instance + 131.0)));
  float textureChoice = hash(instance + 101.0);
  float textureLayer = floor(textureChoice * 4.0);
  if (u_textureMode > 1.5) {
    float detailedIndex = floor(textureChoice * 3.0);
    textureLayer = detailedIndex < 1.0 ? 0.0 : detailedIndex + 1.0;
  } else if (u_textureMode > 0.5) {
    textureLayer = 1.0;
  }
  v_cloudUv = vec3(flippedX, 1.0 - a_quad.y, textureLayer);
  v_renderCloud = 1.0 - step(0.5, visibility);
  // Degenerate the same fully revealed clouds that the fragment shader
  // discards. No fragments need to run for these overlapping quads.
  gl_Position = mix(vec4(2.0, 2.0, 0.0, 1.0), gl_Position, v_renderCloud);
}
`;

const fullscreenVertexShaderSource = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_quad;
void main() {
  gl_Position = vec4(a_quad * 2.0 - 1.0, 0.0, 1.0);
}
`;

const fogFragmentPrelude = `
precision highp float;

uniform sampler2D u_visibilityFrom;
uniform sampler2D u_visibilityTo;
uniform vec2 u_viewportSize;
uniform vec2 u_viewOffset;
uniform float u_zoom;
uniform vec2 u_visibilityMin;
uniform vec2 u_visibilitySpan;
uniform float u_revealProgress;

float visibilityAtFragment() {
  vec2 screen = vec2(gl_FragCoord.x, u_viewportSize.y - gl_FragCoord.y);
  vec2 world = (screen - u_viewOffset) / u_zoom;
  vec2 worldUv = (world - u_visibilityMin) / u_visibilitySpan;
  if (worldUv.x < 0.0 || worldUv.y < 0.0 || worldUv.x > 1.0 || worldUv.y > 1.0) return 0.0;
  vec2 textureUv = vec2(worldUv.x, 1.0 - worldUv.y);
  float fromVisibility = texture(u_visibilityFrom, textureUv).a;
  float toVisibility = texture(u_visibilityTo, textureUv).a;
  return mix(fromVisibility, toVisibility, u_revealProgress);
}
`;

const cloudFragmentShaderSource = `#version 300 es
precision highp float;
uniform highp sampler2DArray u_clouds;
uniform float u_brightness;
uniform float u_opacity;
in vec3 v_cloudUv;
flat in float v_renderCloud;
out vec4 outputColour;

void main() {
  if (v_renderCloud < 0.5) discard;
  vec4 cloud = texture(u_clouds, v_cloudUv);
  outputColour = vec4(cloud.rgb * u_brightness * u_opacity, cloud.a * u_opacity);
}
`;

const baseFragmentShaderSource = `#version 300 es
${fogFragmentPrelude}
out vec4 outputColour;

void main() {
  float alpha = (1.0 - visibilityAtFragment()) * 0.94;
  outputColour = vec4(vec3(0.78, 0.75, 0.68) * alpha, alpha);
}
`;

interface WorldMapFogLayerProps {
  active?: boolean;
  gridCenter: { x: number; y: number };
  quality: VfxQuality;
  visibleEdges: Edge[];
  visibleLocations: GameLocation[];
}

interface FogQualitySettings {
  cloudPasses: readonly CloudPass[];
  idleFrameIntervalMs: number;
  minimumFrameIntervalMs: number;
}

interface WorldBounds {
  height: number;
  left: number;
  top: number;
  width: number;
}

interface RevealPoint {
  name: string;
  radius: number;
  x: number;
  y: number;
}

interface RevealRoute {
  id: string;
  points: { x: number; y: number }[];
}

interface ViewportState {
  height: number;
  width: number;
  x: number;
  y: number;
  zoom: number;
}

interface CloudGrid {
  columns: number;
  instanceCount: number;
  left: number;
  size: number;
  spacing: number;
  top: number;
}

interface CloudLevelOfDetail {
  gridScale: number;
  opacity: number;
  visualScale: number;
}

interface FogUniforms {
  revealProgress: WebGLUniformLocation | null;
  viewOffset: WebGLUniformLocation | null;
  viewportSize: WebGLUniformLocation | null;
  visibilityFrom: WebGLUniformLocation | null;
  visibilityMin: WebGLUniformLocation | null;
  visibilitySpan: WebGLUniformLocation | null;
  visibilityTo: WebGLUniformLocation | null;
  zoom: WebGLUniformLocation | null;
}

interface CloudUniforms extends FogUniforms {
  brightness: WebGLUniformLocation | null;
  cloudMin: WebGLUniformLocation | null;
  cloudSize: WebGLUniformLocation | null;
  cloudSpacing: WebGLUniformLocation | null;
  clouds: WebGLUniformLocation | null;
  columns: WebGLUniformLocation | null;
  driftAmount: WebGLUniformLocation | null;
  driftSpeed: WebGLUniformLocation | null;
  opacity: WebGLUniformLocation | null;
  seedOffset: WebGLUniformLocation | null;
  textureMode: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
}

interface FogRenderer {
  baseProgram: WebGLProgram;
  baseUniforms: FogUniforms;
  cloudReady: boolean;
  cloudProgram: WebGLProgram;
  cloudTexture: WebGLTexture;
  cloudUniforms: CloudUniforms;
  gl: WebGL2RenderingContext;
  quadBuffer: WebGLBuffer;
  revealStartedAt: number;
  vao: WebGLVertexArrayObject;
  visibilityCanvas?: HTMLCanvasElement;
  visibilityFrom: WebGLTexture;
  visibilityTo: WebGLTexture;
}

function fogQualitySettings(quality: VfxQuality): FogQualitySettings {
  switch (quality) {
    case 'off':
      return {
        cloudPasses: [],
        idleFrameIntervalMs: Number.POSITIVE_INFINITY,
        minimumFrameIntervalMs: 0,
      };
    case 'low':
      return {
        cloudPasses: [],
        idleFrameIntervalMs: Number.POSITIVE_INFINITY,
        minimumFrameIntervalMs: 0,
      };
    case 'medium':
      return {
        cloudPasses: [cloudPasses[0], cloudPasses[2]],
        idleFrameIntervalMs: 1000 / 10,
        minimumFrameIntervalMs: 0,
      };
    case 'high':
      return {
        cloudPasses,
        idleFrameIntervalMs: 1000 / 15,
        minimumFrameIntervalMs: 0,
      };
  }
}

function fogUniforms(gl: WebGL2RenderingContext, program: WebGLProgram): FogUniforms {
  return {
    revealProgress: gl.getUniformLocation(program, 'u_revealProgress'),
    viewOffset: gl.getUniformLocation(program, 'u_viewOffset'),
    viewportSize: gl.getUniformLocation(program, 'u_viewportSize'),
    visibilityFrom: gl.getUniformLocation(program, 'u_visibilityFrom'),
    visibilityMin: gl.getUniformLocation(program, 'u_visibilityMin'),
    visibilitySpan: gl.getUniformLocation(program, 'u_visibilitySpan'),
    visibilityTo: gl.getUniformLocation(program, 'u_visibilityTo'),
    zoom: gl.getUniformLocation(program, 'u_zoom'),
  };
}

function cloudUniforms(gl: WebGL2RenderingContext, program: WebGLProgram): CloudUniforms {
  return {
    ...fogUniforms(gl, program),
    brightness: gl.getUniformLocation(program, 'u_brightness'),
    cloudMin: gl.getUniformLocation(program, 'u_cloudMin'),
    cloudSize: gl.getUniformLocation(program, 'u_cloudSize'),
    cloudSpacing: gl.getUniformLocation(program, 'u_cloudSpacing'),
    clouds: gl.getUniformLocation(program, 'u_clouds'),
    columns: gl.getUniformLocation(program, 'u_columns'),
    driftAmount: gl.getUniformLocation(program, 'u_driftAmount'),
    driftSpeed: gl.getUniformLocation(program, 'u_driftSpeed'),
    opacity: gl.getUniformLocation(program, 'u_opacity'),
    seedOffset: gl.getUniformLocation(program, 'u_seedOffset'),
    textureMode: gl.getUniformLocation(program, 'u_textureMode'),
    time: gl.getUniformLocation(program, 'u_time'),
  };
}

function createTexture(gl: WebGL2RenderingContext): WebGLTexture {
  const texture = gl.createTexture();
  if (!texture) throw new Error('World map fog could not create a WebGL texture.');
  return texture;
}

function cloudLevelsOfDetail(zoom: number): CloudLevelOfDetail[] {
  // Keep the denser grid dominant at the widest views so the sparse clouds
  // don't expose the reveal mask. Let the map scale both grids together.
  const visualScale = Math.max(1, 0.3 / Math.max(zoom, 0.125));
  const continuousLevel = Math.log2(visualScale);
  const lowerLevel = Math.floor(continuousLevel);
  const upperLevel = Math.ceil(continuousLevel);
  const lowerScale = 2 ** lowerLevel;
  if (lowerLevel === upperLevel) return [{ gridScale: lowerScale, opacity: 1, visualScale }];

  const rawBlend = continuousLevel - lowerLevel;
  const blend = rawBlend * rawBlend * (3 - 2 * rawBlend);
  return [
    { gridScale: lowerScale, opacity: 1 - blend, visualScale },
    { gridScale: 2 ** upperLevel, opacity: blend, visualScale },
  ].filter((level) => level.opacity > 0.015);
}

function visibleCloudGrid(
  viewport: ViewportState,
  cloudPass: CloudPass,
  levelOfDetail: CloudLevelOfDetail,
): CloudGrid {
  const spacing = cloudPass.spacing * levelOfDetail.gridScale;
  const size = cloudPass.size * levelOfDetail.visualScale;
  const margin = size * 0.7 + cloudPass.driftAmount * levelOfDetail.visualScale;
  const visibleLeft = -viewport.x / viewport.zoom;
  const visibleTop = -viewport.y / viewport.zoom;
  const visibleRight = (viewport.width - viewport.x) / viewport.zoom;
  const visibleBottom = (viewport.height - viewport.y) / viewport.zoom;
  const left = Math.floor((visibleLeft - margin) / spacing) * spacing;
  const top = Math.floor((visibleTop - margin) / spacing) * spacing;
  const columns = Math.ceil((visibleRight + margin - left) / spacing) + 1;
  const rows = Math.ceil((visibleBottom + margin - top) / spacing) + 1;
  return { columns, instanceCount: columns * rows, left, size, spacing, top };
}

function revealRadius(location: GameLocation): number {
  return (getLocationSize(location) / 2 + locationRevealMargin) * locationRevealScale;
}

function drawRevealShape(context: CanvasRenderingContext2D, reveal: RevealPoint): void {
  const fadeStart = Math.max(0, reveal.radius - locationRevealFadeWidth);
  const gradient = context.createRadialGradient(
    reveal.x,
    reveal.y,
    fadeStart,
    reveal.x,
    reveal.y,
    reveal.radius,
  );
  gradient.addColorStop(0, 'white');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(reveal.x, reveal.y, reveal.radius, 0, Math.PI * 2);
  context.fill();
}

function readRouteWaypoints(data: unknown): { x: number; y: number }[] {
  if (!data || typeof data !== 'object' || !('waypoints' in data)) return [];
  const waypoints = data.waypoints;
  if (!Array.isArray(waypoints)) return [];
  return waypoints.filter((point): point is { x: number; y: number } =>
    Boolean(
      point &&
      typeof point === 'object' &&
      'x' in point &&
      'y' in point &&
      typeof point.x === 'number' &&
      typeof point.y === 'number',
    ),
  );
}

function createVisibilityCanvas(
  bounds: WorldBounds,
  reveals: RevealPoint[],
  routes: RevealRoute[],
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(bounds.width * visibilityPixelsPerWorldUnit);
  canvas.height = Math.ceil(bounds.height * visibilityPixelsPerWorldUnit);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('World map fog could not create its visibility mask.');
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.setTransform(
    visibilityPixelsPerWorldUnit,
    0,
    0,
    visibilityPixelsPerWorldUnit,
    -bounds.left * visibilityPixelsPerWorldUnit,
    -bounds.top * visibilityPixelsPerWorldUnit,
  );
  context.fillStyle = 'white';
  context.strokeStyle = 'white';
  context.lineCap = 'round';
  context.lineWidth = routeRevealWidth;
  // Visibility lives in alpha. Blur the stroke itself so no solid edge remains
  // when the animated clouds drift apart. Locations have their own radial fade.
  if (routes.length > 0) {
    context.beginPath();
    for (const route of routes) {
      const [firstPoint, ...remainingPoints] = route.points;
      if (!firstPoint) continue;
      context.moveTo(firstPoint.x, firstPoint.y);
      for (const point of remainingPoints) context.lineTo(point.x, point.y);
    }
    context.filter = 'blur(10px)';
    context.stroke();
    context.filter = 'none';
  }
  for (const reveal of reveals) drawRevealShape(context, reveal);
  return canvas;
}

function drawFallbackFog(
  context: CanvasRenderingContext2D,
  viewport: ViewportState,
  bounds: WorldBounds,
  visibilityCanvas: HTMLCanvasElement | undefined,
): void {
  const width = Math.max(1, Math.ceil(viewport.width));
  const height = Math.max(1, Math.ceil(viewport.height));
  context.clearRect(0, 0, width, height);
  context.fillStyle = 'rgb(199, 191, 174)';
  context.fillRect(0, 0, width, height);

  if (!visibilityCanvas) return;

  context.save();
  context.globalCompositeOperation = 'destination-out';
  context.translate(viewport.x, viewport.y);
  context.scale(viewport.zoom, viewport.zoom);
  context.drawImage(visibilityCanvas, bounds.left, bounds.top, bounds.width, bounds.height);
  context.restore();
}

function uploadVisibility(
  gl: WebGL2RenderingContext,
  texture: WebGLTexture,
  canvas: HTMLCanvasElement,
): void {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
}

function setFogUniforms(
  gl: WebGL2RenderingContext,
  uniforms: FogUniforms,
  renderer: FogRenderer,
  viewport: ViewportState,
  bounds: WorldBounds,
  revealProgress: number,
): void {
  gl.uniform2f(uniforms.viewportSize, viewport.width, viewport.height);
  gl.uniform2f(uniforms.viewOffset, viewport.x, viewport.y);
  gl.uniform1f(uniforms.zoom, viewport.zoom);
  gl.uniform2f(uniforms.visibilityMin, bounds.left, bounds.top);
  gl.uniform2f(uniforms.visibilitySpan, bounds.width, bounds.height);
  gl.uniform1f(uniforms.revealProgress, revealProgress);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, renderer.visibilityFrom);
  gl.uniform1i(uniforms.visibilityFrom, 0);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, renderer.visibilityTo);
  gl.uniform1i(uniforms.visibilityTo, 1);
}

export const WorldMapFogLayer = memo(function WorldMapFogLayer({
  active = true,
  gridCenter,
  quality,
  visibleEdges,
  visibleLocations,
}: WorldMapFogLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const uploadsRef = useRef<ReturnType<typeof createMapTextureUploadQueue> | undefined>(undefined);
  const rendererRef = useRef<FogRenderer | undefined>(undefined);
  const viewportDirtyRef = useRef(true);
  const fallbackContextRef = useRef<CanvasRenderingContext2D | undefined>(undefined);
  const visibilityCanvasRef = useRef<HTMLCanvasElement | undefined>(undefined);
  const store = useStoreApi();
  const width = useStore((state) => state.width);
  const height = useStore((state) => state.height);
  const cloudsEnabled = quality === 'medium' || quality === 'high';
  const initialViewport = store.getState();
  const viewportRef = useRef<ViewportState>({
    height: initialViewport.height,
    width: initialViewport.width,
    x: initialViewport.transform[0],
    y: initialViewport.transform[1],
    zoom: initialViewport.transform[2],
  });

  const bounds = useMemo<WorldBounds>(() => {
    const minimumX = Math.min(...worldMapTerrainAssets.map((tile) => tile.x));
    const maximumX = Math.max(...worldMapTerrainAssets.map((tile) => tile.x));
    const minimumY = Math.min(...worldMapTerrainAssets.map((tile) => tile.y));
    const maximumY = Math.max(...worldMapTerrainAssets.map((tile) => tile.y));
    const left = gridCenter.x + minimumX * tileWorldSize - tileWorldSize / 2 - fogBoundsPadding;
    const top = gridCenter.y + minimumY * tileWorldSize - tileWorldSize / 2 - fogBoundsPadding;
    return {
      height: (maximumY - minimumY + 1) * tileWorldSize + fogBoundsPadding * 2,
      left,
      top,
      width: (maximumX - minimumX + 1) * tileWorldSize + fogBoundsPadding * 2,
    };
  }, [gridCenter.x, gridCenter.y]);

  const reveals = useMemo<RevealPoint[]>(
    () =>
      visibleLocations.map((location) => {
        return {
          name: location.name,
          radius: revealRadius(location),
          ...getLocationCenter(location),
        };
      }),
    [visibleLocations],
  );

  const routes = useMemo<RevealRoute[]>(() => {
    const revealsByName = new Map(reveals.map((reveal) => [reveal.name, reveal]));
    return visibleEdges.flatMap((edge) => {
      const source = revealsByName.get(edge.source);
      const target = revealsByName.get(edge.target);
      return source && target
        ? [
            {
              id: edge.id,
              points: getMapRoutePoints(source, target, edge.id, readRouteWaypoints(edge.data)),
            },
          ]
        : [];
    });
  }, [reveals, visibleEdges]);

  const revealsRef = useRef(reveals);
  const routesRef = useRef(routes);
  revealsRef.current = reveals;
  routesRef.current = routes;

  useEffect(() => {
    const syncViewport = (): void => {
      const state = store.getState();
      viewportRef.current = {
        height: state.height,
        width: state.width,
        x: state.transform[0],
        y: state.transform[1],
        zoom: state.transform[2],
      };
      viewportDirtyRef.current = true;
    };
    syncViewport();
    return store.subscribe((state, previous) => {
      if (
        state.height !== previous.height ||
        state.width !== previous.width ||
        state.transform[0] !== previous.transform[0] ||
        state.transform[1] !== previous.transform[1] ||
        state.transform[2] !== previous.transform[2]
      ) {
        syncViewport();
      }
    });
  }, [store]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const visibilityCanvas = createVisibilityCanvas(bounds, revealsRef.current, routesRef.current);
    visibilityCanvasRef.current = visibilityCanvas;

    if (quality === 'low') {
      fallbackContextRef.current = canvas.getContext('2d') ?? undefined;
      viewportDirtyRef.current = true;
      return () => {
        fallbackContextRef.current = undefined;
        visibilityCanvasRef.current = undefined;
      };
    }

    const gl = acquireGLContext(canvas, 'webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
      premultipliedAlpha: true,
      stencil: false,
    });
    if (!gl) {
      fallbackContextRef.current = canvas.getContext('2d') ?? undefined;
      viewportDirtyRef.current = true;
      return () => {
        fallbackContextRef.current = undefined;
        visibilityCanvasRef.current = undefined;
      };
    }

    const pending = new AbortController();
    let cleanupRenderer: (() => void) | undefined;
    void (async () => {
      const [baseProgram, cloudProgram] = await Promise.all([
        prepareGLProgram(
          gl,
          fullscreenVertexShaderSource,
          baseFragmentShaderSource,
          pending.signal,
        ),
        prepareGLProgram(gl, vertexShaderSource, cloudFragmentShaderSource, pending.signal),
      ]);
      if (!baseProgram || !cloudProgram || pending.signal.aborted) {
        if (baseProgram) gl.deleteProgram(baseProgram);
        if (cloudProgram) gl.deleteProgram(cloudProgram);
        return;
      }
      const vao = gl.createVertexArray();
      const quadBuffer = gl.createBuffer();
      if (!vao || !quadBuffer) {
        if (vao) gl.deleteVertexArray(vao);
        if (quadBuffer) gl.deleteBuffer(quadBuffer);
        gl.deleteProgram(baseProgram);
        gl.deleteProgram(cloudProgram);
        return;
      }
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]),
        gl.STATIC_DRAW,
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      const cloudTexture = createTexture(gl);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, cloudTexture);
      gl.texStorage3D(
        gl.TEXTURE_2D_ARRAY,
        1,
        gl.RGBA8,
        cloudLayerSize,
        cloudLayerSize,
        cloudLayerCount,
      );
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const visibilityFrom = createTexture(gl);
      const visibilityTo = createTexture(gl);
      const latestVisibility = visibilityCanvasRef.current ?? visibilityCanvas;
      uploadVisibility(gl, visibilityFrom, latestVisibility);
      uploadVisibility(gl, visibilityTo, latestVisibility);
      const renderer: FogRenderer = {
        baseProgram,
        baseUniforms: fogUniforms(gl, baseProgram),
        cloudReady: false,
        cloudProgram,
        cloudTexture,
        cloudUniforms: cloudUniforms(gl, cloudProgram),
        gl,
        quadBuffer,
        revealStartedAt: performance.now() - revealDurationMs,
        vao,
        visibilityCanvas: latestVisibility,
        visibilityFrom,
        visibilityTo,
      };
      rendererRef.current = renderer;
      fallbackContextRef.current = undefined;

      const uploads = createMapTextureUploadQueue();
      uploads.setActive(activeRef.current);
      uploadsRef.current = uploads;
      if (cloudsEnabled)
        void prepareWorldMapCloudLayers()
          .then(async (layers) => {
            await Promise.all(
              layers.map((layer, index) =>
                uploads.enqueue(
                  () => 0,
                  () => {
                    if (rendererRef.current !== renderer) return;
                    gl.bindTexture(gl.TEXTURE_2D_ARRAY, cloudTexture);
                    // Visibility uploads enable flip-Y. Raw array uploads forbid
                    // both flags, and these pixels are already flipped/premultiplied.
                    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
                    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
                    gl.texSubImage3D(
                      gl.TEXTURE_2D_ARRAY,
                      0,
                      0,
                      0,
                      index,
                      cloudLayerSize,
                      cloudLayerSize,
                      1,
                      gl.RGBA,
                      gl.UNSIGNED_BYTE,
                      layer,
                    );
                  },
                ),
              ),
            );
            if (rendererRef.current !== renderer) return;
            renderer.cloudReady = true;
            viewportDirtyRef.current = true;
          })
          .catch((error: unknown) => console.error('World map cloud preparation failed', error));

      cleanupRenderer = () => {
        rendererRef.current = undefined;
        fallbackContextRef.current = undefined;
        visibilityCanvasRef.current = undefined;
        uploads.dispose();
        if (uploadsRef.current === uploads) uploadsRef.current = undefined;
        gl.deleteProgram(baseProgram);
        gl.deleteProgram(cloudProgram);
        gl.deleteTexture(cloudTexture);
        gl.deleteTexture(visibilityFrom);
        gl.deleteTexture(visibilityTo);
        gl.deleteBuffer(quadBuffer);
        gl.deleteVertexArray(vao);
      };
    })().catch((error: unknown) => console.error('World map fog initialization failed', error));
    return () => {
      pending.abort();
      cleanupRenderer?.();
      visibilityCanvasRef.current = undefined;
    };
  }, [bounds, cloudsEnabled]);

  useEffect(() => {
    uploadsRef.current?.setActive(active);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const nextCanvas = createVisibilityCanvas(bounds, reveals, routes);
    visibilityCanvasRef.current = nextCanvas;
    const renderer = rendererRef.current;
    if (!renderer) {
      viewportDirtyRef.current = true;
      return;
    }
    if (renderer.visibilityCanvas) {
      uploadVisibility(renderer.gl, renderer.visibilityFrom, renderer.visibilityCanvas);
    }
    uploadVisibility(renderer.gl, renderer.visibilityTo, nextCanvas);
    renderer.visibilityCanvas = nextCanvas;
    renderer.revealStartedAt = performance.now();
    viewportDirtyRef.current = true;
  }, [bounds, reveals, routes, active]);

  useEffect(() => {
    viewportDirtyRef.current = true;
  }, [quality]);

  useEffect(() => {
    // The router retains the departing map during its fade into combat.
    // Freeze its last frame and leave that frame's GPU budget to the new screen.
    if (!active) return;
    let animationFrame = 0;
    let previousDraw = 0;
    const render = (time: number) => {
      const renderer = rendererRef.current;
      const viewport = viewportRef.current;
      const settings = fogQualitySettings(quality);
      const elapsed = time - previousDraw;
      const revealActive = renderer ? time - renderer.revealStartedAt < revealDurationMs : false;
      const needsResponsiveFrame = viewportDirtyRef.current || revealActive;
      const shouldDraw = needsResponsiveFrame
        ? elapsed >= settings.minimumFrameIntervalMs
        : elapsed >= settings.idleFrameIntervalMs;
      if (renderer && viewport.width > 0 && viewport.height > 0 && shouldDraw) {
        const { gl } = renderer;
        const canvas = canvasRef.current;
        if (canvas) {
          const pixelWidth = Math.ceil(viewport.width);
          const pixelHeight = Math.ceil(viewport.height);
          if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
          if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
          gl.viewport(0, 0, pixelWidth, pixelHeight);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          const revealProgress = Math.min(
            1,
            Math.max(0, (time - renderer.revealStartedAt) / revealDurationMs),
          );

          gl.bindVertexArray(renderer.vao);
          gl.useProgram(renderer.baseProgram);
          setFogUniforms(gl, renderer.baseUniforms, renderer, viewport, bounds, revealProgress);
          gl.drawArrays(gl.TRIANGLES, 0, 6);

          if (renderer.cloudReady && settings.cloudPasses.length > 0) {
            const uniforms = renderer.cloudUniforms;
            gl.useProgram(renderer.cloudProgram);
            setFogUniforms(gl, uniforms, renderer, viewport, bounds, revealProgress);
            gl.uniform1f(uniforms.time, time / 1000);
            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D_ARRAY, renderer.cloudTexture);
            gl.uniform1i(uniforms.clouds, 2);
            const levelsOfDetail = cloudLevelsOfDetail(viewport.zoom);
            for (const cloudPass of settings.cloudPasses) {
              for (const levelOfDetail of levelsOfDetail) {
                const grid = visibleCloudGrid(viewport, cloudPass, levelOfDetail);
                gl.uniform1f(uniforms.brightness, cloudPass.brightness);
                gl.uniform2f(uniforms.cloudMin, grid.left, grid.top);
                gl.uniform1f(uniforms.cloudSpacing, grid.spacing);
                gl.uniform1f(uniforms.cloudSize, grid.size);
                gl.uniform1f(uniforms.columns, grid.columns);
                gl.uniform1f(
                  uniforms.driftAmount,
                  cloudPass.driftAmount * levelOfDetail.visualScale,
                );
                gl.uniform1f(uniforms.driftSpeed, cloudPass.driftSpeed);
                gl.uniform1f(uniforms.opacity, cloudPass.opacity * levelOfDetail.opacity);
                gl.uniform1f(uniforms.seedOffset, cloudPass.seedOffset);
                gl.uniform1f(uniforms.textureMode, cloudPass.textureMode);
                gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, grid.instanceCount);
              }
            }
          }
          gl.bindVertexArray(null);
          viewportDirtyRef.current = false;
          previousDraw = time;
        }
      } else if (
        fallbackContextRef.current &&
        viewport.width > 0 &&
        viewport.height > 0 &&
        shouldDraw
      ) {
        const canvas = canvasRef.current;
        if (canvas) {
          const pixelWidth = Math.ceil(viewport.width);
          const pixelHeight = Math.ceil(viewport.height);
          if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
          if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
          drawFallbackFog(
            fallbackContextRef.current,
            viewport,
            bounds,
            visibilityCanvasRef.current,
          );
          viewportDirtyRef.current = false;
          previousDraw = time;
        }
      }
      animationFrame = requestAnimationFrame(render);
    };
    animationFrame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrame);
  }, [bounds, quality, active]);

  if (quality === 'off') return null;

  return (
    <canvas
      key={quality === 'low' ? 'fallback' : 'webgl'}
      ref={canvasRef}
      aria-hidden="true"
      style={{
        height,
        left: 0,
        pointerEvents: 'none',
        position: 'absolute',
        top: 0,
        width,
        zIndex: 3,
      }}
    />
  );
});
