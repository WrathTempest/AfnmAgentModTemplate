import type { Buff, EnemyEntity, Technique } from '../../../types';
import coilIcon from '../../../assets/monster/techniques/buff1.png';
import image from '../../../assets/monster/blindMarrowLeech.png';
import offensiveImage from '../../../assets/monster/blindMarrowLeech-offensive.png';
import hitImage from '../../../assets/monster/blindMarrowLeech-hit.png';
import openIcon from '../../../assets/monster/techniques/buff3.png';
import stripIcon from '../../../assets/monster/techniques/attackBig2.png';
import biteIcon from '../../../assets/monster/techniques/attack5.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { thickHide } from '../../items/material/hide';
import { hardBone } from '../../items/material/bone';
import { spiritCoreMap } from '../../items/material/spiritCore';

const coiledBody: Buff = {
  name: 'Coiled Body',
  icon: coilIcon,
  canStack: false,
  stacks: 1,
  stats: {
    power: { value: 0.35, stat: 'power' },
    dr: { value: 25, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
};
const coil: Technique = {
  name: 'Brace against the Canal',
  icon: coilIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: coiledBody, amount: { value: 1, stat: undefined } }],
};
const openMouth: Buff = {
  name: 'Extended Mouth',
  icon: openIcon,
  canStack: false,
  stacks: 1,
  stats: { vulnerability: { value: 30, stat: undefined } },
  onRoundEffects: [{ kind: 'negate' }],
};
const open: Technique = {
  name: 'Open Around the Barrier',
  icon: openIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: openMouth, amount: { value: 1, stat: undefined } },
    { kind: 'damage', damageType: 'disruption', amount: { value: 2.5, stat: 'power' } },
  ],
};
const strip: Technique = {
  name: 'Scrape Away Qi',
  icon: stripIcon,
  type: 'none',
  effects: [{ kind: 'damage', damageType: 'disruption', amount: { value: 2.5, stat: 'power' } }],
};
const bite: Technique = {
  name: 'Ring of Teeth',
  icon: biteIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.2, stat: 'power' } }],
};
// Feeding exposes the mouth for this round only. Barrier above its nominal
// maximum is normal for barrier builds, so feeding can persist across rounds.
// Visuals: Blind Marrow Leech, long muscular eyeless annelid, wet ivory skin and pale transverse bands, circular toothed sucker, marrow leech, cave annelid, blind worm
export const blindMarrowLeech: EnemyEntity = {
  name: 'Blind Marrow Leech',
  image,
  offensiveImage: { image: offensiveImage, scale: 1.4882, imageOffset: { x: 0, y: 0 } },
  hitImage: { image: hitImage, scale: 0.8118, imageOffset: { x: 0, y: 31 } },
  imageScale: 1.7,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong++',
  statMultipliers: { power: 2.2 },
  stances: [
    { name: 'Clinging Bites', techniques: [bite, bite, bite, bite, bite, bite] },
    { name: 'Coiled Bites', techniques: [coil, bite, bite, bite, bite, bite] },
    { name: 'Barrier Feeding', techniques: [open, bite, strip, bite, strip, bite] },
  ],
  // maxbarrier is the 100% reference, not a cap. Check the actual stored barrier.
  stanceRotation: [{ kind: 'single', stance: 'Coiled Bites' }],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'Barrier Feeding',
      condition: 'target.barrier > target.maxbarrier',
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'Clinging Bites',
      condition: 'target.barrier <= 0',
      repeatable: true,
    },
  ],
  drops: [
    { item: coreFragment, amount: 1, chance: 0.7 },
    { item: thickHide, amount: 1, chance: 0.5 },
    { item: hardBone, amount: 1, chance: 0.5 },
    { item: spiritCoreMap.coreFormation, amount: 1, chance: 1 },
  ],
};
