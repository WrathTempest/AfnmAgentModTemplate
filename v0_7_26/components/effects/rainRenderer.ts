import type { SharedGLEffect } from '../contexts/vfx/sharedGL';
import { rainTimePeriod, rainVertexData, type RainDrop } from './rainMotion';

interface RainState {
  buffer: WebGLBuffer;
  corner: number;
  motion: number;
  time: WebGLUniformLocation | null;
  resolution: WebGLUniformLocation | null;
}

const vertexShader = `#version 300 es
precision highp float;
in vec2 a_corner;
in vec4 a_motion;
uniform vec2 u_resolution;
uniform float u_time;
out vec2 v_uv;
void main() {
  float progress = fract(u_time / a_motion.z + a_motion.w);
  vec2 position = vec2(a_motion.x + a_motion.y * progress,
    -50.0 + (u_resolution.y + 100.0) * progress) + a_corner * vec2(5.0, 50.0);
  vec2 clip = position / u_resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_corner;
}`;

const fragmentShader = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 colour;
void main() {
  float distance = length(v_uv * 2.0 - 1.0) - 1.0;
  float edge = max(fwidth(distance), 0.0001);
  float coverage = 1.0 - smoothstep(-edge * 0.5, edge * 0.5, distance);
  float alpha = coverage * v_uv.y * 0.5;
  // CSS interpolates transparent gradient stops in premultiplied colour.
  colour = vec4(vec3(66.0, 134.0, 199.0) / 255.0 * alpha, alpha);
}`;

/** One draw for the entire field, using the existing shared WebGL context. */
export function createRainEffect(
  drops: readonly RainDrop[],
  width: number,
  height: number,
  onLost: () => void,
): SharedGLEffect<RainState> {
  const data = rainVertexData(drops);
  return {
    key: 'rain',
    vertSrc: vertexShader,
    fragSrc: fragmentShader,
    onLost,
    setup(gl, program) {
      const buffer = gl.createBuffer();
      if (!buffer) throw new Error('Could not create the rain vertex buffer');
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return {
        buffer,
        corner: gl.getAttribLocation(program, 'a_corner'),
        motion: gl.getAttribLocation(program, 'a_motion'),
        time: gl.getUniformLocation(program, 'u_time'),
        resolution: gl.getUniformLocation(program, 'u_resolution'),
      };
    },
    render(gl, _program, state, frame) {
      gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
      gl.enableVertexAttribArray(state.corner);
      gl.vertexAttribPointer(state.corner, 2, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(state.motion);
      gl.vertexAttribPointer(state.motion, 4, gl.FLOAT, false, 24, 8);
      gl.uniform1f(state.time, frame.time % rainTimePeriod);
      gl.uniform2f(state.resolution, width, height);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, drops.length * 6);
    },
    teardown(gl, state) {
      gl.deleteBuffer(state.buffer);
    },
  };
}
