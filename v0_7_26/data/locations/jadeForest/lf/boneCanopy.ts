import { GameLocation } from '../../../../types';

import imageAsset from '../../../../assets/locations/bg/boneCanopy.png';
import iconAsset from '../../../../assets/locations/icon/BoneCanopy.png';
import { theBreach } from './theBreach';
import { latticefangStalker } from '../../../monsters/lifeFlourishing/latticefangStalker';
import { chimeRibCarrionApe } from '../../../monsters/lifeFlourishing/chimeRibCarrionApe';

export const boneCanopy: GameLocation = {
  name: 'Bone Canopy',
  battleArena: 'boneCanopy',
  description:
    'A strange canopy covers this portion of forest. Centuries upon centuries of beast carcasses, fused together and transmuted to translucent jade by the bloom. The morbid lattice creaks and chimes when the wind moves through it, and the eerie patterns of light dancing across the forest floor are said to be the spirits of the long-dead beasts trapped within. Anyone travelling this deep in the forest must be ever-vigilant, as the lattice is home to yet more beasts looking to drop down and snatch any prey that wanders too close.',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'JadeForest',
  ambience: 'JadeCanopy',
  position: { x: 9868, y: -3899 },
  size: 'normal',
  unlocks: [
    {
      location: theBreach,
      distance: 3,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: `The bone chimes above you thin out, and a cold breath crawls across your face. The ground tilts under your boots, gravel rolling forward and vanishing over something ahead, and you slow your pace until the lattice ends and the world ends with it. A chasm opens at your feet, sheer cliff plunging into blackness so far below that the wind rising out of it climbs in a steady cold column. A sickly green glow comes up with the wind, and the stench of decay rides it.`,
        },
        {
          kind: 'unlockLocation',
          location: theBreach.name,
        },
      ],
    
      waypoints: [{ x: 10317, y: -3591 }],
},
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: latticefangStalker,
      intro: [
        {
          kind: 'text',
          text: 'A bone chime above you cracks, a long shadow falls across your shoulders, and you throw yourself sideways as something heavy lands where you were standing. Eight bristled legs spread, a translucent crystalline abdomen pulses, and a cluster of red eyes fixes on you over a pair of hooked black fangs.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: chimeRibCarrionApe,
      intro: [
        {
          kind: 'text',
          text: 'The lattice rings overhead in a low, building chime. A long-armed shape swings down through the bone canopy and drops to the forest floor in front of you. Hollow jade-bone ribs glint through tatters of fur, knuckles drag the ground tipped in shattered bone, and the deep-set eyes lock onto yours as it rises.',
        },
      ],
    },
  ],
};
