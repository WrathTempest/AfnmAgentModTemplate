import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { freshwater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [152, 143, 191],
  deep: [65, 57, 109],
  gleam: [244, 231, 255],

  shade: `
    float seam=depth+.064*head+.017*fine;
    float stitch=1.-smoothstep(.004,.017,min(abs(seam-.135),abs(seam-.16)));
    float threadLight=.34+.66*smoothstep(.21,.81,wash+.12*sin(.6*t+world.y));
    vec3 currentInk=mix(shallowColor,deepColor,soundingDepth)+shimmer;
    ink=mix(currentInk,gleamColor,clamp(shine+threadLight*stitch,0.,1.));
`,
};
export const water = { ...freshwater, material };
