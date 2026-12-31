import Prando from 'prando';
import { registerSharedGLEffectAsync } from '../../../components/contexts/vfx/sharedGL';
import type { VfxQuality } from '../../../components/contexts/vfx/vfxContext';
import { mapAspect } from '../../../data/worldShaping/landscapes';
import type { WorldAspect } from '../../../types/worldAspect';
import type { WorldShapingState } from '../../../types/worldShaping';
import { hexRadius, scenePitch } from '../../../util/worldSceneSite';
import { corners } from '../../worldShaping/map/hex';
import { createProvinces } from '../../worldShaping/map/provinces';
import { globeFragment, globeVertex } from './worldGlobeShader';

type Claims = WorldShapingState['provinces'];

/** Frame the growing continent, leaving space for the first neighbouring claims.
 * Undo the map's perspective compression before wrapping it on the globe. */
function landTexture(claims: Claims, primary?: WorldAspect['id']) {
  const tree = createProvinces();
  const land = tree.provinces.filter(
    (p) => p === tree.pillar || claims[p.id]?.status === 'claimed',
  );
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('World globe texture unavailable');
  const edges = land.flatMap((p) => p.boundary);
  const xs = edges.map((p) => p.x);
  const ys = edges.map((p) => p.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const extent = Math.max(
    ...tree.pillar.neighbors.map((p) => Math.hypot(p.x * scenePitch, p.y)),
    ...edges.map((p) => Math.hypot((p.x - cx) * scenePitch, p.y - cy)),
  );
  const scale = (0.44 * canvas.width) / extent;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(scale * scenePitch, scale);
  ctx.translate(-cx, -cy);
  for (const p of land) {
    const saved = claims[p.id];
    const id = saved?.status === 'claimed' ? saved.aspectId : primary;
    const terrain = id ? mapAspect(id)?.rendering.terrain : undefined;
    ctx.beginPath();
    for (const point of p.boundary) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.fillStyle = terrain?.mapColor ?? terrain?.scenery?.settlements?.pigments[0] ?? '#c6c0ae';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2 / scale;
    ctx.stroke();
    ctx.fill();
  }
  // Cut lakes and river courses into the land before the shader adds the surf.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  ctx.beginPath();
  for (const cell of tree.ground.sea.keys()) {
    const [first, ...rest] = corners(cell);
    ctx.moveTo(first.x, first.y);
    for (const point of rest) ctx.lineTo(point.x, point.y);
    ctx.closePath();
  }
  ctx.fill();
  ctx.lineWidth = hexRadius * 0.45;
  ctx.lineJoin = 'round';
  for (const stream of tree.ground.streams) {
    ctx.beginPath();
    for (const cell of stream) ctx.lineTo(cell.x, cell.y);
    ctx.stroke();
  }
  return canvas;
}

/** Sample repeatable volume noise without a UV seam at the poles. */
function weatherField() {
  const side = 64;
  const rng = new Prando('world-shaping-sky');
  const values = new Uint8Array(side ** 3);
  for (let i = 0; i < values.length; i++) values[i] = rng.nextInt(0, 255);
  return { side, values };
}

export function displayWorldGlobe(
  canvas: HTMLCanvasElement,
  claims: Claims,
  primary: WorldAspect['id'] | undefined,
  quality: Exclude<VfxQuality, 'off'>,
) {
  const controller = new AbortController();
  const density = quality === 'low' ? 0.8 : quality === 'medium' ? 1 : 1.5;
  const resize = () => {
    const width = Math.max(1, Math.round(canvas.clientWidth * density));
    const height = Math.max(1, Math.round(canvas.clientHeight * density));
    if (canvas.width === width && canvas.height === height) return false;
    canvas.width = width;
    canvas.height = height;
    return true;
  };
  resize();
  const registration = registerSharedGLEffectAsync(
    canvas,
    {
      key: 'world-shaping-globe',
      vertSrc: globeVertex,
      fragSrc: globeFragment,
      // Keep the shaded planet on the display canvas. Only the lights move.
      shouldRenderContinuously: () => false,
      setup(gl, program) {
        // Other effects share this context. Both flags must be off for raw 3D uploads.
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        const land = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, land);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          landTexture(claims, primary),
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const noise = gl.createTexture();
        const { side, values } = weatherField();
        gl.bindTexture(gl.TEXTURE_3D, noise);
        gl.texImage3D(
          gl.TEXTURE_3D,
          0,
          gl.R8,
          side,
          side,
          side,
          0,
          gl.RED,
          gl.UNSIGNED_BYTE,
          values,
        );
        gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        return {
          land,
          noise,
          atlas: gl.getUniformLocation(program, 'u_land'),
          weather: gl.getUniformLocation(program, 'u_noise'),
        };
      },
      render(gl, _program, state) {
        gl.disable(gl.BLEND);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_3D, state.noise);
        gl.uniform1i(state.weather, 1);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, state.land);
        gl.uniform1i(state.atlas, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      teardown(gl, state) {
        gl.deleteTexture(state.land);
        gl.deleteTexture(state.noise);
      },
    },
    controller.signal,
  );
  const observer = new ResizeObserver(() => {
    if (resize()) void registration.then((effect) => effect?.invalidate());
  });
  observer.observe(canvas);
  return () => {
    observer.disconnect();
    controller.abort();
    void registration.then((effect) => effect?.dispose());
  };
}
