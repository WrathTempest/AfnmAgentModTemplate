import { Blessing, Buff } from '../../../types';
import directiveIcon from '../../../assets/blessing/directive.png';
import vengeanceIcon from '../../../assets/blessing/vengeance.png';
import spatialIcon from '../../../assets/blessing/spatialRipples.png';

const directiveBuff: Buff = {
  name: 'Directive',
  icon: directiveIcon,
  canStack: true,
  stats: undefined,
  tooltip: `At the end of each round swaps phases.<br><name>Phase 1</name>:<br>When you take damage to your health, gain <name>Instant Vengeance</name> for the next technique.<br><name>Phase 2</name>:<br>When your fully block damage with your barrier, inflict <num>4</num> stacks of <name>Spatial Ripples</name>.`,
  onRoundEffects: [
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 2,
      },
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'buffSelf',
          condition: {
            kind: 'buff',
            buff: 'self',
            mode: 'equal',
            count: 1,
          },
          buff: {
            name: 'Instant Vengeance',
            icon: vengeanceIcon,
            canStack: true,
            stats: {
              damageBoost: {
                value: 50,
                stat: undefined,
              },
            },
            afterTechniqueEffects: [
              {
                kind: 'add',
                amount: {
                  value: -1,
                  stat: undefined,
                },
              },
            ],
            stacks: 1,
          },
          amount: {
            value: 2,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'damageBlocked',
      effects: [
        {
          kind: 'buffTarget',
          condition: {
            kind: 'buff',
            buff: 'self',
            mode: 'equal',
            count: 2,
          },
          buff: {
            name: 'Spatial Ripples',
            icon: spatialIcon,
            canStack: true,
            maxStacks: 5,
            stats: {
              barrierMitigation: {
                value: -10,
                stat: undefined,
                scaling: 'stacks',
              },
            },
            afterTechniqueEffects: [
              {
                kind: 'add',
                amount: {
                  value: -1,
                  stat: undefined,
                },
              },
            ],
            stacks: 1,
          },
          amount: {
            value: 4,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const directiveBlessing: Blessing = {
  buff: directiveBuff,
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
