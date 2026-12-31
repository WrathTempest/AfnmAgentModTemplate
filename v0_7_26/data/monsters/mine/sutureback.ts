import type { Buff, EnemyEntity, Technique } from '../../../types';
import retreatIcon from '../../../assets/monster/techniques/attack2.png';
import image from '../../../assets/monster/sutureback.png';
import offensiveImage from '../../../assets/monster/sutureback-offensive.png';
import hitImage from '../../../assets/monster/sutureback-hit.png';
import silkIcon from '../../../assets/monster/techniques/block3.png';
import hookIcon from '../../../assets/monster/techniques/attack4.png';
import stretchIcon from '../../../assets/monster/techniques/buff2.png';
import biteIcon from '../../../assets/monster/techniques/attackBig2.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';

const silkCover: Buff = {
  name: 'Anchored Silk',
  icon: silkIcon,
  canStack: false,
  stacks: 3,
  stats: { dr: { value: 45, stat: undefined } },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};
const stretchedBody: Buff = {
  name: 'Stretched Abdomen',
  icon: stretchIcon,
  canStack: false,
  stacks: 2,
  stats: { vulnerability: { value: 30, stat: undefined } },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};
const drawSilk: Technique = {
  name: 'Draw Silk Across the Body',
  icon: silkIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: silkCover, amount: { value: 3, stat: undefined } }],
};
const hookLeg: Technique = {
  name: 'Hooked Leg',
  icon: hookIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.1, stat: 'power' } }],
};
const leaveWeb: Technique = {
  name: 'Stretch Beyond the Web',
  icon: stretchIcon,
  type: 'none',
  effects: [
    { kind: 'consumeSelf', buff: silkCover, amount: { value: 3, stat: undefined } },
    { kind: 'buffSelf', buff: stretchedBody, amount: { value: 2, stat: undefined } },
  ],
};
const springBite: Technique = {
  name: 'Springing Bite',
  icon: biteIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3.5, stat: 'power' } }],
};

const retreat: Technique = {
  name: 'Pull Back the Hooked Legs',
  icon: retreatIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.6, stat: 'power' } }],
};

// Web: 3 -> 2 -> 1, then the lunge removes it. Exposure: 2 -> 1 -> 0.
// A fixed four-round cycle gives the player two protected and two exposed rounds.
// Visuals: Sutureback, broad flat cave arachnid, pale mineral-grained chitin, eight hooked legs, sparse silk sling, fossil spider, cave arachnid, silk-backed hunter
export const sutureback: EnemyEntity = {
  name: 'Sutureback',
  image,
  offensiveImage: { image: offensiveImage, scale: 1, imageOffset: { x: 0, y: 0 } },
  hitImage: { image: hitImage, imageOffset: { x: 0, y: 78 }, scale: 1 },
  imageScale: 1.6,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  statMultipliers: { power: 3.2 },
  stances: [
    { name: 'Anchor the Web', techniques: [drawSilk, hookLeg, hookLeg, hookLeg, hookLeg, hookLeg] },
    { name: 'Inside the Web', techniques: [hookLeg, hookLeg, hookLeg, hookLeg, hookLeg, hookLeg] },
    {
      name: 'Outside the Web',
      techniques: [leaveWeb, hookLeg, hookLeg, hookLeg, hookLeg, springBite],
    },
    {
      name: 'Exposed Recovery',
      techniques: [retreat, retreat, retreat, retreat, retreat, retreat],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Anchor the Web' },
    { kind: 'single', stance: 'Inside the Web' },
    { kind: 'single', stance: 'Outside the Web' },
    { kind: 'single', stance: 'Exposed Recovery' },
  ],
  rotationOverrides: [],
  drops: [
    { item: coreFragment, amount: 1, chance: 0.7 },
    { item: hardBone, amount: 1, chance: 0.5 },
    { item: hardClaw, amount: 1, chance: 0.5 },
    { item: spiritCoreMap.coreFormation, amount: 1, chance: 1 },
  ],
  imageOffset: { x: -2, y: 82 },
};
