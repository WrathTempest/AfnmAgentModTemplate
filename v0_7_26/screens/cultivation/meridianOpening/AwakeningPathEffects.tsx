import { useContext, useEffect, useRef } from 'react';
import { useMediaQuery } from '@mui/material';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import {
  registerSharedGLEffect,
  type SharedGLEffect,
} from '../../../components/contexts/vfx/sharedGL';

import { awakeningPathPositions, awakeningPathFragmentShader } from './awakeningPathShader';

interface ShaderState {
  buffer: WebGLBuffer | null;
  resolution: WebGLUniformLocation | null;
  nodes: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  active: WebGLUniformLocation | null;
}

export function AwakeningPathEffects({ activeOption }: { activeOption?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ activeOption });
  live.current = { activeOption };
  const invalidate = useRef<(() => void) | undefined>(undefined);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useEffect(() => {
    invalidate.current?.();
  }, [activeOption]);
  useEffect(() => {
    const target = canvas.current;
    if (!target || quality === 'off') return;
    const animate = !accessibilityMode && !reducedMotion;
    const effect: SharedGLEffect<ShaderState> = {
      key: 'awakeningPathSelection',
      fragSrc: awakeningPathFragmentShader,
      vertSrc: `#version 300 es
in vec2 a_position;
void main() { gl_Position=vec4(a_position,0.,1.); }`,
      fps: 30,
      shouldRenderContinuously: () => animate,
      setup: (gl, program) => {
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        return {
          buffer,
          resolution: gl.getUniformLocation(program, 'u_resolution'),
          nodes: gl.getUniformLocation(program, 'u_nodes[0]'),
          time: gl.getUniformLocation(program, 'u_time'),
          active: gl.getUniformLocation(program, 'u_active'),
        };
      },
      render: (gl, program, state, frame) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
        const attribute = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(attribute);
        gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
        gl.disable(gl.BLEND);
        gl.uniform2f(state.resolution, frame.width, frame.height);
        gl.uniform2fv(state.nodes, new Float32Array(awakeningPathPositions.flat()));
        gl.uniform1f(state.time, animate ? frame.time : 0);
        gl.uniform1f(state.active, live.current.activeOption ?? -1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      teardown: (gl, state) => gl.deleteBuffer(state.buffer),
    };
    const registration = registerSharedGLEffect(target, effect);
    invalidate.current = registration?.invalidate;
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      target.width = Math.max(1, Math.round(target.clientWidth * scale));
      target.height = Math.max(1, Math.round(target.clientHeight * scale));
      registration?.invalidate();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(target);
    resize();
    return () => {
      observer.disconnect();
      registration?.dispose();
      invalidate.current = undefined;
    };
  }, [quality, accessibilityMode, reducedMotion]);
  return (
    <canvas
      ref={canvas}
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
}
