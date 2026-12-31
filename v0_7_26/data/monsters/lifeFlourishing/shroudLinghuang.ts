import { lifeFragment } from '../../items/treasure/lifeFragment';
import { shadowVfx } from '../../vfx/techniques/shadow';
// Archetype: Puzzle Boss + Lockpicker.
// Concept: The greatest of the Linghuangs. Wraps itself in an Ethereal
// Veil (single round of 40% DR) while marking the player with Shroud
// Exposure for incoming-damage amplification. Where Vaultbreaker just
// builds-and-breaks and Gossamer rots the player's damage with Thread
// Bind, the Shroud alternates between vulnerability windows on itself
// and on the player.
// Counterplay: read the Veil tell, save burst for the round after it
// drops; stack barrier into Shroud Exposure spikes.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/shroudLinghuang.png';
import defensiveImage from '../../../assets/monster/shroudLinghuang-defensive.png';
import offensiveImage from '../../../assets/monster/shroudLinghuang-offensive.png';
import hitImage from '../../../assets/monster/shroudLinghuang-hit.png';

import buff1Icon from '../../../assets/monster/techniques/buff1.png';
import buff2Icon from '../../../assets/monster/techniques/buff2.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import buff4Icon from '../../../assets/monster/techniques/buff4.png';
import buff5Icon from '../../../assets/monster/techniques/buff5.png';
import attack1Icon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import attackBig2Icon from '../../../assets/monster/techniques/attackBig2.png';
import lightThreadIcon from '../../../assets/monster/techniques/lightThread.png';
import shadowThreadIcon from '../../../assets/monster/techniques/shadowThread.png';
import { vividHide } from '../../items/material/hide';
import { vividFur } from '../../items/material/fur';
import { shroudWeaveCore } from '../../items/material/shroudWeaveCore';
import { spiritCoreMap } from '../../items/material/spiritCore';

const lightThread: Buff = {
  name: 'Light Thread',
  icon: lightThreadIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 1.0, stat: 'power' },
    },
  },
  stacks: 1,
  combatImage: { image: lightThreadIcon, position: 'scatter' },
};

const shadowThread: Buff = {
  vfx: [shadowVfx],
  name: 'Shadow Thread',
  icon: shadowThreadIcon,
  canStack: true,
  stats: {
    protection: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 100, stat: undefined },
    },
  },
  stacks: 1,
  combatImage: { image: shadowThreadIcon, position: 'scatter' },
};

const resonantWeave: Buff = {
  name: 'Resonant Weave',
  icon: buff3Icon,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: { value: 0.7, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

// THING for Shroud: player vulnerability stacks.
const shroudExposure: Buff = {
  name: 'Shroud Exposure',
  icon: buff5Icon,
  canStack: true,
  stats: {
    vulnerability: { value: 12, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

// THING for Shroud: single-round 40% damage reduction window.
const etherealVeil: Buff = {
  name: 'Ethereal Veil',
  icon: buff4Icon,
  canStack: false,
  stats: {
    dr: { value: 40, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

const weaveLight: Technique = {
  name: 'Weave Light',
  icon: buff1Icon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: lightThread, amount: { value: 1, stat: undefined } }],
};

const weaveShadow: Technique = {
  name: 'Weave Shadow',
  icon: buff2Icon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: shadowThread, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: etherealVeil, amount: { value: 1, stat: undefined } },
  ],
};

const spunStrike: Technique = {
  name: 'Shroud Spun Strike',
  icon: attack1Icon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.5, stat: 'power' } }],
};

const shroudLunge: Technique = {
  name: 'Shroud Lunge',
  icon: attackBigIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

// Shroud signature: dual-resource consume that exposes the player.
const vaultBreak: Technique = {
  name: 'Shroud Vault Break',
  icon: buff3Icon,
  type: 'none',
  costs: [
    { buff: lightThread, amount: 4 },
    { buff: shadowThread, amount: 4 },
  ],
  effects: [
    { kind: 'buffSelf', buff: resonantWeave, amount: { value: 5, stat: undefined } },
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
    { kind: 'buffTarget', buff: shroudExposure, amount: { value: 2, stat: undefined } },
  ],
};

const resonantSlam: Technique = {
  name: 'Resonant Slam',
  icon: attack1Icon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.5, stat: 'power', scaling: resonantWeave.name } },
    { kind: 'consumeSelf', buff: resonantWeave, amount: { value: 2, stat: undefined } },
  ],
};

// Shroud signature: collapses the player's exposed weaves.
const shroudCollapse: Technique = {
  name: 'Shroud Collapse',
  icon: attackBig2Icon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 3, stat: 'power' } },
    { kind: 'buffTarget', buff: shroudExposure, amount: { value: 2, stat: undefined } },
  ],
};

const finalUnravel: Technique = {
  name: 'Final Unravel',
  icon: attackBig2Icon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.6, stat: 'power', scaling: resonantWeave.name } },
    {
      kind: 'consumeSelf',
      buff: resonantWeave,
      amount: { value: 1, stat: undefined, scaling: resonantWeave.name },
    },
  ],
};

export const shroudLinghuang: EnemyEntity = {
  name: 'Shroud Linghuang',
  image,
  imageScale: 1.8,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'verylong++++',
  stances: [
    {
      name: 'shroudLight',
      techniques: [
        spunStrike,
        weaveLight,
        spunStrike,
        weaveLight,
        spunStrike,
        weaveLight,
        spunStrike,
        weaveLight,
      ],
    },
    {
      name: 'shroudShadow',
      techniques: [
        spunStrike,
        weaveShadow,
        spunStrike,
        weaveShadow,
        spunStrike,
        weaveShadow,
        spunStrike,
        weaveShadow,
      ],
    },
    {
      name: 'shroudVault',
      techniques: [
        vaultBreak,
        spunStrike,
        shroudLunge,
        shroudCollapse,
        resonantSlam,
        shroudLunge,
        shroudCollapse,
        resonantSlam,
      ],
    },
    {
      name: 'shroudStorm',
      techniques: [
        shroudCollapse,
        shroudLunge,
        shroudCollapse,
        spunStrike,
        shroudCollapse,
        shroudLunge,
        shroudCollapse,
        finalUnravel,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'shroudLight' },
    { kind: 'single', stance: 'shroudShadow' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp*0.2',
      stance: 'shroudStorm',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(lightThread.name)} >= 4 && ${flag(shadowThread.name)} >= 4`,
      stance: 'shroudVault',
      repeatable: true,
    },
  ],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividHide, amount: 4, chance: 1 },
    { item: vividFur, amount: 4, chance: 1 },
    { item: shroudWeaveCore, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
