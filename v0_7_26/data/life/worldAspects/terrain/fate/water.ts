import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { freshwater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [185, 95, 79],
  deep: [82, 25, 54],
  gleam: [247, 192, 129],
  warmLight: 1,
  shade: `
    float twist=washNoise(world*vec2(.87,1.84)+vec2(.0,t*.026));
    float wave=depth*2.1+.63*twist+.13*bloom+.061*wash;
    float filament=1.-smoothstep(.009,.055,abs(fract(wave)-.5));
    vec3 silk=mix(shallowColor,deepColor,soundingDepth)+vec3(.18,.048,.03)*(twist-.45)+shimmer;
    silk=mix(silk,gleamColor,clamp(.43*filament*(.42+head)+.87*shine,0.,1.));
    ink=silk;
`,
};
export const water = { ...freshwater, material };
