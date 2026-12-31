import { formationVfx } from '../../vfx/techniques/formation';
import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { forgeDancingDagger } from '../../techniques/weapon/2/forgeDancingDagger';

import attackImg from '../../../assets/monster/techniques/attack1.png';
import { pressureEssenceCrystal } from '../../items/material/pressureEssenceCrystal';
import { zongshiIngot } from '../../items/material/zongshiIngot';

import image from '../../../assets/monster/bladeBall.png';
import defensiveImage from '../../../assets/monster/bladeBall-defensive.png';
import offensiveImage from '../../../assets/monster/bladeBall-offensive.png';
import hitImage from '../../../assets/monster/bladeBall-hit.png';

const bladeBuff: Buff = {
  vfx: [formationVfx],
  name: 'Dancing Blade',
  icon: forgeDancingDagger.icon,
  canStack: true,
  stats: undefined,
  tooltip: "Increases the power of the Blade Ball's attacks.",
  stacks: 1,
  combatImage: {
    image: forgeDancingDagger.icon,
    position: 'arc',
  },
};

const summonBlade: Technique = {
  name: 'Summon Blade',
  icon: forgeDancingDagger.icon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: bladeBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const bladeBallAttack: Technique = {
  name: 'Slashing Strike',
  icon: attackImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: bladeBuff.name,
      },
    },
  ],
};

export const bladeBall: EnemyEntity = {
  name: 'Blade Ball',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  hideFromCompendium: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        summonBlade,
        bladeBallAttack,
        bladeBallAttack,
        summonBlade,
        bladeBallAttack,
        bladeBallAttack,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: pressureEssenceCrystal,
      chance: 1,
      amount: 1,
    },
    {
      item: zongshiIngot,
      chance: 1,
      amount: 5,
    },
  ],
};
