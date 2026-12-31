import altarEmblemIcon from '../../../assets/ui/location/buildings/altar.png';
import bronzeBellAltarSceneImage from '../../../assets/locations/isometric/bronzeBellAltar.jpg';
import { GameLocation } from '../../../types/location';
import { secretAltarMapStudied } from '../../flags/coreFormationVaultFlags';
import { altarDiscoveryLine } from './altarDiscoveryLine';

import image from '../../../assets/locations/bg/threeBellWatchAltar.png';
import icon from '../../../assets/locations/icon/threeBellWatchAltar.png';

export const bronzeBellAltar: GameLocation = {
  locationArt: bronzeBellAltarSceneImage,
  name: 'Three-Bell Watch Altar',
  battleArena: 'mountainTerrace',
  description:
    'Three bell towers stand on a wooded rise above the river gorge, their bronze mouths facing the valley below. A circular court joins the towers to a sealed door in the cliff, with narrow channels running from each threshold into the stone. Wind rises from the waterfalls and sets the bells answering one another above the court.',
  image,
  icon,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'BellGorge',
  size: 'small',
  position: { x: -1507, y: 33 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      condition: `${secretAltarMapStudied} && BronzeBellAltarOpened`,
      buff: {
        name: 'Meditative Silence',
        icon,
        canStack: true,
        stacks: 1,
        stats: undefined,
        tooltip:
          'At the start of each round, inflict {roundStart.buffTarget.amount} of {roundStart.buffTarget.buff} per stack.',
        onRoundStartEffects: [
          {
            kind: 'buffTarget',
            buff: {
              name: 'Silenced',
              icon,
              canStack: true,
              stats: undefined,
              tooltip:
                'Reduce damage, healing, barrier, and temporary health from techniques by <num>20%</num> per stack, up to <num>100%</num>. After each technique lose <num>5</num> stacks.',
              techniqueAmplifierEffects: [
                {
                  amplifier: {
                    value: -0.2,
                    stat: undefined,
                    scaling: 'stacks',
                    additiveEqn: '1',
                  },
                  appliesTo: ['damage', 'barrier', 'heal', 'tempHealth'],
                },
              ],
              afterTechniqueEffects: [{ kind: 'add', amount: { value: -5, stat: undefined } }],
              onRoundEffects: [{ kind: 'negate' }],
              stacks: 1,
            },
            amount: { value: 1, stat: undefined, scaling: 'stacks' },
          },
        ],
      },
      breakthroughReward: { combatStats: { openerBoost: { value: 5, stat: undefined } } },
    
      position: { x: 0.5560522256967374, y: 0.5512823727852162 },
},
    {
      kind: 'custom',
      name: 'Open the altar',
      icon: altarEmblemIcon,
      condition: `${secretAltarMapStudied} && BronzeBellAltarOpened == 0`,
      eventSteps: [
        {
          kind: 'text',
          text: 'You compare the glyph beside the entrance with the rubbing you made during your first visit, then feed qi through its central node. The stone door slides into the wall, exposing a circular platform at the meeting point of the floor channels. You step inside and sit on the platform.',
        },
        ...altarDiscoveryLine,
        { kind: 'flag', flag: 'BronzeBellAltarOpened', value: '1', global: true },
        { kind: 'unlockAltar' },
      ],
    
      position: { x: 0.7325026224974149, y: 0.23602555490872168 },
},
  ],
};
