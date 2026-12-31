import { MountItem } from '../../../types/item';
import { Buff } from '../../../types/buff';

import icon from '../../../assets/item/mount/zhiwuLeaf.png';
import { getMountSpeed } from '../../../util/getMountSpeed';
import { realmScaling } from '../../../types/realm';
import { tr } from '../../../util/translation';
import { getFlatHealth } from '../../../util/battleLengthToTTK';

export const zhiwuLeaf: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('meridianOpening', 'Late', 1),
  name: 'Zhiwu Leaf',
  description:
    'A leaf granted to you by the animated herb Zhiwu, containing an echo of their desire for freedom.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const celestialZhiwuLeaf: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('coreFormation', 'Late', 1),
  qiAbsorption: realmScaling.coreFormation * 50,
  name: 'Celestial Zhiwu Leaf',
  description:
    'A leaf granted to you by the animated herb Zhiwu, infused and enhanced by the celestial energies of their time in the Mystical Region.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

const growthPerRing = 0.5;
const maxGrowthRings = 5;
const growthRings: Buff = {
  name: 'Canopy Growth Ring',
  icon,
  canStack: true,
  maxStacks: maxGrowthRings,
  stats: undefined,
  tooltip: tr(
    "Increase <name>Unfurling Canopy</name>'s initial guardian health by <num>{growthPercent}%</num> per stack. Maximum <num>{growthLimit}</num> stacks.",
    { growthPercent: growthPerRing * 100, growthLimit: maxGrowthRings },
  ),
  stacks: 1,
};

const unfurlingCanopy: Buff = {
  name: 'Unfurling Canopy',
  icon,
  canStack: false,
  stats: undefined,
  guardianIntercept: {
    percent: { value: 50, stat: undefined },
    maxHp: {
      value: getFlatHealth('pillarCreation', 'Late', 0.1),
      stat: undefined,
      customScaling: { multiplier: growthPerRing, scaling: growthRings.name },
    },
  },
  combatImage: { position: 'guardian', image: icon },
  stacks: 1,
};

const regrowingCanopy: Buff = {
  name: 'Regrowing Canopy',
  icon,
  canStack: false,
  stats: undefined,
  initialState: { regrowth: '-1' },
  tooltip:
    'Begin combat with {combatStart.buffSelf.buff}. When it is destroyed, gain {triggered.buffSelf.amount} of {triggered.buffSelf.buff}. The guardian remains inactive for the following round and returns at full health at the start of the round after that.',
  onCombatStartEffects: [
    { kind: 'buffSelf', buff: unfurlingCanopy, amount: { value: 1, stat: undefined } },
  ],
  triggeredBuffEffects: [
    {
      trigger: `guardianBroken.${unfurlingCanopy.name}`,
      effects: [
        { kind: 'buffSelf', buff: growthRings, amount: { value: 1, stat: undefined } },
        { kind: 'setState', key: 'regrowth', value: { value: 1, stat: undefined } },
      ],
    },
  ],
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: unfurlingCanopy,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'condition', condition: 'regrowth == 0' },
    },
    {
      kind: 'setState',
      key: 'regrowth',
      value: { value: -1, stat: undefined },
      mode: 'add',
      condition: { kind: 'condition', condition: 'regrowth >= 0' },
    },
  ],
  stacks: 1,
};

export const firmamentZhiwuLeaf: MountItem = {
  kind: 'mount',
  name: "Zhiwu's Firmament Sail",
  description:
    'A broad, dark green leaf with thick silver veins and a ridged stem that fits beneath your hand. Smaller leaves unfold along its edges as it rises, curving around the space above it. Beads of water gather on their cool undersides.',
  icon,
  realm: 'pillarCreation',
  rarity: 'incandescent',
  stacks: 1,
  speed: getMountSpeed('pillarCreation', 'Late', 1),
  qiAbsorption: realmScaling.pillarCreation * 50,
  buffs: [{ buff: regrowingCanopy, buffStacks: { value: 1, stat: undefined } }],
};
