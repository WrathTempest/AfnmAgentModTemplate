import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/undyingNightmare.png';
import portrait from '../../../../../assets/life/undyingNightmarePortrait.png';
import maleImage from '../../../../../assets/life/undyingNightmare-t4-male.png';
import malePortrait from '../../../../../assets/life/undyingNightmare-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/undyingNightmare-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/undyingNightmare-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/undyingNightmare-t4-male-support.png';
import femaleImage from '../../../../../assets/life/undyingNightmare-t4-female.png';
import femalePortrait from '../../../../../assets/life/undyingNightmare-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/undyingNightmare-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/undyingNightmare-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/undyingNightmare-t4-female-support.png';
import hitImage from '../../../../../assets/life/undyingNightmare-hit.png';
import offensiveImage from '../../../../../assets/life/undyingNightmare-offensive.png';
import defensiveImage from '../../../../../assets/life/undyingNightmare-defensive.png';
import utilityImage from '../../../../../assets/life/undyingNightmare-utility.png';
import aggressiveImage from '../../../../../assets/life/undyingNightmare-aggressive.png';
import supportImage from '../../../../../assets/life/undyingNightmare-support.png';

// Import base buffs from earlier tiers
import { dreamLayer } from '../../tier1/illusionist';
import {
  nightmareLayer,
  nightmareLayerGainedTrigger,
  nightmareLayerTriggeredTrigger,
  nightmareWeaver,
} from '../../tier2/illusionist/nightmareWeaver';

// Placeholder icons
import embraceIcon from '../../../../../assets/techniques/illusion/EmbraceSuffering.png';
import echoIcon from '../../../../../assets/techniques/illusion/SufferingsEcho.png';
import inevitableIcon from '../../../../../assets/techniques/illusion/PainintoProtection.png';
import enduranceIcon from '../../../../../assets/techniques/illusion/NightmareEndurance.png';
import livingIcon from '../../../../../assets/techniques/illusion/LivingNightmare.png';
import { breathEssence } from '../../../essence/breathEssence';
import { sorrowEssence } from '../../../essence/sorrowEssence';
import { scarEssence } from '../../../essence/scarEssence';

// ============================================================================
// UNDYING NIGHTMARE - SUSTAINING RETALIATION SPECIALIST
// The Undying Nightmare cannot be killed through attrition. Every counter-attack
// heals, every layer provides sustain. The more you attack, the longer they endure.
// Gameplay loop: Take hits → layers trigger → heal from triggers → survive → repeat
// ============================================================================

// === BUFFS ===

// Nightmare Absorption - Passive that heals when nightmare layers trigger
export const nightmareAbsorption: Buff = {
  name: 'Nightmare Absorption',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When your <name>Nightmare Layers</name> trigger, heal <num>5%</num> of your maximum health.',
  triggeredBuffEffects: [
    {
      trigger: nightmareLayerTriggeredTrigger,
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 0.05,
            stat: 'maxhp',
          },
        },
      ],
    },
  ],
};

// Nightmare Endurance Buff - Increases healing from layer triggers
const nightmareEnduranceBuff: Buff = {
  name: 'Nightmare Endurance',
  icon: enduranceIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When your <name>Nightmare Layers</name> trigger, heal an additional <num>3%</num> of your maximum health. At the end of each round lose a stack.',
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
      trigger: nightmareLayerTriggeredTrigger,
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 0.03,
            stat: 'maxhp',
          },
        },
      ],
    },
  ],
};

// Suffering's Echo Buff - Reflects HP damage back to attacker
const sufferingsEchoBuff: Buff = {
  name: "Suffering's Echo",
  icon: echoIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you take damage to your health, deal that damage back to the attacker. At the end of each round lose a stack.',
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
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'damage',
          condition: { kind: 'condition', condition: 'hp > 0' },
          amount: {
            value: 1,
            stat: undefined,
            eqn: 'damage',
          },
        },
      ],
    },
  ],
};

// Living Nightmare Buff - Deals damage at round start per layer
const livingNightmareBuff: Buff = {
  name: 'Living Nightmare',
  icon: livingIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: nightmareLayer.name,
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
};

// === TECHNIQUES ===

// 1. Embrace Suffering - Hurt yourself to gain nightmare layers
export const embraceSuffering: Technique = {
  name: 'Embrace Suffering',
  icon: embraceIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: nightmareLayer,
      amount: {
        value: 6,
        stat: undefined,
      },
      triggerKey: nightmareLayerGainedTrigger,
    },
  ],
};

// 2. Suffering's Echo - Reflect HP damage back to attacker
export const sufferingsEcho: Technique = {
  name: "Suffering's Echo",
  icon: echoIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: sufferingsEchoBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 3. Pain into Protection - Self-damage for dream layers
export const painIntoProtection: Technique = {
  name: 'Pain into Protection',
  icon: inevitableIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: dreamLayer,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
};

// 4. Nightmare Endurance - Buff that increases healing from layer triggers
export const nightmareEndurance: Technique = {
  name: 'Nightmare Endurance',
  icon: enduranceIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: nightmareEnduranceBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Living Nightmare - Buff that deals damage per layer at round start
export const livingNightmare: Technique = {
  name: 'Living Nightmare',
  icon: livingIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: livingNightmareBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const undyingNightmare: LifeForm = {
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
  role: 'Undying Nightmare',
  species: 'Miryan',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [nightmareAbsorption],
  techniques: [
    embraceSuffering,
    sufferingsEcho,
    painIntoProtection,
    nightmareEndurance,
    livingNightmare,
  ],
  parentSpecies: nightmareWeaver.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 25,
    },
    {
      essence: sorrowEssence.name,
      amount: 20,
    },
    {
      essence: scarEssence.name,
      amount: 18,
    },
  ],
};
