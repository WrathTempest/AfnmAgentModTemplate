import { lifeFragment } from '../../items/treasure/lifeFragment';
import { shadowVfx } from '../../vfx/techniques/shadow';
// Archetype: Build-Consume + Accumulation Stack (player weakness).
// Concept: A larger Linghuang whose weave drips Thread Bind onto the
// player. Every Vault Break and finisher binds another thread around the
// player. Weakness that never decays. Where Vaultbreaker is pure
// build-and-break, and Shroud hides behind Ethereal Veil, the Gossamer
// rots the player's damage output over time.
// Counterplay: shorten the fight. Each Vault Break adds weakness, so
// killing before the third break is the cleanest line. Cleanse or DR
// helps but does not remove Thread Bind.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/gossamerLinghuang.png';
import defensiveImage from '../../../assets/monster/gossamerLinghuang-defensive.png';
import offensiveImage from '../../../assets/monster/gossamerLinghuang-offensive.png';
import hitImage from '../../../assets/monster/gossamerLinghuang-hit.png';

import buff1Icon from '../../../assets/monster/techniques/buff1.png';
import buff2Icon from '../../../assets/monster/techniques/buff2.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import buff4Icon from '../../../assets/monster/techniques/buff4.png';
import attack1Icon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import attackBig2Icon from '../../../assets/monster/techniques/attackBig2.png';
import lightThreadIcon from '../../../assets/monster/techniques/lightThread.png';
import shadowThreadIcon from '../../../assets/monster/techniques/shadowThread.png';
import { vividHide } from '../../items/material/hide';
import { vividFur } from '../../items/material/fur';
import { gossamerThreadCore } from '../../items/material/gossamerThreadCore';
import { spiritCoreMap } from '../../items/material/spiritCore';

const lightThread: Buff = {
  name: 'Light Thread',
  icon: lightThreadIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 2, stat: 'power' },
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
      value: 4,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 80, stat: undefined },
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
      amount: { value: 0.2, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

// THING for Gossamer: persistent player weakness, no decay.
const threadBind: Buff = {
  name: 'Thread Bind',
  icon: shadowThreadIcon,
  canStack: true,
  stats: {
    weakness: { value: 10, stat: undefined, scaling: 'stacks' },
  },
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
  name: 'Gossamer Spun Strike',
  icon: attack1Icon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.5, stat: 'power' } }],
};

const threadedLunge: Technique = {
  name: 'Threaded Lunge',
  icon: attackBigIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

// Gossamer signature: dual-resource consume that ALSO binds the player.
const vaultBreak: Technique = {
  name: 'Gossamer Vault Break',
  icon: buff3Icon,
  type: 'none',
  costs: [
    { buff: lightThread, amount: 4 },
    { buff: shadowThread, amount: 4 },
  ],
  effects: [
    { kind: 'buffSelf', buff: resonantWeave, amount: { value: 4, stat: undefined } },
    { kind: 'damage', amount: { value: 1.5, stat: 'power' } },
    { kind: 'buffTarget', buff: threadBind, amount: { value: 1, stat: undefined } },
  ],
};

// Gossamer signature: bind strike, applies more Thread Bind with damage.
const bindStrike: Technique = {
  name: 'Bind Strike',
  icon: buff4Icon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 2, stat: 'power' } },
    { kind: 'buffTarget', buff: threadBind, amount: { value: 1, stat: undefined } },
  ],
};

const resonantSlam: Technique = {
  name: 'Resonant Slam',
  icon: attack1Icon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.4, stat: 'power', scaling: resonantWeave.name } },
    { kind: 'consumeSelf', buff: resonantWeave, amount: { value: 2, stat: undefined } },
  ],
};

const finalUnravel: Technique = {
  name: 'Final Unravel',
  icon: attackBig2Icon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.0, stat: 'power', scaling: resonantWeave.name } },
    {
      kind: 'consumeSelf',
      buff: resonantWeave,
      amount: { value: 1, stat: undefined, scaling: resonantWeave.name },
    },
  ],
};

export const gossamerLinghuang: EnemyEntity = {
  name: 'Gossamer Linghuang',
  image,
  imageScale: 1.7,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'gossamerLight',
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
      name: 'gossamerShadow',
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
      name: 'gossamerVault',
      techniques: [
        vaultBreak,
        spunStrike,
        bindStrike,
        threadedLunge,
        resonantSlam,
        bindStrike,
        threadedLunge,
        resonantSlam,
      ],
    },
    {
      name: 'gossamerStorm',
      techniques: [
        bindStrike,
        threadedLunge,
        bindStrike,
        spunStrike,
        bindStrike,
        threadedLunge,
        bindStrike,
        finalUnravel,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'gossamerLight' },
    { kind: 'single', stance: 'gossamerShadow' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp*0.25',
      stance: 'gossamerStorm',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(lightThread.name)} >= 4 && ${flag(shadowThread.name)} >= 4`,
      stance: 'gossamerVault',
      repeatable: true,
    },
  ],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividHide, amount: 3, chance: 1 },
    { item: vividFur, amount: 3, chance: 1 },
    { item: gossamerThreadCore, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
