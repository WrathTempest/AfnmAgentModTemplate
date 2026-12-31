import { inlineDimension } from '../../../../util/inlineStyles';
import React, { useEffect, useRef } from 'react';
import {
  registerSharedGLEffect,
  SharedGLEffect,
} from '../../../../components/contexts/vfx/sharedGL';
import { Box } from '@mui/material';
import type { ManifestationAspect } from '../../../../types/breakthrough';
import { creativitySigilFragment } from './creativitySigilFragment';
import { empathySigilFragment } from './empathySigilFragment';
import { agencySigilFragment } from './agencySigilFragment';

const VERTEX_SHADER_SOURCE = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = (a_position + 1.0) * 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`.trim();

const FRAGMENT_FOR: Record<ManifestationAspect, string> = {
  creativity: creativitySigilFragment,
  empathy: empathySigilFragment,
  agency: agencySigilFragment,
};

interface AspectSigilCanvasProps {
  aspect: ManifestationAspect;
  /** 0..1 progress. */
  value: number;
  /** Whether this sigil is the focused one (drives pulse). */
  focused?: boolean;
  /** Pixel size for the square canvas. */
  size?: number;
}

interface SigilState {
  buffer: WebGLBuffer | null;
  positionLocation: number;
  valueLocation: WebGLUniformLocation | null;
  timeLocation: WebGLUniformLocation | null;
  focusedLocation: WebGLUniformLocation | null;
}

/**
 * Renders an aspect sigil using a per-aspect WebGL fragment shader.
 *
 * Uniforms passed to each shader:
 *   u_value:    0..1 aspect progress
 *   u_time:     seconds since first paint
 *   u_focused:  0.0 or 1.0
 *
 * Fallback: if WebGL isn't available, renders an empty Box so the layout
 * still works (no crash).
 */
export const AspectSigilCanvas: React.FC<AspectSigilCanvasProps> = ({
  aspect,
  value,
  focused = false,
  size = 120,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{ value: number; focused: number } | null>(null);

  useEffect(() => {
    stateRef.current = {
      value: Math.max(0, Math.min(1, value)),
      focused: focused ? 1 : 0,
    };
  }, [value, focused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const effect: SharedGLEffect<SigilState> = {
      key: `aspectSigil:${aspect}`,
      vertSrc: VERTEX_SHADER_SOURCE,
      fragSrc: FRAGMENT_FOR[aspect],
      setup: (gl, program) => {
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );
        return {
          buffer,
          positionLocation: gl.getAttribLocation(program, 'a_position'),
          valueLocation: gl.getUniformLocation(program, 'u_value'),
          timeLocation: gl.getUniformLocation(program, 'u_time'),
          focusedLocation: gl.getUniformLocation(program, 'u_focused'),
        };
      },
      render: (gl, _program, state, frame) => {
        const cur = stateRef.current;
        gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
        gl.enableVertexAttribArray(state.positionLocation);
        gl.vertexAttribPointer(state.positionLocation, 2, gl.FLOAT, false, 0, 0);
        gl.uniform1f(state.valueLocation, cur?.value ?? 0);
        gl.uniform1f(state.timeLocation, frame.time);
        gl.uniform1f(state.focusedLocation, cur?.focused ?? 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.buffer);
      },
    };

    const registration = registerSharedGLEffect(canvas, effect);

    return () => {
      registration?.dispose();
    };
  }, [aspect]);

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'inline-block',
      }}
      style={{
        width: inlineDimension(size),
        height: inlineDimension(size),
      }}
    >
      <canvas
        ref={canvasRef}
        width={size * 2}
        height={size * 2}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </Box>
  );
};
