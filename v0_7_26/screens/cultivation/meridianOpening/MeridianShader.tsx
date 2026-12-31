import { useContext, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  registerSharedGLEffect,
  type SharedGLEffect,
  type SharedGLRegistration,
} from '../../../components/contexts/vfx/sharedGL';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import type { RootState } from '../../../store';
import type { BreakthroughState } from '../../../types';
import { physicalStatistics } from '../../../types';
import meridian1 from '../../../assets/screens/cultivation/meridian1.png';
import meridian2 from '../../../assets/screens/cultivation/meridian2.png';
import meridian3 from '../../../assets/screens/cultivation/meridian3.png';
import { greaterMeridianLocations, meridianLocations } from './meridianLocations';
import { MERIDIAN_NEEDLE_COUNT } from '../../../util/meridianOpening';
import { MERIDIAN_OPENING_DURATION_MS } from './meridianOpeningUtils';
import { MERIDIAN_FLOW_GLSL } from './meridianEnergy';
import { getAwakenedPath } from '../../../util/getMeridianEffects';

const MERIDIAN_POINT_COUNT = MERIDIAN_NEEDLE_COUNT + greaterMeridianLocations.length;

export const meridianFragmentShader = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_motion;
uniform float u_open;
uniform float u_opening;
uniform sampler2D u_veins;
uniform vec4 u_points[${MERIDIAN_POINT_COUNT}];
out vec4 outColor;
${MERIDIAN_FLOW_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy/u_resolution;
  uv.y = 1.-uv.y;
  float aspect = u_resolution.x/u_resolution.y;
  vec3 color = vec3(.105,.098,.083);
  float flowTime = u_time*u_motion;
  float opening = u_motion * step(0.,u_opening) * (1.-step(1.,u_opening));
  float progress = clamp(u_opening,0.,1.);
  float gathering = smoothstep(0.,.34,progress)*(1.-smoothstep(.34,.46,progress))*opening;
  float discharge = smoothstep(.32,.375,progress)*(1.-smoothstep(.65,.98,progress))*opening;
  float flash = exp(-pow((progress-.375)/.045,2.))*opening;
  float afterglow = smoothstep(.375,.48,progress)*(1.-smoothstep(.72,1.,progress))*opening;
  float expansion = clamp((progress-.34)/.55,0.,1.);
  vec2 centre = vec2(.5,.67);
  vec2 bodyPoint = uv*vec2(aspect,1.);
  vec2 origin = centre*vec2(aspect,1.);
  float bodyRadius = length(bodyPoint-origin);
  float openingWave = exp(-pow((bodyRadius-expansion*.95)*35.,2.))*discharge;
  openingWave += exp(-pow((bodyRadius-expansion*.65)*45.,2.))*afterglow*.55;
  color *= 1.-gathering*.65;
  for(int i=0;i<${MERIDIAN_POINT_COUNT};i++) {
    vec4 node = u_points[i];
    if(node.x<0.) continue;
    vec2 delta = (uv-node.xy)*vec2(aspect,1.);
    float charge = node.z;
    float age = u_time-node.w;
    bool placing = i<${MERIDIAN_NEEDLE_COUNT} && charge>.5 && age>=0. && age<2. && u_motion>.5;
    // The rotated vein tile fits inside .174. Placement rings travel at
    // most .24, with an extra .08 for their fading tails. Skip invisible
    // contributions before doing square roots, texture reads or spark math.
    float extent = placing ? .32 : .18;
    float radiusSquared = dot(delta,delta);
    if(radiusSquared>extent*extent) continue;
    float radius = sqrt(radiusSquared);
    if(i<${MERIDIAN_NEEDLE_COUNT}) {
      float angle = float(i)*2.399963;
      float c = cos(angle), s = sin(angle);
      vec2 local = mat2(c,-s,s,c)*delta/.245 + .5;
      if(all(greaterThanEqual(local,vec2(0.))) && all(lessThanEqual(local,vec2(1.)))) {
        vec4 vein = texture(u_veins,vec2((local.x+mod(float(i),3.))/3.,local.y));
        float flow = meridianFlow(radius,flowTime,float(i));
        float inwardFlow = meridianFlow(radius,-flowTime*3.,float(i))*gathering;
        vec3 pigment = vein.rgb*(.48+charge*(.65+flow*.55)+openingWave*4.+inwardFlow*1.6+afterglow*.9);
        pigment += vec3(1.,.88,.55)*(openingWave*1.4+flash*.8);
        color = mix(color,pigment,vein.a*.75);
        color += vec3(1.,.62,.13)*vein.a*charge*flow*.12;
        color += vec3(1.,.65,.14)*vein.a*(afterglow*.65+inwardFlow*.4);
      }
    }
    color += vec3(.6,.31,.07)*charge*exp(-radius*95.)*.3;
    color += vec3(1.,.9,.55)*exp(-radius*90.)*(openingWave+flash)*.7;
    if(placing) {
      float fade = pow(1.-age/2.,2.);
      float front = exp(-abs(radius-age*.12)*160.);
      float angle = atan(delta.y,delta.x);
      float sparks = pow(max(0.,sin(angle*17.+float(i))),24.);
      color += vec3(1.,.68,.2)*fade*(front*.5+sparks*exp(-abs(radius-age*.09)*110.));
      color += vec3(1.,.94,.68)*exp(-radius*120.)*exp(-age*5.);
    }
  }
  color += vec3(.11,.055,.008)*exp(-length((uv-vec2(.5,.67))*vec2(aspect,1.))*14.)*u_open;
  color += vec3(1.,.65,.15)*openingWave*.7;
  color += vec3(1.,.83,.4)*exp(-bodyRadius*(28.-gathering*12.))*(gathering*3.5+flash*6.);
  color = mix(color,vec3(1.,.94,.72),flash*.22);
  color += vec3(1.,.6,.12)*afterglow*.06;
  color = vec3(1.) - exp(-max(color,vec3(0.)));
  outColor = vec4(color,1.);
}`;

/** The same authored branches remain visible with reduced motion or VFX off. */
function paintMeridianFallback(
  canvas: HTMLCanvasElement,
  breakthrough: BreakthroughState,
  images: readonly HTMLImageElement[],
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#1b1915';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  meridianLocations.forEach((point, index) => {
    const image = images[index % 3];
    if (!image?.complete || !image.naturalWidth) return;
    const size = canvas.height * 0.245;
    ctx.save();
    ctx.translate(
      (parseFloat(point.left) * canvas.width) / 100,
      (parseFloat(point.top) * canvas.height) / 100,
    );
    ctx.rotate(-index * 2.399963);
    ctx.globalAlpha = breakthrough.meridianOpening?.[index] ? 0.85 : 0.35;
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
    ctx.restore();
  });
}

interface MeridianShaderState {
  buffer: WebGLBuffer | null;
  texture: WebGLTexture | null;
  points: WebGLUniformLocation | null;
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  motion: WebGLUniformLocation | null;
  open: WebGLUniformLocation | null;
  opening: WebGLUniformLocation | null;
  veins: WebGLUniformLocation | null;
}

export function MeridianShader() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { quality } = useContext(VfxContext);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const live = useRef(breakthrough);
  const invalidate = useRef<(() => void) | undefined>(undefined);
  useEffect(() => {
    live.current = breakthrough;
    invalidate.current?.();
  }, [breakthrough]);
  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    let disposed = false;
    let loaded = 0;
    let registration: SharedGLRegistration<MeridianShaderState> | null = null;
    const images = [meridian1, meridian2, meridian3].map(() => new Image());
    const drawFallback = () => paintMeridianFallback(target, live.current, images);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motion.matches;
    const points = new Float32Array(MERIDIAN_POINT_COUNT * 4);
    const previous = new Float32Array(MERIDIAN_POINT_COUNT);
    let first = true;
    let version = live.current;
    let previouslyOpen = Boolean(live.current.greaterMeridianOpening?.open);
    let openingStartedAt: number | undefined;
    const effect: SharedGLEffect<MeridianShaderState> = {
      key: 'meridianAwakening',
      onLost: () => {
        invalidate.current = drawFallback;
        drawFallback();
      },
      vertSrc: `#version 300 es
in vec2 a_position;
void main(){ gl_Position=vec4(a_position,0.,1.); }`,
      fragSrc: meridianFragmentShader,
      fps: quality === 'low' ? 30 : 60,
      shouldRenderContinuously: () => !reduced || version !== live.current,
      setup: (gl, program) => {
        const atlas = document.createElement('canvas');
        atlas.width = 768;
        atlas.height = 256;
        const paint = atlas.getContext('2d');
        images.forEach((image, index) => paint?.drawImage(image, index * 256, 0, 256, 256));
        const texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        return {
          buffer,
          texture,
          points: gl.getUniformLocation(program, 'u_points[0]'),
          resolution: gl.getUniformLocation(program, 'u_resolution'),
          time: gl.getUniformLocation(program, 'u_time'),
          motion: gl.getUniformLocation(program, 'u_motion'),
          open: gl.getUniformLocation(program, 'u_open'),
          opening: gl.getUniformLocation(program, 'u_opening'),
          veins: gl.getUniformLocation(program, 'u_veins'),
        };
      },
      render: (gl, program, state, frame) => {
        const current = live.current;
        const isOpen = Boolean(current.greaterMeridianOpening?.open);
        if (!isOpen) openingStartedAt = undefined;
        else if (!previouslyOpen) openingStartedAt = frame.time;
        previouslyOpen = isOpen;
        const openingProgress =
          openingStartedAt === undefined
            ? -1
            : (frame.time - openingStartedAt) / (MERIDIAN_OPENING_DURATION_MS / 1000);
        const forged = physicalStatistics.filter(
          (stat) => current.bodyForging?.forging?.forgedStats[stat],
        );
        for (let i = 0; i < MERIDIAN_POINT_COUNT; i++) {
          const position =
            i < MERIDIAN_NEEDLE_COUNT
              ? meridianLocations[i]
              : greaterMeridianLocations[i - MERIDIAN_NEEDLE_COUNT];
          const stat = forged[i - MERIDIAN_NEEDLE_COUNT];
          const charge =
            i < MERIDIAN_NEEDLE_COUNT
              ? Number(Boolean(current.meridianOpening?.[i]))
              : Number(stat !== undefined && getAwakenedPath(current, stat) !== undefined);
          points[i * 4] =
            i >= MERIDIAN_NEEDLE_COUNT &&
            (!current.greaterMeridianOpening?.open || stat === undefined)
              ? -1
              : position
                ? parseFloat(position.left) / 100
                : -1;
          points[i * 4 + 1] = position ? parseFloat(position.top) / 100 : -1;
          points[i * 4 + 2] = charge;
          if (first) points[i * 4 + 3] = -100;
          else if (charge > previous[i]) points[i * 4 + 3] = frame.time;
          previous[i] = charge;
        }
        first = false;
        version = current;
        gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
        const attribute = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(attribute);
        gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
        gl.disable(gl.BLEND);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, state.texture);
        gl.uniform1i(state.veins, 0);
        gl.uniform4fv(state.points, points);
        gl.uniform2f(state.resolution, frame.width, frame.height);
        gl.uniform1f(state.time, frame.time);
        gl.uniform1f(state.motion, reduced ? 0 : 1);
        gl.uniform1f(state.open, isOpen ? 1 : 0);
        gl.uniform1f(
          state.opening,
          openingProgress >= 0 && openingProgress < 1 ? openingProgress : -1,
        );
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      teardown: (gl, state) => {
        gl.deleteBuffer(state.buffer);
        gl.deleteTexture(state.texture);
      },
    };
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      target.width = Math.max(1, Math.round(target.clientWidth * scale));
      target.height = Math.max(1, Math.round(target.clientHeight * scale));
      if (registration) registration.invalidate();
      else drawFallback();
    };
    images.forEach((image, index) => {
      image.onload = () => {
        if (disposed) return;
        loaded++;
        if (loaded === 3) {
          registration = quality === 'off' ? null : registerSharedGLEffect(target, effect);
          invalidate.current = registration?.invalidate ?? drawFallback;
        }
        resize();
      };
      image.src = [meridian1, meridian2, meridian3][index];
    });
    invalidate.current = drawFallback;
    const changeMotion = () => {
      reduced = motion.matches;
      registration?.invalidate();
    };
    motion.addEventListener('change', changeMotion);
    const observer = new ResizeObserver(resize);
    observer.observe(target);
    resize();
    return () => {
      disposed = true;
      images.forEach((image) => {
        image.onload = null;
      });
      observer.disconnect();
      motion.removeEventListener('change', changeMotion);
      invalidate.current = undefined;
      registration?.dispose();
    };
  }, [quality]);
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
        background: '#1b1915',
      }}
    />
  );
}
