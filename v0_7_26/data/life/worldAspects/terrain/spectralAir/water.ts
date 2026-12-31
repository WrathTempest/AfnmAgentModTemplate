import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { freshwater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [116, 190, 189],
  deep: [21, 66, 80],
  gleam: [181, 245, 230],

  shade: `
    vec2 shear=world*vec2(1.1,2.5)+vec2(.63*wash-.031*t,.39*head+.037*t);
    float plume=washNoise(shear)+.08*fine;
    float mist=1.-smoothstep(.01,.107,abs(plume-.58));
    vec3 mistInk=mix(shallowColor,deepColor,soundingDepth)+.73*shimmer;
    ink=mix(mistInk,gleamColor,clamp(shine+mist*(.25+.23*head),0.,1.));
`,
};
export const water = { ...freshwater, material };
