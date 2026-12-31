import type { EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/azuritePuppet.png';
import offensive from '../../../assets/monster/azuritePuppet-offensive.png';
import hit from '../../../assets/monster/azuritePuppet-hit.png';
import guardIcon from '../../../assets/monster/techniques/block2.png';
import defensive from '../../../assets/monster/azuritePuppet-defensive.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { coreFragment } from '../../items/treasure/coreFragment';
import { zongshiIngot } from '../../items/material/zongshiIngot';
import { thickHide } from '../../items/material/hide';
import cutIcon from '../../../assets/monster/techniques/attack1.png';
import thrustIcon from '../../../assets/monster/techniques/attackBig3.png';
import wardStrikeIcon from '../../../assets/monster/techniques/attackBig2.png';

const practiceWard: Technique = {
  name: 'Raise Practice Ward',
  type: 'weapon',
  icon: guardIcon,
  effects: [{ kind: 'barrier', amount: { value: 0.25, stat: 'maxbarrier' } }],
};

const practiceCut: Technique = {
  name: 'Practice Cut',
  type: 'weapon',
  icon: cutIcon,
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const finishingThrust: Technique = {
  name: 'Finishing Thrust',
  type: 'weapon',
  icon: thrustIcon,
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

const wardStrike: Technique = {
  name: 'Ward-Driven Strike',
  type: 'weapon',
  icon: wardStrikeIcon,
  effects: [{ kind: 'damage', amount: { value: 0.2, stat: 'barrier' } }],
};

// Visuals: The Last Sparring Partner, one-armed metal puppet, brass shoulder rail, bronze heart, wooden sword, training automaton
export const lastSparringPuppet: EnemyEntity = {
  name: 'The Last Sparring Partner',
  image,
  imageScale: 1,
  defensiveImage: { image: defensive },
  offensiveImage: { image: offensive },
  hitImage: { image: hit },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  statMultipliers: { power: 2.3 },
  stances: [
    {
      name: 'Closed Guard',
      techniques: [
        practiceWard,
        practiceCut,
        practiceWard,
        practiceCut,
        practiceWard,
        finishingThrust,
      ],
    },
    {
      name: 'Press the Attack',
      techniques: [
        practiceCut,
        practiceCut,
        finishingThrust,
        practiceWard,
        practiceCut,
        finishingThrust,
      ],
    },
    {
      name: 'Heartwood Riposte',
      techniques: [
        practiceCut,
        finishingThrust,
        wardStrike,
        practiceCut,
        finishingThrust,
        wardStrike,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Closed Guard' },
    { kind: 'single', stance: 'Press the Attack' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'Heartwood Riposte',
      condition: 'barrier >= maxbarrier * 0.5',
      repeatable: true,
    },
  ],
  drops: [
    { item: coreFragment, chance: 0.7, amount: 1 },
    { item: zongshiIngot, chance: 0.5, amount: 1 },
    { item: thickHide, chance: 0.5, amount: 1 },
    { item: spiritCoreMap.coreFormation, chance: 1, amount: 1 },
  ],
};
