import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { suspendedWater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [209, 236, 211],
  deep: [54, 135, 140],
  gleam: [254, 252, 226],
  floating: true,
  shade: `
    float cloud=washNoise(world*vec2(.47,.88)+vec2(.32*wash-.022*t,.12*head));
    float core=mix(smoothstep(.023,.205,depth),soundingDepth,lake);
    vec3 pearl=mix(shallowColor,deepColor,core)+shimmer;
    float halo=mix(.23,.51,lake)*smoothstep(.22,.81,cloud)+shine;
    ink=mix(pearl,gleamColor,clamp(halo,0.,1.));
`,
};
export const water = { ...suspendedWater, material };
