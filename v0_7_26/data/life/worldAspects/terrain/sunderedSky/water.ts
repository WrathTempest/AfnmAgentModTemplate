import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { suspendedWater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [85, 101, 183],
  deep: [25, 35, 94],
  gleam: [183, 218, 255],
  floating: true,
  isolated: true,
  shade: `
    vec2 bend=world*vec2(1.35,3.62)+vec2(.61*wash,.22*head+.18*bloom);
    float ribbonField=washNoise(bend);
    float line=1.-smoothstep(.0,.06,abs(ribbonField-.52));
    vec3 veil=mix(shallowColor,deepColor,soundingDepth)+vec3(.089,.042,.22)*(ribbonField-.37);
    float pointLight=pow(max(0.,fine+.51),4.)*(.52+.48*cos(t+world.x*3.));
    ink=mix(veil,gleamColor,clamp(.34*line+shine+.87*pointLight,0.,1.));
`,
};
export const water = { ...suspendedWater, material };
