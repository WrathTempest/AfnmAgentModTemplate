/**
 * Shared WebGL renderer for ButtonShineGlow.
 *
 * Like itemShineRenderer, one hidden master WebGL canvas is shared across
 * every button shine. The key difference: buttons are rectangular, not square,
 * so the canvas, viewport, and inscribed rect all support vec2 dimensions.
 *
 * The shader produces a glow that hugs the ENTIRE perimeter of the button.
 * Halo extends outward from every edge, a bright ring sits at the boundary,
 * and two bright comets of light travel around the perimeter in opposite
 * directions.
 */

import { registerSharedGLEffect, SharedGLEffect } from '../contexts/vfx/sharedGL';

const VERT_SRC = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_itemHalf;
  uniform vec3 u_color;
  uniform float u_shape; // 0 = rect, 1 = circle, 2 = hexagon
  uniform float u_cornerRadius;
  #ifdef TEXT_SHINE
  uniform sampler2D u_textField;
  uniform float u_textScale;
  #endif

  float rectSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  float circleSDF(vec2 p, float r) {
    return length(p) - r;
  }

  // 0..1 parameter walking counter-clockwise around the rect, starting at the
  // right-edge midpoint. Used to drive comets travelling around the perimeter.
  float perimeterParam(vec2 p, vec2 b) {
    vec2 ap = abs(p);
    vec2 sp = sign(p);
    vec2 nearest;
    if (ap.x >= b.x && ap.y >= b.y) {
      nearest = vec2(sp.x * b.x, sp.y * b.y);
    } else if (ap.x - b.x > ap.y - b.y) {
      nearest = vec2(sp.x * b.x, p.y);
    } else {
      nearest = vec2(p.x, sp.y * b.y);
    }
    float perim = 4.0 * (b.x + b.y);
    float s;
    float eps = 0.0001;
    if (nearest.x > b.x - eps) {
      s = nearest.y + b.y;
    } else if (nearest.y > b.y - eps) {
      s = 2.0 * b.y + (b.x - nearest.x);
    } else if (nearest.x < -b.x + eps) {
      s = 2.0 * b.y + 2.0 * b.x + (b.y - nearest.y);
    } else {
      s = 4.0 * b.y + 2.0 * b.x + (nearest.x + b.x);
    }
    return s / perim;
  }

  vec2 hexVertex(int i, vec2 b) {
    if (i == 1) return vec2(.82 * b.x, b.y);
    if (i == 2) return vec2(-.82 * b.x, b.y);
    if (i == 3) return vec2(-b.x, 0);
    if (i == 4) return vec2(-.82 * b.x, -b.y);
    if (i == 5) return vec2(.82 * b.x, -b.y);
    return vec2(b.x, 0);
  }

  // Distance and arc-length position on the actual six-sided perimeter.
  vec2 hexBoundary(vec2 p, vec2 b) {
    float nearest = 1.0e10;
    float position = 0.0;
    float walked = 0.0;
    float inside = 1.0;
    for (int i = 0; i < 6; i++) {
      vec2 start = hexVertex(i, b);
      vec2 edge = hexVertex(i + 1, b) - start;
      vec2 delta = p - start;
      float along = clamp(dot(delta, edge) / dot(edge, edge), 0.0, 1.0);
      float distance = length(delta - edge * along);
      if (distance < nearest) {
        nearest = distance;
        position = walked + length(edge) * along;
      }
      if (edge.x * delta.y - edge.y * delta.x < 0.0) inside = -1.0;
      walked += length(edge);
    }
    return vec2(-nearest * inside, position / walked);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy / u_resolution) * 2.0 - 1.0;
    float aspect = u_resolution.x / u_resolution.y;
    vec2 p = uv * vec2(aspect, 1.0);
    vec2 b = u_itemHalf;
    float corner = min(u_cornerRadius, min(b.x, b.y));
    float rectD = rectSDF(p, b, corner);
    float circR = min(b.x, b.y);
    float circD = circleSDF(p, circR);
    float d = mix(rectD, circD, min(u_shape, 1.0));
    vec2 hex = vec2(0);
    if (u_shape > 1.5) {
      hex = hexBoundary(p, b);
      d = hex.x;
    }
    #ifdef TEXT_SHINE
    vec2 textUV = gl_FragCoord.xy / u_resolution;
    textUV.y = 1.0 - textUV.y;
    vec2 encodedDistance = texture2D(u_textField, textUV).rg;
    float textDistance = (dot(encodedDistance, vec2(65280.0, 255.0)) - 32768.0) / 256.0;
    d = textDistance * u_textScale;
    #endif
    float outside = max(d, 0.0);
    float t = u_time;

    float halo = exp(-outside * 9.0);
    float ring = exp(-abs(d) * 22.0);
    // Tighter than the old 3.5 so the coloured body hugs the glow and dies out
    // well before the canvas edge, instead of flooding the whole area as a flat
    // clipped field.
    float wash = exp(-outside * 7.0) * 0.5;
    #ifdef TEXT_SHINE
    // Pixel-based widths keep the glow soft at every font size. The narrow
    // highlight and broad halo both decay smoothly, without a solid white rim.
    float textOutside = max(textDistance, 0.0);
    float textBreath = 0.5 + 0.5 * sin(t * 1.4 + p.x * 0.5);
    float textSpread = 0.85 + 0.35 * textBreath;
    halo = exp(-pow(textOutside / (4.0 * textSpread), 2.0));
    ring = exp(-pow(textDistance / (1.2 * textSpread), 2.0)) * 0.35;
    wash = exp(-pow(textOutside / (7.0 * textSpread), 2.0)) * 0.25;
    #endif

    float ang = atan(p.y, p.x);
    float circleParam = fract(ang / 6.2831853 + 1.0);
    float pParam = u_shape > 1.5 ? hex.y : mix(perimeterParam(p, b), circleParam, u_shape);
    float c1 = fract(pParam - t * 0.18);
    float c2 = fract(pParam + t * 0.18 + 0.5);
    float comet1 = exp(-pow((c1 - 0.5) * 10.0, 2.0));
    float comet2 = exp(-pow((c2 - 0.5) * 10.0, 2.0));
    float comet = (comet1 + comet2) * ring * 2.6;

    float pulse = 0.85 + 0.15 * sin(t * 2.0);

    // Drive the body with the animation so the glow is LIVE, not a static frame.
    // Two TIGHT lobes travel around the perimeter in opposite directions; the
    // body lights up where they are and drops to ZERO between them (no floor), so
    // the gaps go fully transparent and show the background instead of holding a
    // constant amber border. The coloured depth rides with the moving light.
    float lobe1 = exp(-pow((fract(pParam - t * 0.16) - 0.5) * 7.0, 2.0));
    float lobe2 = exp(-pow((fract(pParam + t * 0.16 + 0.5) - 0.5) * 7.0, 2.0));
    float travel = clamp(lobe1 + lobe2, 0.0, 1.0);
    #ifdef TEXT_SHINE
    // Keep every glyph illuminated. Only the spread and intensity breathe,
    // instead of travelling highlights leaving dark gaps between them.
    travel = 1.0;
    pulse = 0.85 + 0.3 * textBreath;
    comet = ring * (0.25 + 0.25 * textBreath);
    #endif

    float outMask = smoothstep(-0.015, 0.01, d);
    #ifdef TEXT_SHINE
    outMask = smoothstep(-0.75, 0.5, textDistance);
    #endif
    float Lglow = ((ring * 0.8 + halo * 0.55 + wash * 0.6) * travel + comet) * pulse * outMask;

    // Colour scales with glow strength, so the body keeps its gold -> deep
    // amber DEPTH beneath the white-hot ring. The dark "rendered everywhere"
    // field was the broad wash reaching the canvas edge and clipping into a
    // rectangle; wash is tightened above and the edge fade zeroes alpha at the
    // boundary, so this depth now sits only underneath the glow.
    vec3 colour = u_color * Lglow;
    float hot = comet * 0.7;
    colour += vec3(hot, hot * 0.9, hot * 0.55);
    colour = min(colour, vec3(1.0));

    float alpha = clamp(Lglow * 1.4, 0.0, 0.96);
    // Fade the glow to fully transparent before it reaches the rectangular
    // canvas boundary, otherwise the soft halo is hard-clipped at the canvas
    // edge and reads as an opaque box (worst on large buttons, where the fixed
    // px padding is proportionally small). pad is the gap from the button
    // edge to the canvas edge in p-space; it is equal on both axes because
    // ButtonShineGlow pads every side by the same number of pixels.
    float pad = 1.0 - b.y;
    alpha *= 1.0 - smoothstep(pad * 0.5, pad, outside);
    // Premultiplied output for the shared context (blends ONE, 1-SRC_ALPHA).
    gl_FragColor = vec4(colour * alpha, alpha);
  }
`;

interface ShineState {
  buffer: WebGLBuffer | null;
  posAttr: number;
  uTime: WebGLUniformLocation | null;
  uRes: WebGLUniformLocation | null;
  uItemHalf: WebGLUniformLocation | null;
  uColor: WebGLUniformLocation | null;
  uShape: WebGLUniformLocation | null;
  uCornerRadius: WebGLUniformLocation | null;
  textTexture: WebGLTexture | null;
  uTextField: WebGLUniformLocation | null;
  uTextScale: WebGLUniformLocation | null;
}

export const BUTTON_SHINE_PROGRAM = {
  key: 'buttonShine',
  vertSrc: VERT_SRC,
  fragSrc: FRAG_SRC,
};

export const BUTTON_TEXT_SHINE_PROGRAM = {
  key: 'buttonShineText',
  vertSrc: VERT_SRC,
  fragSrc: `#define TEXT_SHINE\n${FRAG_SRC}`,
};

export interface ShineTextField {
  width: number;
  height: number;
  pixels: Uint8Array;
  cssHeight: number;
}

interface ShineParams {
  pxW: number;
  pxH: number;
  itemHalf: [number, number];
  color: [number, number, number];
  shape: number;
  cornerRadius: number;
  time: number;
}

export type ButtonShineShape = 'rect' | 'circle' | 'hex';

export interface ButtonShineRegistration {
  update: (
    pxW: number,
    pxH: number,
    itemHalf: [number, number],
    color: [number, number, number],
    shape: ButtonShineShape,
    cornerRadius: number,
  ) => void;
  dispose: () => void;
}

export function registerButtonShine(
  displayCanvas: HTMLCanvasElement,
  pxW: number,
  pxH: number,
  itemHalf: [number, number],
  color: [number, number, number],
  shape: ButtonShineShape = 'rect',
  cornerRadius = 0,
  textField?: ShineTextField,
): ButtonShineRegistration | null {
  const params: ShineParams = {
    pxW,
    pxH,
    itemHalf,
    color,
    shape: shape === 'hex' ? 2 : shape === 'circle' ? 1 : 0,
    cornerRadius,
    time: Math.random() * 100,
  };
  displayCanvas.width = pxW;
  displayCanvas.height = pxH;

  const effect: SharedGLEffect<ShineState> = {
    ...(textField ? BUTTON_TEXT_SHINE_PROGRAM : BUTTON_SHINE_PROGRAM),
    setup: (gl, program) => {
      const textTexture = textField ? gl.createTexture() : null;
      if (textField && textTexture) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textTexture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          textField.width,
          textField.height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          textField.pixels,
        );
      }
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );
      return {
        buffer,
        posAttr: gl.getAttribLocation(program, 'a_position'),
        uTime: gl.getUniformLocation(program, 'u_time'),
        uRes: gl.getUniformLocation(program, 'u_resolution'),
        uItemHalf: gl.getUniformLocation(program, 'u_itemHalf'),
        uColor: gl.getUniformLocation(program, 'u_color'),
        uShape: gl.getUniformLocation(program, 'u_shape'),
        uCornerRadius: gl.getUniformLocation(program, 'u_cornerRadius'),
        textTexture,
        uTextField: gl.getUniformLocation(program, 'u_textField'),
        uTextScale: gl.getUniformLocation(program, 'u_textScale'),
      };
    },
    render: (gl, _program, state, frame) => {
      params.time += frame.dt * (textField ? 0.5 : 1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
      gl.enableVertexAttribArray(state.posAttr);
      gl.vertexAttribPointer(state.posAttr, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(state.uTime, params.time);
      gl.uniform2f(state.uRes, frame.width, frame.height);
      gl.uniform2f(state.uItemHalf, params.itemHalf[0], params.itemHalf[1]);
      gl.uniform3f(state.uColor, params.color[0], params.color[1], params.color[2]);
      gl.uniform1f(state.uShape, params.shape);
      gl.uniform1f(state.uCornerRadius, params.cornerRadius);
      if (textField) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, state.textTexture);
        gl.uniform1i(state.uTextField, 0);
        gl.uniform1f(state.uTextScale, 2.0 / textField.cssHeight);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    teardown: (gl, state) => {
      gl.deleteBuffer(state.buffer);
      if (state.textTexture) gl.deleteTexture(state.textTexture);
    },
  };

  const registration = registerSharedGLEffect(displayCanvas, effect);
  if (!registration) return null;

  return {
    update: (newW, newH, newHalf, newColor, newShape, newCornerRadius) => {
      params.pxW = newW;
      params.pxH = newH;
      params.itemHalf = newHalf;
      params.color = newColor;
      params.shape = newShape === 'hex' ? 2 : newShape === 'circle' ? 1 : 0;
      params.cornerRadius = newCornerRadius;
      if (displayCanvas.width !== newW || displayCanvas.height !== newH) {
        displayCanvas.width = newW;
        displayCanvas.height = newH;
      }
    },
    dispose: () => registration.dispose(),
  };
}

export function hexToVividRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);
  if (!m) return [1, 1, 1];
  const r = parseInt(m[1], 16) / 255;
  const g = parseInt(m[2], 16) / 255;
  const b = parseInt(m[3], 16) / 255;
  const maxC = Math.max(r, g, b) || 1;
  return [r / maxC, g / maxC, b / maxC];
}
