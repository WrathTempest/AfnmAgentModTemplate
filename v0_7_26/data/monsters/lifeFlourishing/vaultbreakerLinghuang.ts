import { lifeFragment } from '../../items/treasure/lifeFragment';
import { shadowVfx } from '../../vfx/techniques/shadow';
// Archetype: Build-Consume (dual resource).
// Concept: The simplest Linghuang. Weaves Light Thread (power) and Shadow
// Thread (protection) in parallel, then crashes both into a Vault Break
// that produces Resonant Weave stacks. Where Gossamer layers Thread Bind
// on the player and Shroud hides behind Ethereal Veil, the Vaultbreaker
// just builds and breaks. Clean mechanic for teaching the family's
// dual-resource pattern.
// Counterplay: burst before both thread stacks reach 5, or eat the Vault
// Break and out-trade Resonant Weave chip before the next cycle.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/vaultbreakerLinghuang.png';
import defensiveImage from '../../../assets/monster/vaultbreakerLinghuang-defensive.png';
import offensiveImage from '../../../assets/monster/vaultbreakerLinghuang-offensive.png';
import hitImage from '../../../assets/monster/vaultbreakerLinghuang-hit.png';

import buff1Icon from '../../../assets/monster/techniques/buff1.png';
import buff2Icon from '../../../assets/monster/techniques/buff2.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import attack1Icon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import lightThreadIcon from '../../../assets/monster/techniques/lightThread.png';
import shadowThreadIcon from '../../../assets/monster/techniques/shadowThread.png';
import { wovenShardCore } from '../../items/material/wovenShardCore';

const lightThread: Buff = {
  name: 'Light Thread',
  icon: lightThreadIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 0.6, stat: 'power' },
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
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 60, stat: undefined },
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
      amount: { value: 0.4, stat: 'power', scaling: 'stacks' },
    },
  ],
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
  effects: [{ kind: 'buffSelf', buff: shadowThread, amount: { value: 1, stat: undefined } }],
};

const spunStrike: Technique = {
  name: 'Spun Strike',
  icon: attack1Icon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.5, stat: 'power' } }],
};

// Vaultbreaker signature: dual-resource consume payoff.
const vaultBreak: Technique = {
  name: 'Vault Break',
  icon: buff3Icon,
  type: 'none',
  costs: [
    { buff: lightThread, amount: 5 },
    { buff: shadowThread, amount: 5 },
  ],
  effects: [
    { kind: 'buffSelf', buff: resonantWeave, amount: { value: 3, stat: undefined } },
    { kind: 'damage', amount: { value: 1.0, stat: 'power' } },
  ],
};

const vaultLunge: Technique = {
  name: 'Vault Lunge',
  icon: attackBigIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' } }],
};

const resonantSlam: Technique = {
  name: 'Resonant Slam',
  icon: attack1Icon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.7, stat: 'power', scaling: resonantWeave.name } },
    { kind: 'consumeSelf', buff: resonantWeave, amount: { value: 2, stat: undefined } },
  ],
};

export const vaultbreakerLinghuang: EnemyEntity = {
  name: 'Vaultbreaker Linghuang',
  image,
  imageScale: 1.5,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'weaveLight',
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
      name: 'weaveShadow',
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
      name: 'vaultBreak',
      techniques: [
        vaultBreak,
        spunStrike,
        vaultLunge,
        spunStrike,
        resonantSlam,
        vaultLunge,
        spunStrike,
        resonantSlam,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'weaveLight' },
    { kind: 'single', stance: 'weaveShadow' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(lightThread.name)} >= 5 && ${flag(shadowThread.name)} >= 5`,
      stance: 'vaultBreak',
      repeatable: true,
    },
  ],
  drops: [
    { item: wovenShardCore, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
