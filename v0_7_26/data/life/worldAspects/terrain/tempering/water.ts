import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { moltenMetal } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [91, 69, 72],
  deep: [229, 143, 65],
  gleam: [255, 238, 180],
  heat: 1,
  warmLight: 1,
  fall: {
    speed: 0.55,
    glow: true,
    ramp: [
      [41, 41, 55],
      [91, 69, 72],
      [187, 91, 46],
      [229, 143, 65],
      [255, 238, 180],
      [255, 252, 218],
    ],
  },
  shade: `
    vec2 p=world*vec2(.52,.88);
    vec2 curl=vec2(washNoise(p*.68+.019*t),washNoise(p*.85+5.6-.016*t))-.5;
    vec2 swirl=mat2(.89,.456,-.456,.89)*(p+1.29*curl+.13*flow);
    float vein=washNoise(swirl);
    float ripple=washNoise(swirl*2.54+vec2(vein*.78,.2*wash)+.019*t);
    float face=vein+.31*(ripple-.5)+.11*(wash-.5)+.016*fine;
    float edge=face-.46+.16*(soundingDepth-.5);
    float channel=(1.-lake)*smoothstep(.017,.16,depth);
    float ember=clamp(.23+.63*soundingDepth+.26*face+.21*channel+.09*shimmer,0.,1.);
    vec3 iron=mix(shallowColor,deepColor,ember)+shimmer*.53;
    vec3 steel=vec3(.16,.19,.25)+vec3(.2,.23,.27)*ripple;
    float flake=washNoise(1.56*swirl+vec2(.33*ripple+.03*t,1.7*vein));
    float reflection=(1.-smoothstep(-.24,-.015,edge))*(.84-.64*channel);
    iron=mix(iron,steel,reflection);
    float arc=(1.-smoothstep(.002,.053,abs(edge)))*smoothstep(.26,.71,flake);
    float glint=(1.-smoothstep(.005,.023,abs(edge+.09)))*smoothstep(.46,.69,ripple);
    iron=mix(iron,gleamColor,clamp(.34*smoothstep(.025,.39,edge)+.68*arc+.55*shine+.14*channel,0.,1.));
    iron=mix(iron,vec3(.92,.94,1.),.79*glint*(1.-.63*channel));
    iron*=.78+.22*smoothstep(.02,.18,depth);
    ink=iron;
`,
};
export const water = { ...moltenMetal, material };
