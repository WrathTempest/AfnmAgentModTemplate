import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { freshwater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [111, 26, 56],
  deep: [28, 14, 34],
  gleam: [239, 71, 91],
  warmLight: 1,
  shade: `
    vec2 jet=world*vec2(1.63,2.1)+vec2(.51*wash+.32*head,.46*bloom+.23*shimmer-.024*t);
    float ruby=washNoise(jet+vec2(washNoise(jet*.41),.48*fine));
    float flecks=smoothstep(.57,.9,ruby)*mix(.08,.27,lake);
    vec3 obsidian=mix(shallowColor,deepColor,soundingDepth)+vec3(.084,.03,.05)*(ruby-.55)+.26*shimmer;
    obsidian=mix(obsidian,gleamColor,flecks+(.52+.28*lake)*shine);
    obsidian+=vec3(.58,.34,.13)*smoothstep(.69,.89,ruby)*crest;
    ink=obsidian;
`,
};
export const water = { ...freshwater, material };
