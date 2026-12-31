import mournfulWardIcon from '../../../assets/techniques/sorrow/MournfulWard.png';
import griefsBalmIcon from '../../../assets/techniques/sorrow/GriefsBalm.png';
import unceasingLamentIcon from '../../../assets/techniques/sorrow/UnceasingLament.png';
// Placeholder art: reuses UnceasingLament.png until dedicated Final Mourning art exists.
import finalMourningIcon from '../../../assets/techniques/sorrow/FinalMourning.png';
import icon from '../../../assets/item/life_essence/SorrowEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';
import { tr } from '../../../util/translation';

export const mournfulFlag = 'Mournful Ward';

// Guardian buff. Each instance is its own ward with its own HP pool.
const mournfulWardBuff: Buff = {
  name: 'Mournful Ward',
  displayName: tr('Mournful Ward', {}, 'sorrow'),
  icon: mournfulWardIcon,
  canStack: false,
  allowMultipleInstances: true,
  maxInstances: 5,
  stacks: 1,
  stats: undefined,
  buffType: mournfulFlag,
  guardianIntercept: {
    percent: { value: 10, stat: undefined },
    maxHp: { value: 1, stat: 'power' },
  },
  combatImage: {
    image: mournfulWardIcon,
    position: 'guardian',
  },
};

// === TIER 1 TECHNIQUES ===

const mournfulWard: Technique = {
  name: 'Mournful Ward',
  displayName: tr('Mournful Ward', {}, 'sorrow'),
  icon: mournfulWardIcon,
  type: 'none',
  noneType: 'Sorrow',
  realm: 'lifeFlourishing',
  tooltip:
    'Grant self and allies a <name>Mournful Ward</name>. Each use of this technique creates an additional ward, up to <num>5</num> active wards per ally at once.',
  effects: [
    {
      kind: 'buffSelf',
      buff: mournfulWardBuff,
      amount: { value: 1, stat: undefined },
      targeting: 'all',
    },
  ],
};

// === TIER 2 TECHNIQUES ===

const griefsBalm: Technique = {
  name: "Grief's Balm",
  icon: griefsBalmIcon,
  type: 'none',
  noneType: 'Sorrow',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'repair',
      amount: { value: 0.3, stat: 'power' },
      group: mournfulFlag,
      rule: 'all',
      targeting: 'all',
    },
  ],
};

// === TIER 3 ===

const unceasingLament: Buff = {
  name: 'Unceasing Lament',
  icon: unceasingLamentIcon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: mournfulWardBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
  stacks: 1,
};

// === TIER 4 ===

// Apex passive - a ward's destruction is not an end but a parting gift
const finalMourning: Buff = {
  name: 'Final Mourning',
  icon: finalMourningIcon,
  canStack: false,
  stats: undefined,
  stacks: 1,
  tooltip:
    'When one of your <name>Mournful Ward</name> is destroyed, grant yourself and your allies barrier equal to {barrier.amount}.',
  triggeredBuffEffects: [
    {
      trigger: `guardianBroken.${mournfulFlag}`,
      effects: [
        {
          kind: 'barrier',
          amount: { value: 1, stat: 'power' },
          targeting: 'all',
        },
      ],
    },
  ],
};

// Sorrow Essence Item Definition
export const sorrowEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Sorrow Essence',
  description: 'The mourning of what once was.',
  icon: icon,
  color: '#7aa6ff',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [],
      techniques: [mournfulWard],
    },
    {
      level: 2,
      buffs: [],
      techniques: [griefsBalm],
    },
    {
      level: 3,
      buffs: [unceasingLament],
      techniques: [],
    },
    {
      level: 4,
      buffs: [finalMourning],
      techniques: [],
    },
  ],
};
