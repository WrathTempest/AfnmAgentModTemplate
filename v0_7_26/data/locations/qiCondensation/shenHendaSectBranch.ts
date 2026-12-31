import shenHendaSectBranchSceneImage from '../../../assets/locations/isometric/shenHendaSectBranch.jpg';
import { GameLocation } from '../../../types/location';
import { nineMountainSectName, shenHendaSectBranchName } from '../locationNames';

import bg from '../../../assets/locations/bg/shenHendaCityStreet.png';
import icon from '../../../assets/locations/icon/shenHendaSectBranch.png';
import { sectFavourExchange } from '../sect/sectFavourExchange';
import { tidaoFengAltarUnlocked } from '../../quests/questFlags';
import iconAsset from '../../../assets/locations/icon/MeditativeFury.png';

export const shenHendaSectBranch: GameLocation = {
  locationArt: shenHendaSectBranchSceneImage,
  name: shenHendaSectBranchName,
  battleArena: 'courtyard',
  description:
    'A branch of the Nine Mountain Sect, located in the bustling metropolis of Shen Henda City. Standing in stark opposition to the Heavenly Blade Sect, it is engaged in a constant struggle to acquire the most lucrative missions for its disciples, and to form the most powerful connections. As a result, the disciples that call this branch their home are some of the most politically savvy, and most able to navigate the unstable political landscape created by the noble houses.',
  image: bg,
  icon: icon,
  screenEffect: 'sparkle',
  music: 'Shenhenda',
  ambience: 'SectCourtyard',
  size: 'small',
  position: { x: -488, y: -2512 },
  unlocks: [],
  reputationName: nineMountainSectName,
  buildings: [
    {
      kind: 'crafting',
    
      position: { x: 0.5337267370152117, y: 0.55731942143209 },
},
    {
      kind: 'healer',
    
      position: { x: 0.578936549266822, y: 0.2922170973086743 },
},
    {
      kind: 'mission',
    
      position: { x: 0.34324457124347485, y: 0.3541405818518352 },
},
    {
      kind: 'trainingGround',
    
      position: { x: 0.4518393362153812, y: 0.7808651650172407 },
},
    { ...sectFavourExchange, position: { x: 0.799799419437627, y: 0.45444956935799263 } },
    {
      kind: 'altar',
      condition: tidaoFengAltarUnlocked,
      buff: {
        name: 'Meditative Fury',
        icon: iconAsset,
        canStack: true,
        stats: {
          power: {
            value: 0.2,
            stat: 'power',
            scaling: 'stacks',
          },
          damageBoost: {
            value: 9,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          power: { value: 0.05, stat: 'power' },
          barrierMitigation: { value: 5, stat: undefined },
        },
      },
    
      position: { x: 0.16727118242864436, y: 0.4888412222172465 },
},
  ],
};
