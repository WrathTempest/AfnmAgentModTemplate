import { Buff } from '../../../types/buff';
import { CondensationArtItem } from '../../../types/item';
import icon from '../../../assets/item/condensationArt/ReturningTideArt.png';
import pattern from '../../../assets/item/condensationArt/returningTideArtBg.png';

export const returningTideReserve: Buff = {
  name: 'Returning Tide Reserve',
  icon,
  canStack: true,
  stacks: 1,
  stats: {
    barrierMitigation: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
};

export const returningTideBuff: Buff = {
  name: 'Returning Tide',
  icon,
  canStack: false,
  stacks: 1,
  stats: { excessDropletsBarrierCost: { value: 300, stat: undefined } },
  tooltip:
    'Each time you consume a <name>Qi Droplet</name>, gain {temporaryHealth.amount} temporary health and {buffSelf.amount} of {buffSelf.buff} for the rest of combat.',
  triggeredBuffEffects: [
    {
      trigger: 'consume.qiDroplets',
      effects: [
        { kind: 'temporaryHealth', amount: { value: 1, stat: 'power' } },
        { kind: 'buffSelf', buff: returningTideReserve, amount: { value: 1, stat: undefined } },
      ],
    },
  ],
};

const name = 'Returning Tide Art';
export const returningTideArt: CondensationArtItem = {
  kind: 'condensation_art',
  name: name,
  artName: 'Returning Tide',
  description:
    'Blue silk binds a set of thin jade plates stamped with the Nine Mountain Sect seal. Pioneered by the seventh realm cultivator Shen Bingning before her sudden vanishing from the world, it looks to re-circulate the qi a cultivator emits naturally back into a more condensed form. Challenging to use, and as such the sect only allows the most expert of practitioners to wield it.',
  icon,
  patternBg: pattern,
  patternOpacity: 0.2,
  realm: 'qiCondensation',
  rarity: 'resplendent',
  stacks: 1,
  valueTier: 0,
  hideRealmTier: true,
  maxDroplets: 15,
  statChange: {},
  charismaMult: 1,
  lifespanMult: 1,
  combatBuffs: [{ buff: returningTideBuff, buffStacks: { value: 1, stat: undefined } }],
};
