import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/marrowglassScorpion.png';
import offensiveImage from '../../../assets/monster/marrowglassScorpion-offensive.png';
import hitImage from '../../../assets/monster/marrowglassScorpion-hit.png';
import clawIcon from '../../../assets/monster/techniques/attack5.png';
import braceIcon from '../../../assets/monster/techniques/block2.png';
import stingIcon from '../../../assets/monster/techniques/attackBig3.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { hardScale } from '../../items/material/scale';
import { hardClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';

const guardedBody: Buff = {
  name: 'Guarded Abdomen',
  icon: braceIcon,
  canStack: false,
  stacks: 1,
  stats: { dr: { value: 25, stat: undefined } },
  onRoundEffects: [{ kind: 'negate' }],
};
const claw: Technique = {
  name: 'Crushing Claw',
  icon: clawIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.1, stat: 'power' } }],
};
const brace: Technique = {
  name: 'Cover the Abdomen',
  icon: braceIcon,
  type: 'none',
  effects: [
    { kind: 'barrier', amount: { value: 0.8, stat: 'power' } },
    { kind: 'buffSelf', buff: guardedBody, amount: { value: 1, stat: undefined } },
  ],
};
const woundedHealthPercent = 50;
const deepSting: Technique = {
  name: 'Drive the Sting into the Wound',
  icon: stingIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 2, stat: 'power' },
      condition: {
        kind: 'condition',
        condition: 'target.hp < target.maxhp * count / 100',
        count: woundedHealthPercent,
        tooltip: `If the target is below <num>${woundedHealthPercent}%</num> health, `,
      },
    },
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
  ],
};

// Health phases trade all defence for increasingly frequent stings: one, two, then three.
// Recover before pushing it into the next phase. Each bonus checks health before the base hit.
// Visuals: Marrowglass Scorpion, squat translucent scorpion, ivory chitin with dark red organs, broad crushing pincers, short thick tail, marrow scorpion, translucent scorpion, cave scorpion
export const marrowglassScorpion: EnemyEntity = {
  name: 'Marrowglass Scorpion',
  image,
  offensiveImage: { image: offensiveImage, imageOffset: { x: 54, y: 35 }, scale: 1 },
  hitImage: { image: hitImage, imageOffset: { x: -26, y: 49 }, scale: 1 },
  // Ground the supporting legs, rather than the lower tip of the foreground claw.
  imageOffset: { x: 0, y: 73 },
  imageScale: 1.5,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong+',
  statMultipliers: { power: 2.2 },
  stances: [
    { name: 'Guarded Hunting', techniques: [brace, claw, claw, claw, claw, deepSting] },
    { name: 'Driving Forward', techniques: [claw, claw, deepSting, claw, claw, deepSting] },
    { name: 'Cornered Strikes', techniques: [claw, deepSting, claw, deepSting, claw, deepSting] },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Guarded Hunting' }],
  rotationOverrides: [
    { kind: 'single', stance: 'Cornered Strikes', condition: 'hp < maxhp * 0.3', repeatable: true },
    { kind: 'single', stance: 'Driving Forward', condition: 'hp < maxhp * 0.65', repeatable: true },
  ],
  drops: [
    { item: coreFragment, amount: 1, chance: 0.7 },
    { item: hardScale, amount: 1, chance: 0.5 },
    { item: hardClaw, amount: 1, chance: 0.5 },
    { item: spiritCoreMap.coreFormation, amount: 1, chance: 1 },
  ],
};
