import { CondensationArtItem } from '../../../types/item';

import icon from '../../../assets/item/condensationArt/cycleOfNineArt.png';
import pattern from '../../../assets/item/condensationArt/cycleOfNineArtBg.png';

export const cycleOfNineArt: CondensationArtItem = {
  kind: 'condensation_art',
  artName: 'Cycle Of Nine',
  maxDroplets: 30,
  statChange: {},
  charismaMult: 0.8,
  restoredDroplets: 2,
  lifespanMult: 1,
  patternBg: pattern,
  patternOpacity: 0.2,
  combatBuffs: [
    {
      buff: {
        name: 'Cycle Of Nine',
        icon: icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time you consume a <name>Qi Droplet</name>, gain <num>1</num> stack of <name>Cycle Of Nine: Resonance</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'consume.qiDroplets',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Cycle Of Nine: Resonance',
                  icon: icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.1,
                      stat: 'power',
                      scaling: 'stacks',
                    },
                  },
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Cycle Of Nine Art',
  description:
    'A condensation art developed in the Nine Mountain Sect, that allows for the cycling of Qi in a fashion that promotes <name>Qi Droplet</name> formation and storage. Cultivators who break through using this art find their dantian greatly expanded, allowing them to utilize the droplets in devastating displays of destruction.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  hideRealmTier: true,
};
