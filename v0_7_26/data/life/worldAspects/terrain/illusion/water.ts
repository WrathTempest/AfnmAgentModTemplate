import texture from '../../../../../assets/worldShaping/terrain/illusion/glass-silvering.webp';
import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { freshwater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [164, 174, 206],
  deep: [39, 53, 111],
  gleam: [221, 230, 255],
  opacity: 0.92,
  texture,
  shade: `
    // Reflect the original painted mirror plane through the surveyed banks.
    vec2 glassUV=world*vec2(.064,.0954)+vec2(.5,.71);
    glassUV.y+=shimmer*.04+.003*cos(t*.27+world.x*1.3);
    vec3 reflection=texture2D(surfaceMap,glassUV).rgb;
    vec3 silver=mix(mix(shallowColor,deepColor,soundingDepth),reflection,.68-.21*soundingDepth);
    silver+=vec3(.032*tooth+.036*fine+.5*shimmer);
    ink=mix(silver,gleamColor,shine);
`,
};
export const water = { ...freshwater, material };
