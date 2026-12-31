import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/woundFissureHorror.png';
import clawIcon from '../../../assets/monster/techniques/attack4.png';
import floodIcon from '../../../assets/monster/techniques/buff9.png';
import crushIcon from '../../../assets/monster/techniques/attackBig4.png';
import { shadowSickness } from '../../mine/shadowSickness';
import { lifeFragment } from '../../items/treasure/lifeFragment';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { shadowMote } from '../../items/material/shadowMote';
import rivenImage from '../../../assets/monster/woundRivenHorror.png';
import ruptureIcon from '../../../assets/monster/techniques/attackBig3.png';
import { flag } from '../../../util/flag';
import woundFissureHorrorOffensiveImageAsset from '../../../assets/monster/woundFissureHorror-offensive.png';
import woundFissureHorrorHitImageAsset from '../../../assets/monster/woundFissureHorror-hit.png';
import woundRivenHorrorHitImageAsset from '../../../assets/monster/woundRivenHorror-hit.png';
import woundRivenHorrorOffensiveImageAsset from '../../../assets/monster/woundRivenHorror-offensive.png';

// The shell lasts through buildup and the following attack round. Crushing
// Descent explicitly spends it, leaving the entire recovery round unprotected.
const mantle: Buff = {
  name: 'Compacted Shadow',
  icon: floodIcon,
  stacks: 1,
  canStack: false,
  stats: { dr: { value: 45, stat: undefined } },
};
const exposed: Buff = {
  name: 'Torn Shadow',
  icon: ruptureIcon,
  stacks: 1,
  canStack: false,
  stats: { vulnerability: { value: 60, stat: undefined } },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};
const spent: Buff = {
  name: 'Scattered Limbs',
  icon: crushIcon,
  stacks: 1,
  canStack: false,
  stats: { weakness: { value: 50, stat: undefined } },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
};
const claw: Technique = {
  name: 'Hooked Forelimb',
  icon: clawIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.2, stat: 'power' } }],
};
const gather: Technique = {
  name: 'Compress the Shadow',
  icon: floodIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: mantle, amount: { value: 1, stat: undefined } },
    { kind: 'buffTarget', buff: shadowSickness, amount: { value: 2, stat: undefined } },
  ],
};
const seep: Technique = {
  name: 'Seeping Corruption',
  icon: floodIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.6, stat: 'power' } },
    { kind: 'buffTarget', buff: shadowSickness, amount: { value: 1, stat: undefined } },
  ],
};
const crush: Technique = {
  name: 'Crushing Descent',
  icon: crushIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 7, stat: 'power' } },
    {
      kind: 'consumeSelf',
      buff: mantle,
      amount: { value: 1, stat: undefined, scaling: mantle.name },
    },
    { kind: 'buffSelf', buff: exposed, amount: { value: 2, stat: undefined } },
    { kind: 'buffSelf', buff: spent, amount: { value: 2, stat: undefined } },
  ],
};
// In the second form the opening comes BEFORE the payoff. No protection is
// refreshed. Existing first-form protection is stripped if it survived transition.
const open: Technique = {
  name: 'Split the Body',
  icon: ruptureIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeSelf',
      buff: mantle,
      amount: { value: 1, stat: undefined, scaling: mantle.name },
    },
    { kind: 'buffSelf', buff: exposed, amount: { value: 2, stat: undefined } },
    { kind: 'buffTarget', buff: shadowSickness, amount: { value: 1, stat: undefined } },
  ],
};
const rupture: Technique = {
  name: 'Bursting Corruption',
  icon: ruptureIcon,
  type: 'none',
  effects: [
    { kind: 'damage', damageType: 'corrupt', amount: { value: 3, stat: 'power' } },
    {
      kind: 'damage',
      damageType: 'corrupt',
      amount: { value: 0.7, stat: 'power', scaling: 'target.' + shadowSickness.name },
    },
    { kind: 'buffSelf', buff: spent, amount: { value: 2, stat: undefined } },
  ],
};

// Visuals: dense six-limbed black smoke horror, layered shell, eyeless fanged head, hooked claws.
export const woundFissureHorror: EnemyEntity = {
  name: 'Fissure Horror',
  image,
  hitImage: { image: woundFissureHorrorHitImageAsset, scale: 1.1682, imageOffset: { x: 0, y: 0 } },
  offensiveImage: {
    image: woundFissureHorrorOffensiveImageAsset,
    scale: 1.0727,
    imageOffset: { x: 32, y: 0 },
  },
  imageScale: 2.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  statMultipliers: { hp: 2.5, power: 1 },
  spawnRoar: 'GrowlDrone',
  // Buildup adds three sickness stacks. The only heavy hit is slot eight
  // of round two. Round three adds no sickness and deals half normal damage.
  stances: [
    { name: 'Gathering Mantle', techniques: [gather, claw, claw, seep, claw, claw, claw, claw] },
    { name: 'Crushing Descent', techniques: [claw, claw, claw, claw, claw, claw, claw, crush] },
    { name: 'Scattered Body', techniques: [claw, claw, claw, claw, claw, claw, claw, claw] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Gathering Mantle' },
    { kind: 'single', stance: 'Crushing Descent' },
    { kind: 'single', stance: 'Scattered Body' },
  ],
  phases: [
    {
      name: 'Riven Horror',
      image: rivenImage,
      offensiveImage: {
        image: woundRivenHorrorOffensiveImageAsset,
        scale: 1,
        imageOffset: { x: 0, y: 48 },
      },
      hitImage: {
        image: woundRivenHorrorHitImageAsset,
        scale: 1.2045,
        imageOffset: { x: 0, y: 62 },
      },
      imageScale: 2.2,
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      difficulty: 'veryhard++++',
      battleLength: 'verylong',
      statMultipliers: { hp: 3, power: 1 },
      // Vulnerable throughout buildup and burst, then no vulnerability during
      // recovery. Sickness remains on the player after the corrupt payoff.
      stances: [
        { name: 'Opening Fissure', techniques: [open, claw, claw, seep, claw, claw, seep, claw] },
        {
          name: 'Bursting Corruption',
          techniques: [claw, claw, claw, claw, claw, claw, claw, rupture],
        },
        { name: 'Scattered Body', techniques: [claw, claw, claw, claw, claw, claw, claw, claw] },
      ],
      stanceRotation: [{ kind: 'single', stance: 'Opening Fissure' }],
      // Follow the body's actual state, including buffs carried across a
      // mid-round phase change. A burst must follow its exposed buildup.
      rotationOverrides: [
        {
          kind: 'single',
          condition: `${flag(spent.name)} > 0`,
          stance: 'Scattered Body',
          repeatable: true,
        },
        {
          kind: 'single',
          condition: `${flag(exposed.name)} > 0`,
          stance: 'Bursting Corruption',
          repeatable: true,
        },
      ],
      drops: [],
      imageOffset: { x: 0, y: 55 },
    },
  ],
  rotationOverrides: [],
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: shadowMote, amount: 5, chance: 1 },
  ],
};
