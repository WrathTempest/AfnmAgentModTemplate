import { GameLocation } from '../../../../types';
import imageAsset from '../../../../assets/locations/bg/TheBreach.png';
import iconAsset from '../../../../assets/locations/icon/TheBreach.png';
import { breachmawWyrm } from '../../../monsters/lifeFlourishing/breachmawWyrm';
import { lumenHollow } from './lumenHollow';

export const theBreach: GameLocation = {
  name: 'The Breach',
  battleArena: 'sinkholeRock',
  description:
    'The far edge of a great chasm in the earth. A sheer cliff that plunges down into blackness, lit only by the sickly glow of the jade bloom seeping up from the depths. Rushing winds blow down into the chasm, making the edges trecherous to navigate, lest a sudden gust send an adventurer tumbling down into the abyss below.',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'JadeForest',
  ambience: 'HighPass',
  position: { x: 10453, y: -3837 },
  size: 'normal',
  unlocks: [
    {
      location: lumenHollow,
      distance: 3,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: `You skirt the rim of the chasm until the cliff bends back on itself, the wind off the depths cold on the back of your neck. Past the bend the trees give way and a stretch of broken ground opens ahead. Pagoda roofs lean over collapsed vaults in the middle of it, green tile dulled by long weather, half-swallowed by jade creep along their lower beams. Smoke rises from a cluster of standing buildings on the far side, and three or four figures in patched grey robes move along the rubble paths between them.`,
        },
        {
          kind: 'unlockLocation',
          location: lumenHollow.name,
        },
      ],
    
      waypoints: [{ x: 10831, y: -3677 }, { x: 10966, y: -3551 }, { x: 10639, y: -3214 }, { x: 10808, y: -3010 }, { x: 10961, y: -3087 }],
},
  ],
  enemies: [
    {
      rarity: 'incandescent',
      condition: '1',
      enemy: breachmawWyrm,
      intro: [
        {
          kind: 'text',
          text: 'A grinding rasp climbs out of the chasm, stone shifting against stone on a scale that hurts to hear. The cliff edge in front of you breaks apart and a vast head lifts into the wind, plates of translucent jade-bone fused over diseased flesh, six pale-burning eyes opening one by one along its skull. The maw parts on a row of stalactite fangs and the wyrm hauls the rest of itself up out of the breach toward you.',
        },
      ],
    },
  ],
};
