import type { Translatable } from '../../../types/translatable';
import { useEffect, useRef, useState } from 'react';
import {
  registerSharedGLEffect,
  type SharedGLEffect,
  type SharedGLRegistration,
} from '../../../components/contexts/vfx/sharedGL';
import type { PhysicalStatistic } from '../../../types/stat';
import { statToName } from '../../../types/stat';
import { t } from '../../../util/translation';
import { forgingArtworkBounds, forgingImages } from './bodyForgingLayout';
import { getForgeRevealShader } from './bodyForgingShader';

interface ShaderState {
  buffer: WebGLBuffer | null;
  bodyTexture: WebGLTexture | null;
  namesTexture: WebGLTexture | null;
  emissionTexture: WebGLTexture | null;
  namesVersion: number;
  time: WebGLUniformLocation | null;
  aspect: WebGLUniformLocation | null;
  bodyRect: WebGLUniformLocation | null;
  titleRect: WebGLUniformLocation | null;
}

/** A smooth distance from luminous artwork lets fire expand without echoing copies of the image. */
const makeEmissionMap = (image: HTMLImageElement) => {
  const sample = document.createElement('canvas');
  sample.width = 512;
  sample.height = Math.max(1, Math.round((512 * image.height) / image.width));
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Cannot prepare forging emission');
  ctx.drawImage(image, 0, 0, sample.width, sample.height);
  const { width, height } = sample;
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const distance = new Float32Array(width * height).fill(10000);
  for (let i = 0; i < distance.length; i++) {
    if (pixels[i * 4 + 3] > 90 && Math.max(pixels[i * 4], pixels[i * 4 + 1]) > 120) distance[i] = 0;
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (x > 0) distance[i] = Math.min(distance[i], distance[i - 1] + 1);
      if (y > 0) {
        distance[i] = Math.min(distance[i], distance[i - width] + 1);
        if (x > 0) distance[i] = Math.min(distance[i], distance[i - width - 1] + Math.SQRT2);
        if (x + 1 < width)
          distance[i] = Math.min(distance[i], distance[i - width + 1] + Math.SQRT2);
      }
    }
  }
  for (let y = height - 1; y >= 0; y--) {
    for (let x = width - 1; x >= 0; x--) {
      const i = y * width + x;
      if (x + 1 < width) distance[i] = Math.min(distance[i], distance[i + 1] + 1);
      if (y + 1 < height) {
        distance[i] = Math.min(distance[i], distance[i + width] + 1);
        if (x > 0) distance[i] = Math.min(distance[i], distance[i + width - 1] + Math.SQRT2);
        if (x + 1 < width)
          distance[i] = Math.min(distance[i], distance[i + width + 1] + Math.SQRT2);
      }
    }
  }
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < distance.length; i++) {
    const value = Math.round(Math.min(distance[i] / 48, 1) * 255);
    data.set([value, value, value, 255], i * 4);
  }
  return { width, height, data };
};

const vertexShader = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * .5 + .5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_position, 0, 1);
}`;

export const ForgeRevealShader = ({
  stat,
  forgedName,
  onStarted,
}: {
  stat: PhysicalStatistic;
  forgedName: Translatable;
  onStarted: () => void;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startedRef = useRef(onStarted);
  startedRef.current = onStarted;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let registration: SharedGLRegistration<ShaderState> | null = null;
    let observer: ResizeObserver | null = null;
    let firstFrame = true;
    const image = new Image();
    image.src = forgingImages[stat];
    const names = document.createElement('canvas');
    let namesVersion = 0;
    let bodyRect = [0, 0, 1, 1];
    let titleRect = [0, 0, 1, 1];
    const [imageWidth, imageHeight, x, y, width, height] = forgingArtworkBounds[stat];
    const fallback = () => {
      if (disposed) return;
      setFailed(true);
      startedRef.current();
    };

    const start = async () => {
      await Promise.all([image.decode(), document.fonts.load('64px fancyFont')]);
      if (disposed) return;
      const emission = makeEmissionMap(image);
      const size = () => {
        const w = Math.max(canvas.clientWidth, 1);
        const h = Math.max(canvas.clientHeight, 1);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const backingScale = Math.min(dpr, 2048 / Math.max(w, h));
        const backingWidth = Math.round(w * backingScale);
        const backingHeight = Math.round(h * backingScale);
        if (canvas.width !== backingWidth) canvas.width = backingWidth;
        if (canvas.height !== backingHeight) canvas.height = backingHeight;
        const extent = Math.min(w * 0.78, h * 0.66, 680) * 0.88;
        const scale = extent / Math.max(width, height);
        bodyRect = [
          (w / 2 - (x + width / 2) * scale) / w,
          (h * 0.55 - (y + height / 2) * scale) / h,
          (imageWidth * scale) / w,
          (imageHeight * scale) / h,
        ];
        const fontSize = Math.max(26, Math.min(w * 0.05, h * 0.06, 64));
        const titleHeight = fontSize * 3;
        titleRect = [0.05, Math.max(h * 0.045, 12) / h, 0.9, titleHeight / h];
        const textScale = Math.min(2, 2048 / (w * 0.9));
        names.width = Math.round(w * 0.9 * textScale);
        const panelHeight = Math.round(titleHeight * textScale);
        names.height = panelHeight * 2;
        const ctx = names.getContext('2d');
        if (ctx) {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          [t(statToName[stat]), t(forgedName)].forEach((label, panel) => {
            ctx.font = `${fontSize * textScale}px fancyFont`;
            const fit = Math.min(
              1,
              (names.width * 0.94) / Math.max(ctx.measureText(label).width, 1),
            );
            ctx.font = `${fontSize * textScale * fit}px fancyFont`;
            ctx.fillStyle = panel === 0 ? '#ded5c3' : '#ffe2a3';
            ctx.fillText(label, names.width / 2, panelHeight * (panel + 0.5));
          });
        }
        namesVersion++;
        registration?.invalidate();
      };
      size();
      const effect: SharedGLEffect<ShaderState> = {
        key: `forgeReveal:${stat}`,
        vertSrc: vertexShader,
        fragSrc: getForgeRevealShader(stat),
        onLost: fallback,
        setup: (gl, program) => {
          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          const bodyTexture = gl.createTexture();
          const namesTexture = gl.createTexture();
          const emissionTexture = gl.createTexture();
          [bodyTexture, namesTexture, emissionTexture].forEach((texture, unit) => {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          });
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, bodyTexture);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, emissionTexture);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            emission.width,
            emission.height,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            emission.data,
          );
          return {
            buffer,
            bodyTexture,
            namesTexture,
            emissionTexture,
            namesVersion: -1,
            time: gl.getUniformLocation(program, 'u_time'),
            aspect: gl.getUniformLocation(program, 'u_canvasAspect'),
            bodyRect: gl.getUniformLocation(program, 'u_bodyRect'),
            titleRect: gl.getUniformLocation(program, 'u_titleRect'),
          };
        },
        render: (gl, program, state, frame) => {
          gl.disable(gl.BLEND);
          gl.uniform1i(gl.getUniformLocation(program, 'u_texA'), 0);
          gl.uniform1i(gl.getUniformLocation(program, 'u_names'), 1);
          gl.uniform1i(gl.getUniformLocation(program, 'u_emission'), 2);
          gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
          const position = gl.getAttribLocation(program, 'a_position');
          gl.enableVertexAttribArray(position);
          gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, state.bodyTexture);
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, state.emissionTexture);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, state.namesTexture);
          if (state.namesVersion !== namesVersion) {
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, names);
            state.namesVersion = namesVersion;
          }
          gl.uniform1f(state.time, frame.time);
          gl.uniform1f(state.aspect, imageWidth / imageHeight);
          gl.uniform4fv(state.bodyRect, bodyRect);
          gl.uniform4fv(state.titleRect, titleRect);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (firstFrame) {
            firstFrame = false;
            startedRef.current();
          }
        },
        teardown: (gl, state) => {
          gl.deleteBuffer(state.buffer);
          gl.deleteTexture(state.bodyTexture);
          gl.deleteTexture(state.namesTexture);
          gl.deleteTexture(state.emissionTexture);
        },
      };
      registration = registerSharedGLEffect(canvas, effect);
      if (!registration) {
        fallback();
        return;
      }
      observer = new ResizeObserver(size);
      observer.observe(canvas);
    };
    void start().catch(fallback);
    return () => {
      disposed = true;
      observer?.disconnect();
      registration?.dispose();
    };
  }, [stat, forgedName]);

  if (failed) return <div className="forge-reveal__shader-failed" />;
  return <canvas ref={canvasRef} className="forge-reveal__shader" aria-hidden />;
};
