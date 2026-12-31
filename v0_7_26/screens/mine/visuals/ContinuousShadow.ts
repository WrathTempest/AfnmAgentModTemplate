import type { LightingFrame, MineTheme } from './VisualTypes';
import { createMineGpuPrograms } from './MineGpuPrograms';
import { createMineGpuTextures, mineTextureUnits } from './MineGpuTextures';
import type { MineGpuTextureFrame, MineGpuTextureStats } from './MineGpuTextures';
export interface ContinuousLightingFrame extends LightingFrame, MineGpuTextureFrame {
  debugRevealAll?: boolean;
  shadowsEnabled?: boolean;
  profileGpu?: boolean;
}
export interface ContinuousDiagnostics extends MineGpuTextureStats {
  materialRenders: number;
  lightingRenders: number;
  outputWidth: number;
  outputHeight: number;
  materialWidth: number;
  materialHeight: number;
  completedGpuMs: number | undefined;
}
export interface ContinuousShadow {
  render(
    detail: HTMLCanvasElement,
    frame: ContinuousLightingFrame,
    dirty: boolean,
  ): HTMLCanvasElement | undefined;
  diagnostics(): ContinuousDiagnostics;
  dispose(): void;
}
interface WorldRect {
  left: number;
  top: number;
  width: number;
  height: number;
  step: number;
  cellLeft: number;
  cellTop: number;
}

export function createContinuousShadow(
  theme: MineTheme,
  invalidate?: () => void,
  onRestore?: () => void,
): ContinuousShadow | undefined {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return undefined;
  const programs = createMineGpuPrograms(gl, theme),
    textures = createMineGpuTextures(gl);
  if (!programs || !textures) {
    programs?.dispose();
    textures?.dispose();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return undefined;
  }
  const { field, filter, light, framebuffer } = programs;
  const geometry = new Float32Array(48),
    colors = new Float32Array(36);
  const stats: ContinuousDiagnostics = {
    materialRenders: 0,
    lightingRenders: 0,
    detailUploads: 0,
    maskUploads: 0,
    emissionUploads: 0,
    atlasUploads: 0,
    outputWidth: 0,
    outputHeight: 0,
    materialWidth: 0,
    materialHeight: 0,
    completedGpuMs: undefined,
  };
  let lost = false,
    nativeDetail = true;
  let profilePixels = new Uint8Array(0);
  let rect: WorldRect | undefined,
    lastTime: number | undefined,
    phase = 0,
    lastMaterialTime = -Infinity;
  const contextLost = (event: Event): void => {
    event.preventDefault();
    lost = true;
    invalidate?.();
  };
  const contextRestored = (): void => {
    onRestore?.();
    invalidate?.();
  };
  canvas.addEventListener('webglcontextlost', contextLost);
  canvas.addEventListener('webglcontextrestored', contextRestored);
  return {
    diagnostics: () => ({ ...stats }),
    dispose() {
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      lost = true;
      programs.dispose();
      textures.dispose();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      profilePixels = new Uint8Array(0);
      canvas.width = canvas.height = 1;
    },
    render(detail, frame, dirty) {
      if (lost || gl.isContextLost() || !detail.width || !detail.height) return undefined;
      const started = frame.profileGpu ? performance.now() : 0;
      const width = Math.max(1, frame.width),
        height = Math.max(1, frame.height),
        scale = Math.max(0.04, frame.scale);
      const density = Math.max(1, Math.min(1.5, window.devicePixelRatio || 1));
      if (scale >= 0.34) nativeDetail = true;
      else if (scale <= 0.25) nativeDetail = false;
      // VFX quality controls motion and lighting, not the painted art's resolution.
      const budget = 2000000;
      const ratio = nativeDetail
        ? Math.min(density, Math.sqrt(budget / (width * height)))
        : Math.min(1, 640 / width, 420 / height, Math.sqrt(200000 / (width * height)));
      const outputWidth = Math.max(1, Math.round(width * ratio)),
        outputHeight = Math.max(1, Math.round(height * ratio));
      if (canvas.width !== outputWidth || canvas.height !== outputHeight) {
        canvas.width = outputWidth;
        canvas.height = outputHeight;
      }
      stats.outputWidth = outputWidth;
      stats.outputHeight = outputHeight;
      if (lastTime !== undefined && frame.motion)
        phase += Math.max(0, Math.min(0.15, (frame.time - lastTime) * 0.001));
      lastTime = frame.time;
      const upload = textures.update(detail, frame, dirty, stats);
      if (!upload) return undefined;
      const { detailChanged } = upload;
      const worldWidth = width / scale,
        worldHeight = height / scale;
      const desiredWidth = worldWidth * 1.6,
        desiredHeight = worldHeight * 1.6;
      const idealStep = Math.max(
        desiredWidth / 512,
        desiredHeight / 384,
        Math.sqrt((desiredWidth * desiredHeight) / 160000),
      );
      let level = Math.ceil(Math.log2(idealStep) * 2),
        step = 2 ** (level / 2);
      const even = (value: number): number => Math.max(2, Math.ceil(value / 2) * 2);
      let latticeWidth = even(desiredWidth / step),
        latticeHeight = even(desiredHeight / step);
      while (latticeWidth > 512 || latticeHeight > 384 || latticeWidth * latticeHeight > 160000) {
        level++;
        step = 2 ** (level / 2);
        latticeWidth = even(desiredWidth / step);
        latticeHeight = even(desiredHeight / step);
      }
      const outside =
        !rect ||
        // Keep the filtered edge texels out of view. Their kernel is clamped
        // at the cache boundary, so they cannot match a later re-centred bake.
        frame.viewX < rect.left + rect.step * 2 ||
        frame.viewY < rect.top + rect.step * 2 ||
        frame.viewX + worldWidth > rect.left + rect.width - rect.step * 2 ||
        frame.viewY + worldHeight > rect.top + rect.height - rect.step * 2;
      const levelChanged = !!rect && rect.step !== step;
      const recenter = outside || levelChanged || !rect;
      const animate = frame.motion && frame.time - lastMaterialTime >= 180;
      if (recenter || detailChanged || animate) {
        if (recenter || !rect) {
          const cellLeft = 2 * Math.floor((frame.viewX - worldWidth * 0.3) / (step * 2));
          const cellTop = 2 * Math.floor((frame.viewY - worldHeight * 0.3) / (step * 2));
          rect = {
            left: cellLeft * step,
            top: cellTop * step,
            width: latticeWidth * step,
            height: latticeHeight * step,
            step,
            cellLeft,
            cellTop,
          };
        }
        const fieldWidth = Math.round(rect.width / rect.step),
          fieldHeight = Math.round(rect.height / rect.step);
        if (fieldWidth !== stats.materialWidth || fieldHeight !== stats.materialHeight) {
          const targets: ReadonlyArray<readonly [number, WebGLTexture]> = [
            [mineTextureUnits.rawField, textures.rawField],
            [mineTextureUnits.field, textures.field],
          ];
          for (const [unit, texture] of targets) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA,
              fieldWidth,
              fieldHeight,
              0,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              null,
            );
          }
          stats.materialWidth = fieldWidth;
          stats.materialHeight = fieldHeight;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          textures.rawField,
          0,
        );
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return undefined;
        gl.viewport(0, 0, fieldWidth, fieldHeight);
        textures.bindGrain();
        programs.bindField();
        gl.uniform2f(field.origin, rect.cellLeft, rect.cellTop);
        gl.uniform2f(field.worldSize, rect.width, rect.height);
        gl.uniform2f(field.size, fieldWidth, fieldHeight);
        gl.uniform1f(field.step, rect.step);
        gl.uniform1f(field.time, phase);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        // Filter only when the bounded material cache changes, never per cursor
        // frame. This removes the enlarged derivative-quad grid before lighting.
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          textures.field,
          0,
        );
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return undefined;
        programs.bindFilter();
        gl.uniform2f(filter.texel, 1 / fieldWidth, 1 / fieldHeight);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        lastMaterialTime = frame.time;
        stats.materialRenders++;
      }
      if (!rect) return undefined;
      const stone = frame.stone,
        reveal = frame.nodeReveal,
        emission = frame.emissionField;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, outputWidth, outputHeight);
      textures.bindArtwork();
      programs.bindLighting();
      gl.uniform1f(programs.light.artworkEnabled, frame.artwork ? 1 : 0);
      gl.uniform2f(light.resolution, width, height);
      gl.uniform2f(light.view, frame.viewX, frame.viewY);
      gl.uniform1f(light.scale, scale);
      gl.uniform2f(light.origin, rect.cellLeft, rect.cellTop);
      gl.uniform2f(
        light.worldSize,
        Math.round(rect.width / rect.step),
        Math.round(rect.height / rect.step),
      );
      gl.uniform1f(light.step, rect.step);
      gl.uniform2f(light.maskOrigin, reveal?.left ?? 0, reveal?.top ?? 0);
      gl.uniform2f(light.maskSize, reveal?.width ?? 1, reveal?.height ?? 1);
      gl.uniform1f(light.mode, reveal ? (reveal.mode === 'near' ? 1 : 2) : 0);
      gl.uniform1f(light.debug, frame.debugRevealAll ? 1 : 0);
      gl.uniform1f(light.pressureTime, phase);
      gl.uniform2f(light.emissionOrigin, emission?.left ?? 0, emission?.top ?? 0);
      gl.uniform2f(
        light.emissionSize,
        Math.max(0.001, emission?.width ?? 1),
        Math.max(0.001, emission?.height ?? 1),
      );
      gl.uniform1f(light.emissionEnabled, emission ? 1 : 0);
      gl.uniform1f(light.stoneEnabled, stone && stone.count > 0 ? 1 : 0);
      gl.uniform1f(light.shadowsEnabled, frame.shadowsEnabled === false ? 0 : 1);
      gl.uniform1f(light.rockDetailReady, textures.rockReady() ? 1 : 0);
      gl.uniform1f(light.depthCount, Math.max(1, stone?.count ?? 1));
      gl.uniform1f(
        light.atlasEnabled,
        stone?.atlas && stone.atlas.width > 0 && stone.atlas.height > 0 ? 1 : 0,
      );
      gl.uniform3f(
        light.pointer,
        frame.pointer.x,
        frame.pointer.y,
        Math.max(0, Math.min(1, frame.pointer.strength)),
      );
      geometry.fill(0);
      colors.fill(0);
      const count = emission ? 0 : Math.min(12, frame.lights.length);
      for (let i = 0; i < count; i++) {
        const point = frame.lights[i];
        if (!point) continue;
        geometry.set(
          [point.x, point.y, Math.max(1, point.radius), Math.max(0, point.power)],
          i * 4,
        );
        colors.set([point.r, point.g, point.b], i * 3);
      }
      gl.uniform1i(light.count, count);
      gl.uniform4fv(light.geo, geometry);
      gl.uniform3fv(light.color, colors);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      stats.lightingRenders++;
      if (frame.profileGpu) {
        // QA only. Full readback forces completion of the whole bounded output, not submission.
        const length = outputWidth * outputHeight * 4;
        if (profilePixels.length !== length) profilePixels = new Uint8Array(length);
        gl.readPixels(0, 0, outputWidth, outputHeight, gl.RGBA, gl.UNSIGNED_BYTE, profilePixels);
        gl.finish();
        stats.completedGpuMs = performance.now() - started;
      }
      return canvas;
    },
  };
}
