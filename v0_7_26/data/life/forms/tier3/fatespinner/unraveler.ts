import { fateVfx } from '../../../../vfx/techniques/fate';
import { severingThreadState, bindingThreadState } from '../../../../vfx/states/combatStates';
import { unravellingVfx } from '../../../../vfx/signatures/unravelling';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/unraveler.png';
import portrait from '../../../../../assets/life/unravelerPortrait.png';
import maleImage from '../../../../../assets/life/unraveler-t4-male.png';
import malePortrait from '../../../../../assets/life/unraveler-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/unraveler-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/unraveler-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/unraveler-t4-male-support.png';
import femaleImage from '../../../../../assets/life/unraveler-t4-female.png';
import femalePortrait from '../../../../../assets/life/unraveler-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/unraveler-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/unraveler-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/unraveler-t4-female-support.png';
import hitImage from '../../../../../assets/life/unraveler-hit.png';
import offensiveImage from '../../../../../assets/life/unraveler-offensive.png';
import defensiveImage from '../../../../../assets/life/unraveler-defensive.png';
import utilityImage from '../../../../../assets/life/unraveler-utility.png';
import aggressiveImage from '../../../../../assets/life/unraveler-aggressive.png';
import supportImage from '../../../../../assets/life/unraveler-support.png';

// Import from tier 2 Fatespinner
import { fatespinner, fateThreadType } from '../../tier2/fatewoven/fatespinner';

// Import from tier 1 Fatewoven
import { prophecyTrigger } from '../../tier1/fatewoven';

// Placeholder icons
import tangledFateIcon from '../../../../../assets/techniques/omen/TangledFate.png';
import wovenResilienceIcon from '../../../../../assets/techniques/omen/WovenResilience.png';
import unravelAllIcon from '../../../../../assets/techniques/omen/UnravelAll.png';
import severingThreadIcon from '../../../../../assets/techniques/omen/SeveringThread.png';
import bindingThreadIcon from '../../../../../assets/techniques/omen/BindingThread.png';
import boundIcon from '../../../../../assets/techniques/omen/Bound.png'; // TODO: replace with custom Bound icon
import { scarEssence } from '../../../essence/scarEssence';
import { pulseEssence } from '../../../essence/pulseEssence';
import { devotionEssence } from '../../../essence/devotionEssence';

// ============================================================================
// UNRAVELER - THREAD DIVERSITY SPECIALIST
// Introduces new thread types with unique debuffs. Passive scales with number
// of UNIQUE thread types on enemy. Stacking thread variety amplifies all debuffs.
// ============================================================================

// === DEBUFFS APPLIED BY THREADS ===

// Bound - Max HP reduction debuff (from Binding Thread)
const bound: Buff = {
  name: 'Bound',
  icon: boundIcon,
  canStack: true,
  stacks: 1,
  maxStacks: 30,
  stats: {
    maxhp: {
      value: -0.01,
      stat: 'maxhp',
      scaling: 'stacks',
      max: {
        value: -0.3,
        stat: 'maxhp',
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

// === NEW THREAD TYPES ===

// Severing Thread - Deals disruption damage when prophecies trigger
export const severingThread: Buff = {
  vfxState: severingThreadState,
  vfx: [fateVfx],
  name: 'Severing Thread',
  icon: severingThreadIcon,
  canStack: true,
  buffType: fateThreadType,
  stacks: 3,
  allowMultipleInstances: true,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, take {damageSelf.amount} <name>Disruption</name> damage. Lasts <num>3</num> rounds.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.8, stat: 'power' },
          damageType: 'disruption',
        },
      ],
    },
  ],
};

// Binding Thread - Applies Bound debuff when prophecies trigger
export const bindingThread: Buff = {
  vfxState: bindingThreadState,
  vfx: [fateVfx],
  name: 'Binding Thread',
  icon: bindingThreadIcon,
  canStack: true,
  buffType: fateThreadType,
  stacks: 3,
  allowMultipleInstances: true,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, gain <name>Bound</name>. Lasts <num>3</num> rounds.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: bound,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// Thread Mastery - Damage boost from thread diversity
export const threadMastery: Buff = {
  name: 'Thread Mastery',
  icon: image,
  canStack: false,
  stacks: 1,
  statsTooltip: `<name>Damage Boost</name>: <num>+15%</num> per unique <name>Thread</name> type on the enemy.`,
  stats: {
    damageBoost: {
      value: 15,
      stat: undefined,
      eqn: `target.unique_${fateThreadType}`,
    },
  },
};

// === DEBUFF ===

// Tangled Fate - Vulnerability debuff scaling with thread diversity
const tangledFate: Buff = {
  name: 'Tangled Fate',
  icon: tangledFateIcon,
  canStack: true,
  stacks: 1,
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      eqn: `target.unique_${fateThreadType}`,
    },
  },
  statsTooltip:
    '<name>Vulnerability</name>: <num>+10%</num> per unique <name>Thread</name> type on you.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

// === TECHNIQUES ===

// 1. Tangled Threads - Apply vulnerability debuff
export const tangledThreads: Technique = {
  name: 'Tangled Threads',
  icon: tangledFateIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffTarget',
      buff: tangledFate,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// 2. Woven Resilience - Barrier scaling with thread diversity
export const wovenResilience: Technique = {
  name: 'Woven Resilience',
  icon: wovenResilienceIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier per unique <name>Thread</name> type on the target.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.8,
        stat: 'power',
        eqn: `target.unique_${fateThreadType}`,
      },
    },
  ],
};

// 3. Weave Severing Thread - Apply Severing Thread
export const weaveSevering: Technique = {
  name: 'Weave Severing Thread',
  icon: severingThreadIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffTarget',
      buff: severingThread,
      amount: { value: severingThread.stacks, stat: undefined },
    },
  ],
};

// 4. Weave Binding Thread - Apply Binding Thread
export const weaveBinding: Technique = {
  name: 'Weave Binding Thread',
  icon: bindingThreadIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffTarget',
      buff: bindingThread,
      amount: { value: bindingThread.stacks, stat: undefined },
    },
  ],
};

// 5. Unravel All - Finisher scaling with thread diversity
export const unravelAll: Technique = {
  vfx: [unravellingVfx],
  name: 'Unravel All',
  icon: unravelAllIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  stanceRestriction: 'finisher',
  tooltip: `Deal {damage.amount} damage per unique <name>Thread</name> type on the target.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
        eqn: `target.unique_${fateThreadType}`,
      },
    },
  ],
};

// === LIFEFORM ===

export const unraveler: LifeForm = {
  worldImages: {
    male: {
      image: maleImage,
      portrait: malePortrait,
      hitImage: { image: maleHitImage },
      offensiveImage: { image: maleOffensiveImage },
      supportImage: { image: maleSupportImage },
    },
    female: {
      image: femaleImage,
      portrait: femalePortrait,
      hitImage: { image: femaleHitImage },
      offensiveImage: { image: femaleOffensiveImage },
      supportImage: { image: femaleSupportImage },
    },
  },
  role: 'Unraveler',
  species: 'Silfray',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [threadMastery],
  techniques: [tangledThreads, wovenResilience, weaveSevering, weaveBinding, unravelAll],
  parentSpecies: fatespinner.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 25,
    },
    {
      essence: devotionEssence.name,
      amount: 20,
    },
    {
      essence: scarEssence.name,
      amount: 18,
    },
  ],
};
