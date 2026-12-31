import { invocationVfx } from '../../../vfx/signatures/invocation';
import { enlightenmentVfx } from '../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../types/life';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import image from '../../../../assets/life/enlightened.png';
import hitImage from '../../../../assets/life/enlightened-hit.png';
import aggressiveImage from '../../../../assets/life/enlightened-aggressive.png';
import supportImage from '../../../../assets/life/enlightened-support.png';

// Placeholder icons - using existing blossom icons
import strikeInscriptionIcon from '../../../../assets/techniques/scholar/StrikeInscription.png';
import wardInscriptionIcon from '../../../../assets/techniques/scholar/WardInscription.png';
import hexInscriptionIcon from '../../../../assets/techniques/scholar/HexInscription.png';
import empoweredBrushIcon from '../../../../assets/techniques/scholar/EmpoweredCalligraphy.png';
import invokeInscriptionsIcon from '../../../../assets/techniques/scholar/InvokeInscriptions.png';
import jadebaneWeaknessIcon from '../../../../assets/techniques/scholar/JadebaneWeakness.png';
import { growthEssence } from '../../essence/growthEssence';

// INSCRIPTION BUFFS - Core mechanic resources

// Jadebane buffType - shared by all Jadebane debuffs
export const jadebaneFlag = 'Jadebane';

// Enemy debuff applied by Hex inscriptions
export const jadebaneWeakness: Buff = {
  name: 'Jadebane Weakness',
  icon: jadebaneWeaknessIcon,
  canStack: true,
  stacks: 1,
  buffType: 'Jadebane',
  stats: {
    weakness: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 100,
        stat: undefined,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
};

// Strike Inscription - Stores offensive power
export const strikeInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Strike Inscription',
  icon: strikeInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  stacks: 1,
  stats: undefined,
  tooltip: 'When invoked, removed to deal {damage.amount} damage per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 2.5,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    image: strikeInscriptionIcon,
  },
};

// Ward Inscription - Stores defensive power
export const wardInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Ward Inscription',
  icon: wardInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  stacks: 1,
  stats: undefined,
  tooltip:
    'When invoked, removed to grant {barrier.amount} barrier per stack and {heal.amount} healing per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 1.5,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'heal',
          amount: {
            value: 0.5,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    image: wardInscriptionIcon,
  },
};

// Hex Inscription - Stores debuff power
export const hexInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Hex Inscription',
  icon: hexInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  stacks: 1,
  stats: undefined,
  tooltip:
    'When invoked, removed to inflict <num>1</num> stacks of <name>Jadebane Weakness</name> per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffTarget',
          buff: jadebaneWeakness,
          amount: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    image: hexInscriptionIcon,
  },
};

// Empowered Brush - Enhancement buff for next inscription
export const empoweredBrush: Buff = {
  name: 'Empowered Brush',
  icon: empoweredBrushIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Each time you gain an <name>Inscription</name>, consume a stack of <name>Empowered Brush</name> to gain an extra one.',
  buffAmplifierEffects: [
    {
      target: 'Inscription', // Matches any buff with buffType: 'Inscription'
      modifier: { kind: 'add', value: 1 },
      effects: [
        {
          kind: 'consumeSelf',
          amount: { value: 1, stat: undefined },
          buff: 'Empowered Brush',
        },
      ],
    },
  ],
};

// TECHNIQUES

// 1. Inscribe Strike - Offensive inscription builder
export const inscribeStrike: Technique = {
  name: 'Inscribe Strike',
  icon: strikeInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'meridianOpening',
  tooltip: `Deal {damage.amount} damage and create <num>1</num> <name>Strike Inscription</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: strikeInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 2. Inscribe Ward - Defensive inscription builder
export const inscribeWard: Technique = {
  name: 'Inscribe Ward',
  icon: wardInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'meridianOpening',
  tooltip: `Gain {barrier.amount} barrier and create <num>1</num> <name>Ward Inscription</name>.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: wardInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 3. Inscribe Hex - Debuff inscription builder
export const inscribeHex: Technique = {
  name: 'Inscribe Hex',
  icon: hexInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'meridianOpening',
  tooltip: `Deal {damage.amount} damage and create <num>1</num> <name>Hex Inscription</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: hexInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 4. Empowered Calligraphy - Enhancement setup
export const empoweredCalligraphy: Technique = {
  name: 'Empowered Calligraphy',
  icon: empoweredBrushIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: empoweredBrush,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Invoke Inscriptions - Payoff trigger
export const invokeInscriptions: Technique = {
  triggeredVfx: [invocationVfx],
  vfx: [invocationVfx],
  name: 'Invoke Inscriptions',
  icon: invokeInscriptionsIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'meridianOpening',
  tooltip: `Invoke all <name>Inscriptions</name> you have, and deal {damage.amount} damage per unique type invoked.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
        eqn: `unique_Inscription`,
      },
    },
    // Trigger all inscriptions
    {
      kind: 'trigger',
      triggerKey: 'invokeInscriptions',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const enlightened: LifeForm = {
  worldAffinity: { aspectId: 'enlightenment', school: 'enlightenment' },
  role: 'Enlightened',
  species: 'Inkubi',
  image,
  hitImage: { image: hitImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'meridianOpening',
  buffs: [],
  techniques: [inscribeStrike, inscribeWard, inscribeHex, empoweredCalligraphy, invokeInscriptions],
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 9,
    },
  ],
};
