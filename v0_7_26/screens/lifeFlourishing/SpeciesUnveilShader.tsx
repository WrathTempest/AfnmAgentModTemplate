import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
  SharedGLRegistration,
} from '../../components/contexts/vfx/sharedGL';
import { createPortal } from 'react-dom';
import { Box } from '@mui/material';

/**
 * GPU-rendered species unveil. A fragment shader takes the species image as a
 * texture, holds it on screen as a silhouetted disc, then sweeps an organic
 * noise-distorted reveal frontier outward from the centre. Light wisps spiral
 * around the disc and dissipate as the image emerges. No flashing strobes.
 *
 * Lifetime: mounts when triggered, renders one full pass, fires onComplete,
 * then unmounts (the parent controls visibility).
 */

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform float u_time;
  uniform float u_progress;
  uniform vec2 u_resolution;
  uniform float u_radius;
  uniform vec3 u_accent;
  uniform sampler2D u_image;

  float hash3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 s = f * f * (3.0 - 2.0 * f);
    float n000 = hash3(i);
    float n100 = hash3(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash3(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash3(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash3(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash3(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash3(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash3(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, s.x);
    float nx10 = mix(n010, n110, s.x);
    float nx01 = mix(n001, n101, s.x);
    float nx11 = mix(n011, n111, s.x);
    float nxy0 = mix(nx00, nx10, s.y);
    float nxy1 = mix(nx01, nx11, s.y);
    return mix(nxy0, nxy1, s.z);
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float amp = 0.5;
    v += amp * noise3(p); p *= 2.02; amp *= 0.5;
    v += amp * noise3(p); p *= 2.02; amp *= 0.5;
    v += amp * noise3(p);
    return v;
  }

  void main() {
    vec2 frag = gl_FragCoord.xy - u_resolution * 0.5;
    float r = length(frag) / u_radius;
    float ang = atan(frag.y, frag.x);
    float t = u_progress;
    float te = u_time;

    vec2 imgUv = (frag / u_radius) * 0.5 + 0.5;
    vec4 imgSample = texture2D(u_image, imgUv);
    // Respect the image's alpha: transparent areas fall back to the dark disc
    // background rather than showing the asset's untrimmed border colour.
    vec3 discBg = vec3(0.0);
    vec3 imgCol = mix(discBg, imgSample.rgb, imgSample.a);

    float spin = te * 0.45;
    vec2 polar = vec2(cos(ang * 3.0 - spin), sin(ang * 3.0 - spin)) * 0.6;
    float swirlNoise = fbm(vec3(polar + frag / u_radius * 1.4, te * 0.55));

    float revealRadius = mix(-0.05, 1.25, smoothstep(0.0, 0.92, t));
    float frontier = r - revealRadius + (swirlNoise - 0.5) * 0.35;
    float revealMask = smoothstep(-0.05, 0.05, frontier);

    float rim = exp(-pow((r - 0.97) * 14.0, 2.0));
    vec3 silhouette = u_accent * rim * 0.5;

    vec3 col = vec3(0.0);

    if (r < 1.02) {
      col = mix(imgCol, silhouette, revealMask);
      float edgeGlow = exp(-pow(frontier * 16.0, 2.0));
      col += u_accent * edgeGlow * 1.8;
      col += vec3(1.0, 0.94, 0.78) * edgeGlow * 0.85;
    }

    float outerAng = ang + spin * 0.7 + log(max(r, 0.5)) * 1.6;
    vec2 outerCoord = vec2(cos(outerAng), sin(outerAng)) * (r * 1.2);
    float wisps = fbm(vec3(outerCoord, te * 0.4 + 7.0));
    wisps = pow(max(wisps - 0.42, 0.0), 1.6);

    float pulse = sin(t * 3.14159);
    float wispEnvelope = smoothstep(2.6, 0.95, r) * (0.35 + 0.65 * pulse);
    col += u_accent * wisps * wispEnvelope * 1.6;
    col += vec3(1.0, 0.92, 0.74) * wisps * wispEnvelope * 0.4;

    float halo = exp(-pow((r - 1.02) * 3.2, 2.0));
    col += u_accent * halo * pulse * 0.55;

    float core = exp(-r * 2.2) * smoothstep(0.0, 0.45, t) * smoothstep(1.0, 0.55, t);
    col += vec3(1.0, 0.94, 0.78) * core * 0.4;

    float globalFade = 1.0;
    globalFade *= smoothstep(0.0, 0.08, t);
    globalFade *= 1.0 - smoothstep(0.90, 1.0, t);

    // Translucent grey curtain rather than a solid blackout. Inside the disc
    // the image stays opaque so it reads clearly; outside, alpha lifts to a
    // soft veil that lets the background show through dimmed.
    float curtain = mix(0.55, 1.0, smoothstep(1.1, 0.9, r));
    float a = globalFade * curtain;
    // Premultiplied output for the shared context (blends ONE, 1-SRC_ALPHA).
    gl_FragColor = vec4(col * a, a);
  }
`;

function parseAccent(color: string): [number, number, number] {
  const hex = color.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const rgb = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (rgb) {
    return [
      Math.min(1, Math.max(0, parseFloat(rgb[1]) / 255)),
      Math.min(1, Math.max(0, parseFloat(rgb[2]) / 255)),
      Math.min(1, Math.max(0, parseFloat(rgb[3]) / 255)),
    ];
  }
  return [1.0, 0.84, 0.43];
}

interface UnveilState {
  posBuffer: WebGLBuffer | null;
  imageTexture: WebGLTexture | null;
  posAttr: number;
  uTime: WebGLUniformLocation | null;
  uProgress: WebGLUniformLocation | null;
  uResolution: WebGLUniformLocation | null;
  uRadius: WebGLUniformLocation | null;
  uAccent: WebGLUniformLocation | null;
  uImage: WebGLUniformLocation | null;
}

interface SpeciesUnveilShaderProps {
  imageSrc: string;
  accentColor: string;
  durationMs?: number;
  onComplete?: () => void;
}

const DEFAULT_DURATION_MS = 2400;

export const SpeciesUnveilShader: React.FC<SpeciesUnveilShaderProps> = ({
  imageSrc,
  accentColor,
  durationMs = DEFAULT_DURATION_MS,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef<typeof onComplete>(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const accent = parseAccent(accentColor);
    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    };
    sizeCanvas();

    let done = false;
    const regRef: { current: SharedGLRegistration | null } = { current: null };

    const effect: SharedGLEffect<UnveilState> = {
      key: 'speciesUnveil',
      vertSrc: VERTEX_SHADER,
      fragSrc: FRAGMENT_SHADER,
      setup: (gl, program) => {
        const posBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );

        const imageTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, imageTexture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          1,
          1,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          new Uint8Array([0, 0, 0, 255]),
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => {
          gl.bindTexture(gl.TEXTURE_2D, imageTexture);
          // pixelStorei is global state on the shared GL context. Flip Y for this
          // upload, then reset it so the flag does not leak onto other effects'
          // texture uploads (e.g. combat avatars, which would otherwise render
          // upside down).
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        };
        image.src = imageSrc;

        return {
          posBuffer,
          imageTexture,
          posAttr: gl.getAttribLocation(program, 'a_position'),
          uTime: gl.getUniformLocation(program, 'u_time'),
          uProgress: gl.getUniformLocation(program, 'u_progress'),
          uResolution: gl.getUniformLocation(program, 'u_resolution'),
          uRadius: gl.getUniformLocation(program, 'u_radius'),
          uAccent: gl.getUniformLocation(program, 'u_accent'),
          uImage: gl.getUniformLocation(program, 'u_image'),
        };
      },
      render: (gl, _program, state, frame) => {
        const progress = Math.min((frame.time * 1000) / durationMs, 1);

        gl.enableVertexAttribArray(state.posAttr);
        gl.bindBuffer(gl.ARRAY_BUFFER, state.posBuffer);
        gl.vertexAttribPointer(state.posAttr, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, state.imageTexture);
        gl.uniform1i(state.uImage, 0);

        gl.uniform1f(state.uTime, frame.time);
        gl.uniform1f(state.uProgress, progress);
        gl.uniform2f(state.uResolution, frame.width, frame.height);
        const radius = Math.min(frame.width, frame.height) * 0.22;
        gl.uniform1f(state.uRadius, radius);
        gl.uniform3f(state.uAccent, accent[0], accent[1], accent[2]);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        if (progress >= 1 && !done) {
          done = true;
          onCompleteRef.current?.();
          regRef.current?.dispose();
          regRef.current = null;
        }
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.posBuffer);
        gl.deleteTexture(state.imageTexture);
      },
    };

    regRef.current = registerSharedGLEffect(canvas, effect);
    window.addEventListener('resize', sizeCanvas);

    // No WebGL: still fire completion after the same duration so the parent
    // doesn't hang waiting for the reveal.
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    if (!regRef.current && !done) {
      timeoutId = setTimeout(() => onCompleteRef.current?.(), durationMs);
    }

    return () => {
      window.removeEventListener('resize', sizeCanvas);
      if (timeoutId) clearTimeout(timeoutId);
      regRef.current?.dispose();
      regRef.current = null;
    };
  }, []);

  return createPortal(
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        pointerEvents: 'none',
      }}
    >
      <Box
        component="canvas"
        ref={canvasRef}
        sx={{
          width: '100vw',
          height: '100vh',
          display: 'block',
        }}
      />
    </Box>,
    document.body,
  );
};
