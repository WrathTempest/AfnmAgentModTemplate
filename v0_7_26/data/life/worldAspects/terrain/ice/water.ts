import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { meltwater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [177, 223, 236],
  deep: [34, 92, 139],
  gleam: [224, 243, 251],
  frost: 1,
  fall: { speed: 0.84 },
  shade: `
    vec3 glacial=mix(mix(shallowColor,deepColor,soundingDepth), cold,.78*sea);
    glacial+=shimmer*(.92-.57*sea)+.035*bloom;
    glacial=mix(glacial,gleamColor,.73*shine);
    glacial+=vec3(.055,.062,.06)*(1.-smoothstep(.02,.17,depth));
    // Freezing starts in still, shallow water. Corridors of
    // exposed blue run between broken shelves along the banks.
    if(lake>.02){
      vec2 u=world*vec2(.39,.66);
      vec2 warp=vec2(washNoise(u*.55),washNoise(u*.49+3.5));
      float slab=washNoise(u+warp*1.48);
      float chip=washNoise(u*4.1+slab*.74);
      vec2 p=u*1.68+warp*.76+vec2(.07*chip,.04*slab)+fine*.025;
      vec2 grid=floor(p);
      float nearest=4.,next=4.,shelfHeight=0.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec2 base=grid+vec2(float(i),float(j));
        vec2 seed=sampleSeed(base);
        vec2 v=base+.08+.84*seed-p;
        float d=dot(v,v);
        if(d<nearest){
          next=nearest;
          nearest=d;
          shelfHeight=seed.x;
        }else next=min(next,d);
      }
      float split=sqrt(next)-sqrt(nearest);
      float exposure=.53*depth+.57*sounding.y;
      float drift=washNoise(u*.68+vec2(4.71,1.3));
      float cold=(.40+.52*(drift-.5)+.12*(warp.x-.45))*frost-exposure-current*.14-.9*thaw
          +.174*(slab-.5)+.037*(chip-.48)+.017*fine;
      float edge=cold+.092*(shelfHeight-.53);
      float broken=1.-smoothstep(.025,.089,split);
      float iceFace=edge-.027*broken;
      float melt=smoothstep(-.16,.02,cold);
      float rim=smoothstep(-.055,-.016,iceFace);
      float cap=smoothstep(-.004,.012,iceFace);
      vec3 lip=mix(vec3(.28,.57,.68),vec3(.58,.79,.84),clamp(.34+.38*facing+.26*head,0.,1.));
      vec3 snowInk=vec3(.77,.86,.91)+vec3(.08*fine+.076*bloom+.16*(shelfHeight-.5));
      snowInk+=vec3(.065,.045,.025)*smoothstep(.014,.29,cold);
      snowInk+=vec3(.09,.077,.058)*(1.-smoothstep(.005,.035,iceFace));
      snowInk-=vec3(.14,.085,.05)*broken*(1.-smoothstep(.01,.15,cold));
      // The spring keeps a pool of open meltwater inside the ice.
      float weight=lake*(1.-smoothstep(.05,.68,qi));
      glacial=mix(glacial,vec3(.25,.57,.66),weight*melt*.55);
      glacial=mix(glacial,lip,weight*rim);
      glacial=mix(glacial,snowInk,weight*cap);
    }

    ink=glacial;
`,
};
export const water = { ...meltwater, material };
