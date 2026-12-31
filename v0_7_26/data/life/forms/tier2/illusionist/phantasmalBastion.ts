import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/phantasmalBastion.png';
import hitImage from '../../../../../assets/life/phantasmalBastion-hit.png';
import aggressiveImage from '../../../../../assets/life/phantasmalBastion-aggressive.png';
import supportImage from '../../../../../assets/life/phantasmalBastion-support.png';

// Import base Illusionist buffs
import { dreamLayer, dreamLayerConsumedTrigger, illusionist } from '../../tier1/illusionist';

// Placeholder icons
import fortifiedIcon from '../../../../../assets/techniques/illusion/Fortified.png';
import wardingDreamsIcon from '../../../../../assets/techniques/illusion/WardingDreams.png';
import fortressDreamsIcon from '../../../../../assets/techniques/illusion/FortressDreams.png';
import deepenedDreamsIcon from '../../../../../assets/techniques/illusion/DeepenedDreams.png';
import dreamCrushIcon from '../../../../../assets/techniques/illusion/DreamCrush.png';
import { breathEssence } from '../../../essence/breathEssence';
import { scarEssence } from '../../../essence/scarEssence';

// ============================================================================
// PHANTASMAL BASTION - BARRIER FORTRESS SPECIALIST
// Dream Layers empower barrier generation. At round start, gain barrier based
// on Dream Layer count. High layers = massive defensive walls.
// Convert offense to defense, become an immovable fortress.
// ============================================================================

// Phantasmal Fortress - Core passive that grants barrier at round start
export const phantasmalFortress: Buff = {
  name: 'Phantasmal Fortress',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  childBuffs: [{ condition: '1', buff: dreamLayer }],
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: dreamLayer.name,
      },
    },
  ],
};

// Custom trigger for when Fortified is gained
export const fortifiedGainedTrigger = 'fortifiedGained';

// Fortified - Stacking buff that increases barrier effectiveness
export const fortified: Buff = {
  name: 'Fortified',
  icon: fortifiedIcon,
  canStack: true,
  stacks: 1,
  stats: {
    barrierMitigation: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 100,
        stat: undefined,
      },
    },
  },
};

// === TECHNIQUES ===

// 1. Fortify Dreams - Build Dream Layers and gain Fortifiedcastledeepcastle
export const fortifyDreams: Technique = {
  name: 'Fortify Dreams',
  icon: fortifiedIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: dreamLayer,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: fortified,
      amount: {
        value: 1,
        stat: undefined,
      },
      triggerKey: fortifiedGainedTrigger,
    },
  ],
};

// Warding Dreams Buff - Gain Dream Layers when using barrier techniques
const wardingDreamsBuff: Buff = {
  name: 'Warding Dreams',
  icon: wardingDreamsIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Any time you gain barrier, also gain <num>1</num> <name>Dream Layer</name>. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'use.barrier',
      effects: [
        {
          kind: 'buffSelf',
          buff: dreamLayer,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// 2. Warding Dreams - Barrier techniques feed Dream Layers
export const wardingDreams: Technique = {
  name: 'Warding Dreams',
  icon: wardingDreamsIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: wardingDreamsBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 3. Fortress Dreams - Convert Fortified into Dream Layers
export const fortressDreams: Technique = {
  name: 'Fortress Dreams',
  icon: fortressDreamsIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  tooltip: `Gain <name>Dream Layers</name> equal to a <num>third</num> of your <name>Fortified</name> stacks.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: dreamLayer,
      amount: {
        value: 1 / 3,
        stat: undefined,
        scaling: fortified.name,
      },
    },
  ],
};

// Deepened Dreams Buff - Double consume Dream Layers for full block
const deepenedDreamsBuff: Buff = {
  name: 'Deepened Dreams',
  icon: deepenedDreamsIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Your <name>Dream Layers</name> trigger twice per damage. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  damageInterceptorEffects: [
    {
      trigger: {
        kind: 'buff',
        buff: dreamLayer,
        count: 1,
        mode: 'more',
      },
      damageModifier: {
        kind: 'reduce',
        percent: 50,
      },
      effects: [
        {
          kind: 'consumeSelf',
          buff: dreamLayer,
          amount: {
            value: 1,
            stat: undefined,
          },
          triggerKey: dreamLayerConsumedTrigger,
        },
      ],
    },
  ],
  priority: -1,
};

// 4. Deepened Dreams - Enhanced layer consumption for full blocks
export const deepenedDreams: Technique = {
  name: 'Deepened Dreams',
  icon: deepenedDreamsIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: deepenedDreamsBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Dream Crush - Damage scaling with Dream Layers
export const dreamCrush: Technique = {
  name: 'Dream Crush',
  icon: dreamCrushIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  tooltip: `Deal {damage.amount} damage per <name>Dream Layer</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: dreamLayer.name,
      },
    },
  ],
};

// === LIFEFORM ===

export const phantasmalBastion: LifeForm = {
  role: 'Phantasmal Bastion',
  species: 'Mengbast',
  image,
  hitImage: { image: hitImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'qiCondensation',
  buffs: [phantasmalFortress],
  techniques: [fortifyDreams, wardingDreams, fortressDreams, deepenedDreams, dreamCrush],
  parentSpecies: illusionist.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 18,
    },
    {
      essence: scarEssence.name,
      amount: 9,
    },
  ],
};
