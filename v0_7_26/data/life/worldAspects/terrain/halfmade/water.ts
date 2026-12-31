import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { freshwater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [198, 205, 176],
  deep: [84, 121, 111],
  gleam: [249, 242, 212],

  shade: `
    float blank=washNoise(world*vec2(.53,.85)+fine*.19);
    vec3 jade=mix(shallowColor,deepColor,soundingDepth)+shimmer;
    jade=mix(jade,gleamColor,clamp(.78*smoothstep(.35,.83,blank+.23*tooth)+shine,0.,1.));
    ink=jade;
`,
};
export const water = { ...freshwater, material };
