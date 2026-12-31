import { CondensationArtItem } from '../../../types/item';

import icon from '../../../assets/item/condensationArt/eternalImmolationArt.png';
import pattern from '../../../assets/item/condensationArt/eternalImmolationArtBg.png';

export const eternalImmolationArt: CondensationArtItem = {
  kind: 'condensation_art',
  artName: 'Eternal Immolation',
  patternBg: pattern,
  patternOpacity: 0.075,
  maxDroplets: 15,
  statChange: {},
  charismaMult: 1,
  lifespanMult: 0.7,
  combatBuffs: [
    {
      buff: {
        name: 'Eternal Immolation',
        icon: icon,
        canStack: false,
        stats: {
          excessDropletsCost: {
            value: 33,
            stat: undefined,
          },
        },
        tooltip:
          'Each time you consume a <name>Qi Droplet</name>, gain <num>1</num> stack of <name>Qi Immolation</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'consume.qiDroplets',
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Qi Immolation',
                  icon: icon,
                  canStack: true,
                  type: 'none',
                  stats: {},
                  stacks: 1,
                  onRoundEffects: [
                    {
                      kind: 'damage',
                      amount: {
                        value: 0.5,
                        stat: 'power',
                        scaling: 'stacks',
                      },
                    },
                  ],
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
  name: 'Eternal Immolation Art',
  description:
    "A forbidden condensation art that uses the cultivator's own life-force as fuel for condensing <name>Qi Droplets</name>, in place of most of the traditional qi cost. Though such an act can cause grievous damage to the user, the sheer power it imparts draws many to its depraved ways.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  hideRealmTier: true,
};
