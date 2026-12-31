import { Box, useMediaQuery } from '@mui/material';
import { useContext, useEffect, useRef, useState, type RefObject } from 'react';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import {
  registerSharedGLEffectAsync,
  type SharedGLEffect,
  type SharedGLRegistration,
} from '../../../components/contexts/vfx/sharedGL';
import {
  BREAKTHROUGH_DISSOLVE_MS,
  BOTTLENECK_SPEED,
  BOTTLENECK_DISSOLVE_MS,
  BREAKTHROUGH_FRAGMENT_SHADER,
  BREAKTHROUGH_STRIKES,
  BREAKTHROUGH_VERTEX_SHADER,
} from './breakthroughShader';

interface BreakthroughState {
  buffer: WebGLBuffer | null;
  texture: WebGLTexture | null;
  image: HTMLImageElement;
  position: number;
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  major: WebGLUniformLocation | null;
  dissolve: WebGLUniformLocation | null;
  seed: WebGLUniformLocation | null;
  mask: WebGLUniformLocation | null;
}

interface Props {
  active?: boolean;
  major: boolean;
  accessibilityMode: boolean;
  mask: string;
  surfaceRef?: RefObject<HTMLDivElement | null>;
}

const breakthroughProgram = {
  key: 'cultivation-breakthrough',
  vertSrc: BREAKTHROUGH_VERTEX_SHADER,
  fragSrc: BREAKTHROUGH_FRAGMENT_SHADER,
};

// Keep a registration alive while cultivation is open so sharedGL retains the
// program between breakthroughs and rebuilds it after a context restore.
const preloadEffect: SharedGLEffect<null> = {
  ...breakthroughProgram,
  trackVisibility: false,
  shouldRenderContinuously: () => false,
  setup: () => null,
  render: () => {},
};

function usePreloadBreakthrough(accessibilityMode: boolean): void {
  const vfx = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const enabled =
    !accessibilityMode && !vfx.accessibilityMode && !reducedMotion && vfx.quality !== 'off';
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    let registration: SharedGLRegistration<null> | null = null;
    void registerSharedGLEffectAsync(canvas, preloadEffect, controller.signal).then((result) => {
      if (controller.signal.aborted) result?.dispose();
      else registration = result;
    });
    return () => {
      controller.abort();
      registration?.dispose();
    };
  }, [enabled]);
}

const BreakthroughSequence = ({ active, major, accessibilityMode, mask, surfaceRef }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sessionMajor] = useState(major);
  const [sessionSeed] = useState(() => Math.random() * 1000);
  const dissolveStartedRef = useRef<number | null>(null);
  useEffect(() => {
    if (!active && dissolveStartedRef.current === null) {
      dissolveStartedRef.current = performance.now();
    }
  }, [active]);
  const vfx = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const playSfx = usePlaySfx();
  const playSfxRef = useRef(playSfx);
  useEffect(() => {
    playSfxRef.current = playSfx;
  }, [playSfx]);
  const enabled =
    !accessibilityMode && !vfx.accessibilityMode && !reducedMotion && vfx.quality !== 'off';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const startedAt = performance.now();
    const sizeCanvas = () => {
      const surface = surfaceRef?.current;
      if (surface && canvas.parentElement) {
        const anchor = surface.getBoundingClientRect();
        const parent = canvas.parentElement.getBoundingClientRect();
        canvas.style.left = `${anchor.left - parent.left}px`;
        canvas.style.top = `${anchor.top - parent.top}px`;
        canvas.style.width = `${anchor.width}px`;
        canvas.style.height = `${anchor.height}px`;
      }
      // Follow the animated bounds in CSS, but size the backing store from the
      // untransformed layout. The impact pulse must not clear/reallocate it on
      // every frame (or resize it after sharedGL has selected its viewport).
      const layout = surface ?? canvas;
      const qualityScale = vfx.quality === 'high' ? 1.5 : vfx.quality === 'medium' ? 1 : 0.65;
      const dpr = Math.min(window.devicePixelRatio || 1, qualityScale);
      const width = Math.max(1, Math.round(layout.clientWidth * dpr));
      const height = Math.max(1, Math.round(layout.clientHeight * dpr));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    };
    sizeCanvas();
    const resizeObserver = new ResizeObserver(sizeCanvas);
    resizeObserver.observe(canvas);

    const effect: SharedGLEffect<BreakthroughState> = {
      ...breakthroughProgram,
      fps: vfx.quality === 'low' ? 30 : 60,
      setup: (gl, program) => {
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );
        const texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          1,
          1,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          new Uint8Array([0, 0, 0, 0]),
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        const image = new Image();
        image.onload = () => {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        };
        image.src = mask;
        return {
          buffer,
          texture,
          image,
          position: gl.getAttribLocation(program, 'a_position'),
          resolution: gl.getUniformLocation(program, 'u_resolution'),
          time: gl.getUniformLocation(program, 'u_time'),
          major: gl.getUniformLocation(program, 'u_major'),
          dissolve: gl.getUniformLocation(program, 'u_dissolve'),
          seed: gl.getUniformLocation(program, 'u_seed'),
          mask: gl.getUniformLocation(program, 'u_mask'),
        };
      },
      render: (gl, _program, state, frame) => {
        // Track both the shake and a differently sized diagram after a realm swap.
        sizeCanvas();
        gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
        gl.enableVertexAttribArray(state.position);
        gl.vertexAttribPointer(state.position, 2, gl.FLOAT, false, 0, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, state.texture);
        gl.uniform1i(state.mask, 0);
        gl.uniform2f(state.resolution, frame.width, frame.height);
        // Wall time keeps the effect aligned with the result even after tab hiding.
        gl.uniform1f(
          state.time,
          ((performance.now() - startedAt) / 1000) * (sessionMajor ? 1 : BOTTLENECK_SPEED),
        );
        const dissolveStarted = dissolveStartedRef.current;
        gl.uniform1f(
          state.dissolve,
          dissolveStarted === null
            ? 0
            : Math.min(
                (performance.now() - dissolveStarted) /
                  (sessionMajor ? BREAKTHROUGH_DISSOLVE_MS : BOTTLENECK_DISSOLVE_MS),
                1,
              ),
        );
        gl.uniform1f(state.major, sessionMajor ? 1 : 0);
        gl.uniform1f(state.seed, sessionSeed);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
      teardown: (gl, state) => {
        state.image.onload = null;
        gl.deleteBuffer(state.buffer);
        gl.deleteTexture(state.texture);
      },
      onLost: () => {
        canvas.style.visibility = 'hidden';
      },
    };
    const controller = new AbortController();
    let registration: SharedGLRegistration<BreakthroughState> | null = null;
    const soundTimers: ReturnType<typeof setTimeout>[] = [];
    // Also use asynchronous compilation if a breakthrough starts before preload
    // finishes. The wall-clock animation and result timers continue unchanged.
    void registerSharedGLEffectAsync(canvas, effect, controller.signal).then((result) => {
      if (controller.signal.aborted) {
        result?.dispose();
        return;
      }
      registration = result;
      if (!result) return;
      canvas.style.visibility = 'visible';
      if (sessionMajor) {
        for (const seconds of BREAKTHROUGH_STRIKES) {
          const delay = seconds * 1000 - (performance.now() - startedAt);
          if (delay < 0) continue;
          soundTimers.push(
            setTimeout(() => {
              if (document.visibilityState !== 'hidden')
                playSfxRef.current('BreakthroughLightning');
            }, delay),
          );
        }
      }
    });

    return () => {
      controller.abort();
      soundTimers.forEach(clearTimeout);
      resizeObserver.disconnect();
      registration?.dispose();
    };
  }, [enabled, sessionMajor, sessionSeed, mask, vfx.quality, surfaceRef]);

  if (!enabled) return null;
  return (
    <Box
      component="canvas"
      ref={canvasRef}
      aria-hidden
      data-breakthrough-shader
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    />
  );
};

/** Keep the opaque overlay mounted while the new realm replaces the old one. */
export const BreakthroughEffects = ({ active = true, ...props }: Props) => {
  usePreloadBreakthrough(props.accessibilityMode);
  const [visible, setVisible] = useState(active);
  const sessionMajorRef = useRef(props.major);
  useEffect(() => {
    if (active) {
      sessionMajorRef.current = props.major;
      setVisible(true);
      return;
    }
    const timer = setTimeout(
      () => setVisible(false),
      sessionMajorRef.current ? BREAKTHROUGH_DISSOLVE_MS : BOTTLENECK_DISSOLVE_MS,
    );
    return () => clearTimeout(timer);
  }, [active, props.major]);
  return active || visible ? <BreakthroughSequence {...props} active={active} /> : null;
};
