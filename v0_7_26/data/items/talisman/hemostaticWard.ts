import { TalismanItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { bloodCorruption } from '../../techniques/blood/blood';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/HemostaticWard.png';

const description =
  "Most talismans are dry: paper, bone, inscribed metal. This one is wet. A preserved soft mass sits at the centre under a hide cover, sealed against the air. At intervals, when the bearer's blood begins to turn in on itself, the cover stiffens for the space of a breath and the mass beneath warms through the wrap. The corruption goes elsewhere instead, into whatever it is the talisman holds.";

const makeWardBuff = (name: string, cooldown: number, bloodBoost: number): Buff => ({
  name,
  icon,
  canStack: false,
  stacks: 1,
  type: 'blood',
  stats: {
    bloodBoost: { value: bloodBoost, stat: undefined, upgradeKey: 'bloodBoost' },
  },
  tooltip: `<br/>If you would take damage from <name>${bloodCorruption.name}</name>, prevent it. This effect can happen once every <num>${cooldown}</num> rounds.<br/>`,
  stateTooltip: `Cooldown remaining: <num>{cooldown}</num>`,
  initialState: { cooldown: '0' },
  onRoundEffects: [
    {
      kind: 'setState',
      key: 'cooldown',
      mode: 'add',
      condition: { kind: 'condition', condition: 'cooldown > 0' },
      value: { value: -1, stat: undefined },
    },
  ],
  blockTriggerEffects: [
    {
      trigger: 'bloodCorruptionTick',
      condition: { kind: 'condition', condition: 'cooldown == 0' },
      effects: [
        {
          kind: 'setState',
          key: 'cooldown',
          mode: 'set',
          value: { value: cooldown, stat: undefined, cantUpgrade: true },
        },
      ],
    },
  ],
});

export const hemostaticWard: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeWardBuff('Hemostatic Ward', 7, 20),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Hemostatic Ward',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const hemostaticWardPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeWardBuff('Hemostatic Ward+', 6, 25),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Hemostatic Ward+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const hemostaticWardS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeWardBuff('Hemostatic Ward S', 5, 30),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Hemostatic Ward S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('bloodBoost', 'Blood Boost', {
        tooltip: 'Increase <name>Blood Boost</name> by <num>{change}%</num>',
      }),
  },
};

export const hemostaticWards = [hemostaticWard, hemostaticWardPlus, hemostaticWardS];
