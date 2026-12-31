import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { lava } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [137, 61, 43],
  deep: [235, 91, 35],
  gleam: [255, 222, 117],
  opacity: 0.92,
  heat: 1,
  thaw: 1,
  warmLight: 1,
  fall: {
    speed: 0.45,
    glow: true,
    ramp: [
      [47, 24, 35],
      [159, 39, 17],
      [249, 81, 9],
      [255, 141, 18],
      [255, 218, 92],
      [255, 246, 178],
    ],
  },
  shade: `
    vec2 uv=world*vec2(.38,.76);
    vec2 warped=uv+vec2(washNoise(uv*.89),washNoise(uv*.87+6.))*.78;
    float field=washNoise(warped);
    float shale=washNoise(warped*2.73+.43*field);
    float fold=field+.34*shale+.12*washNoise(uv*6.1)+.024*fine;
    float crack=1.-smoothstep(.001,.023,abs(fold-.77));
    float vein=1.-smoothstep(.01,.23,abs(fold-.77));
    float channel=smoothstep(.02,.58,depth+.12*shale-.064);
    float cooled=washNoise(warped*4.4+vec2(field,2.*shale));
    float heat=clamp(.075+.36*vein+.31*crack+.28*channel+.19*shale
      -.20*field+.066*fine-.15*(1.-channel)+.09*cooled,.0,1.);
    // A flowing tongue stays incandescent through the shallow headwaters.
    // Only the crust along its banks and the broad rafts cool to charcoal.
    if(lake<.995){
      // Move brighter pockets with the flow. Crossfade the same two
      // phases as the wash to avoid a jump when the cycle wraps.
      vec2 churn=world+vec2(.18*shale+.14*wash,.14*cooled+.08*bloom);
      vec2 scale=vec2(2.13,3.57);
      float molten=mix(washNoise((churn-(other-.5)*travel*.71)*scale),
                       washNoise((churn-(cycle-.5)*travel*.71)*scale),weight);
      float run=smoothstep(.008,.164,depth+.061*(molten-.5)+.025*fine);
      float ember=.14+run*(.42+.43*molten+.08*crack)+.10*(wash-.5)+.064*fine;
      heat=max(heat,(1.-lake)*ember);
    }
    vec3 fire=mix(vec3(.145,.103,.145),vec3(.58,.12,.073),smoothstep(.04,.5,heat));
    fire=mix(fire,vec3(1.,.39,.058),smoothstep(.39,.74,heat));
    fire=mix(fire,vec3(1.,.90,.49),smoothstep(.73,1.,heat));
    ink=(fire+vec3(.048,.028,.023)*(chips-.5)+vec3(.6,.3,.05)*shimmer);
`,
};
export const water = { ...lava, material };
