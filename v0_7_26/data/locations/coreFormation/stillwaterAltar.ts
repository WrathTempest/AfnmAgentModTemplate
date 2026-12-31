import altarEmblemIcon from '../../../assets/ui/location/buildings/altar.png';
import stillwaterAltarSceneImage from '../../../assets/locations/isometric/stillwaterAltar.jpg';
import { GameLocation } from '../../../types/location';
import { secretAltarMapStudied } from '../../flags/coreFormationVaultFlags';
import { altarDiscoveryLine } from './altarDiscoveryLine';

import image from '../../../assets/locations/bg/confluenceSpringAltar.png';
import icon from '../../../assets/locations/icon/confluenceSpringAltar.png';

export const stillwaterAltar: GameLocation = {
  locationArt: stillwaterAltarSceneImage,
  name: 'Confluence Spring Altar',
  battleArena: 'springStone',
  description:
    'Three clear channels meet around a pale stone spring on a low island above the irrigation terraces. Reeds fill the flooded court, and copper channels glint beneath the water. Each pulse from the spring sends a cool flow toward the sealed door at the far end of the court.',
  image,
  icon,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'Spring',
  size: 'small',
  position: { x: -1609, y: 240 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      condition: `${secretAltarMapStudied} && StillwaterAltarOpened`,
      buff: {
        name: 'Meditative Reflection',
        icon,
        canStack: true,
        stacks: 1,
        stats: undefined,
        tooltip: `When your enemy restores health, restore <num>5%</num> of that amount per stack.
          <br/>When your enemy gains barrier, gain <num>5%</num> of that amount per stack.
          <br/>When your enemy gains temporary health, gain <num>5%</num> of that amount per stack.`,
        triggeredBuffEffects: [
          {
            trigger: 'healthHealed',
            listenToSelf: false,
            listenToOpponent: true,
            effects: [
              {
                kind: 'heal',
                amount: {
                  value: 0.05,
                  stat: undefined,
                  scaling: 'stacks',
                  eqn: 'rawHeal',
                },
              },
            ],
          },
          {
            trigger: 'barrierGained',
            listenToSelf: false,
            listenToOpponent: true,
            effects: [
              {
                kind: 'barrier',
                amount: {
                  value: 0.05,
                  stat: undefined,
                  scaling: 'stacks',
                  eqn: 'barrierAmount',
                },
              },
            ],
          },
          {
            trigger: 'temporaryHealthGained',
            listenToSelf: false,
            listenToOpponent: true,
            effects: [
              {
                kind: 'temporaryHealth',
                amount: {
                  value: 0.05,
                  stat: undefined,
                  scaling: 'stacks',
                  eqn: 'tempAmount',
                },
              },
            ],
          },
        ],
      },
      breakthroughReward: {
        combatStats: { finisherBoost: { value: 5, stat: undefined } },
      },
    
      position: { x: 0.4, y: 0.62 },
},
    {
      kind: 'custom',
      name: 'Open the altar',
      icon: altarEmblemIcon,
      condition: `${secretAltarMapStudied} && StillwaterAltarOpened == 0`,
      eventSteps: [
        {
          kind: 'text',
          text: 'You compare the glyph beside the entrance with the rubbing you made during your first visit, then feed qi through its central node. The stone door slides into the wall, exposing a circular platform at the meeting point of the floor channels. You step inside and sit on the platform.',
        },
        ...altarDiscoveryLine,
        { kind: 'flag', flag: 'StillwaterAltarOpened', value: '1', global: true },
        { kind: 'unlockAltar' },
      ],
    
      position: { x: 0.636, y: 0.36 },
},
  ],
};
