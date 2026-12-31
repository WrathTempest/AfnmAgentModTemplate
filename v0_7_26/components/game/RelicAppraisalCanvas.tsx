import { useEffect, useRef } from 'react';
import type { Item } from '../../types/item';
import { elementToTint } from '../../types/element';
import { rarityToColour } from '../../types/rarity';
import { registerSharedGLEffect, type SharedGLEffect } from '../contexts/vfx/sharedGL';
import {
  appraisalDelay,
  appraisalFragmentShader,
  appraisalVertexShader,
  appraisalRevealEnd,
  APPRAISAL_HOLD_MS,
  APPRAISAL_VISIBLE_LIMIT,
} from './relicAppraisalShader';

interface Props {
  pairs: { shard: Item; drop: Item }[];
  startedAt: number | undefined;
  onReady: () => void;
  onUnavailable: () => void;
  animationSpeed?: number;
  colours?: { charge: string; reveal: string };
}

const ICON_SIZE = 256;

function loadIcon(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load appraisal artwork'));
    image.src = url;
  });
}

export function RelicAppraisalCanvas({
  pairs,
  startedAt,
  onReady,
  onUnavailable,
  animationSpeed = 1,
  colours,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef(startedAt);
  startRef.current = startedAt;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    const visible = pairs.slice(0, APPRAISAL_VISIBLE_LIMIT);
    let disposeEffect: (() => void) | undefined;
    const resize = () => {
      // Full-screen procedural glow is bounded to CSS resolution, including on
      // high-DPI displays. It uses the game's shared context, not another GPU context.
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const prepare = async () => {
      try {
        const urls = [...new Set(visible.flatMap(({ shard, drop }) => [shard.icon, drop.icon]))];
        const images = await Promise.all(urls.map(loadIcon));
        if (disposed) return;
        const imageMap = new Map(urls.map((url, index) => [url, images[index]]));
        const staging = document.createElement('canvas');
        staging.width = ICON_SIZE;
        staging.height = ICON_SIZE;
        const ctx = staging.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Appraisal texture staging unavailable');
        const effect = {
          key: 'relic-appraisal',
          vertSrc: appraisalVertexShader,
          fragSrc: appraisalFragmentShader,
          onLost: onUnavailable,
          setup(gl, program) {
            const texture = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
            gl.texStorage3D(
              gl.TEXTURE_2D_ARRAY,
              1,
              gl.RGBA8,
              ICON_SIZE,
              ICON_SIZE,
              visible.length * 2,
            );
            gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            visible.forEach(({ shard, drop }, index) => {
              [shard, drop].forEach((item, side) => {
                const image = imageMap.get(item.icon);
                if (!image) throw new Error('Missing appraisal texture');
                ctx.clearRect(0, 0, ICON_SIZE, ICON_SIZE);
                const scale = ICON_SIZE / Math.max(image.naturalWidth, image.naturalHeight);
                const width = image.naturalWidth * scale;
                const height = image.naturalHeight * scale;
                ctx.drawImage(
                  image,
                  (ICON_SIZE - width) / 2,
                  (ICON_SIZE - height) / 2,
                  width,
                  height,
                );
                gl.texSubImage3D(
                  gl.TEXTURE_2D_ARRAY,
                  0,
                  0,
                  0,
                  index * 2 + side,
                  ICON_SIZE,
                  ICON_SIZE,
                  1,
                  gl.RGBA,
                  gl.UNSIGNED_BYTE,
                  staging,
                );
              });
            });
            const schools = new Float32Array(APPRAISAL_VISIBLE_LIMIT * 3);
            const rarities = new Float32Array(APPRAISAL_VISIBLE_LIMIT * 3);
            const colourChannels = (colour: string): number[] => {
              ctx.fillStyle = colour;
              ctx.fillRect(0, 0, 1, 1);
              const pixel = ctx.getImageData(0, 0, 1, 1).data;
              return [pixel[0] / 255, pixel[1] / 255, pixel[2] / 255];
            };
            visible.forEach(({ shard, drop }, index) => {
              // Neutral needs visible illumination against the dark backdrop.
              schools.set(
                colourChannels(
                  colours?.charge ??
                    (shard.relic && shard.relic.school !== 'none'
                      ? elementToTint[shard.relic.school]
                      : '#d7c5a0'),
                ),
                index * 3,
              );
              rarities.set(
                colourChannels(colours?.reveal ?? rarityToColour[drop.rarity]),
                index * 3,
              );
            });
            return {
              texture,
              schools,
              rarities,
              cells: new Float32Array(APPRAISAL_VISIBLE_LIMIT * 4),
              resolution: gl.getUniformLocation(program, 'u_resolution'),
              time: gl.getUniformLocation(program, 'u_time'),
              end: gl.getUniformLocation(program, 'u_end'),
              cellUniform: gl.getUniformLocation(program, 'u_cells[0]'),
              schoolUniform: gl.getUniformLocation(program, 'u_schools[0]'),
              rarityUniform: gl.getUniformLocation(program, 'u_rarities[0]'),
              icons: gl.getUniformLocation(program, 'u_icons'),
              pass: gl.getUniformLocation(program, 'u_pass'),
            };
          },
          render(gl, _program, state, frame) {
            const count = visible.length;
            const availableWidth = frame.width * 0.88;
            const availableHeight = frame.height * 0.64;
            const columns = Math.min(
              count,
              Math.max(1, Math.ceil(Math.sqrt((count * availableWidth) / availableHeight))),
            );
            const rows = Math.ceil(count / columns);
            const cellSize = Math.min(
              availableWidth / columns,
              availableHeight / rows,
              count === 1 ? 580 : 400,
            );
            visible.forEach((_, index) => {
              const row = Math.floor(index / columns);
              const rowCount = Math.min(columns, count - row * columns);
              state.cells.set(
                [
                  frame.width / 2 + ((index % columns) - (rowCount - 1) / 2) * cellSize,
                  frame.height * 0.51 + (row - (rows - 1) / 2) * cellSize,
                  cellSize,
                  appraisalDelay(index, count) / 1000,
                ],
                index * 4,
              );
            });
            const elapsed =
              startRef.current === undefined
                ? 0
                : (performance.now() - startRef.current) / (1000 * animationSpeed);
            gl.uniform2f(state.resolution, frame.width, frame.height);
            gl.uniform1f(state.time, elapsed);
            gl.uniform1f(state.end, (appraisalRevealEnd(count) + APPRAISAL_HOLD_MS) / 1000);
            gl.uniform4fv(state.cellUniform, state.cells);
            gl.uniform3fv(state.schoolUniform, state.schools);
            gl.uniform3fv(state.rarityUniform, state.rarities);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D_ARRAY, state.texture);
            gl.uniform1i(state.icons, 0);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.uniform1i(state.pass, 0);
            gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);
            gl.uniform1i(state.pass, 1);
            gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);
          },
          teardown(gl, state) {
            gl.deleteTexture(state.texture);
          },
        } satisfies SharedGLEffect<AppraisalState>;
        const registration = registerSharedGLEffect(canvas, effect);
        if (!registration) {
          onUnavailable();
          return;
        }
        disposeEffect = registration.dispose;
        onReady();
      } catch (error) {
        console.error('Relic appraisal renderer unavailable', error);
        if (!disposed) onUnavailable();
      }
    };
    void prepare();
    return () => {
      disposed = true;
      disposeEffect?.();
      window.removeEventListener('resize', resize);
    };
  }, [pairs, onReady, onUnavailable, animationSpeed, colours]);

  return <canvas ref={canvasRef} className="relic-appraisal-canvas" aria-hidden="true" />;
}

interface AppraisalState {
  texture: WebGLTexture | null;
  schools: Float32Array;
  rarities: Float32Array;
  cells: Float32Array;
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  end: WebGLUniformLocation | null;
  cellUniform: WebGLUniformLocation | null;
  schoolUniform: WebGLUniformLocation | null;
  rarityUniform: WebGLUniformLocation | null;
  icons: WebGLUniformLocation | null;
  pass: WebGLUniformLocation | null;
}
