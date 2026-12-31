import altarEmblemIcon from '../../../assets/ui/location/buildings/altar.png';
import layeredRampartAltarSceneImage from '../../../assets/locations/isometric/layeredRampartAltar.jpg';
import { GameLocation } from '../../../types/location';
import { secretAltarMapStudied } from '../../flags/coreFormationVaultFlags';
import { altarDiscoveryLine } from './altarDiscoveryLine';

import image from '../../../assets/locations/bg/cascadingRampartAltar.png';
import icon from '../../../assets/locations/icon/cascadingRampartAltar.png';

export const layeredRampartAltar: GameLocation = {
  locationArt: layeredRampartAltarSceneImage,
  name: 'Cascading Rampart Altar',
  battleArena: 'mountainTerrace',
  description:
    'The river drops through a sheet of luminous water into a stone court cut into the gorge wall. Three retaining walls divide the court into descending levels, each carrying a silver channel from the falls toward the sealed altar door. Spray hangs over the paving, which trembles under the weight of the water.',
  image,
  icon,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'Waterfall',
  size: 'small',
  position: { x: -1739, y: 414 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      condition: `${secretAltarMapStudied} && LayeredRampartAltarOpened`,
      buff: {
        name: 'Meditative Rampart',
        icon,
        canStack: true,
        stacks: 1,
        stats: undefined,
        tooltip:
          'Each time you take damage, gain {triggered.[0].buffSelf.amount} of {triggered.[0].buffSelf.buff} per stack.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Rising Rampart',
                  icon,
                  canStack: true,
                  stats: {
                    protection: { value: 3, stat: undefined, scaling: 'stacks' },
                  },
                  onRoundEffects: [{ kind: 'negate' }],
                  stacks: 1,
                },
                amount: { value: 1, stat: undefined, scaling: 'stacks' },
              },
            ],
          },
        ],
      },
      breakthroughReward: { combatStats: { dr: { value: 5, stat: undefined } } },
    
      position: { x: 0.6023797077254662, y: 0.5140247488543578 },
},
    {
      kind: 'custom',
      name: 'Open the altar',
      icon: altarEmblemIcon,
      condition: `${secretAltarMapStudied} && LayeredRampartAltarOpened == 0`,
      eventSteps: [
        {
          kind: 'text',
          text: 'You compare the glyph beside the entrance with the rubbing you made during your first visit, then feed qi through its central node. The stone door slides into the wall, exposing a circular platform at the meeting point of the floor channels. You step inside and sit on the platform.',
        },
        ...altarDiscoveryLine,
        { kind: 'flag', flag: 'LayeredRampartAltarOpened', value: '1', global: true },
        { kind: 'unlockAltar' },
      ],
    
      position: { x: 0.5, y: 0.6917149552938366 },
},
  ],
};
