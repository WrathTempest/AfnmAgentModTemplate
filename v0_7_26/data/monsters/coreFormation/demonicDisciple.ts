import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/npc/demonicCultivator2.png';
import offensiveImage from '../../../assets/npc/demonicCultivator2-offensive.png';
import hitImage from '../../../assets/npc/demonicCultivator2-hit.png';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';
import { bloodCorruption } from '../../techniques/blood/blood';
import { enhancementDust } from '../../items/technique/dust';
import { coreFragment } from '../../items/treasure/coreFragment';
import { exsanguinate } from '../../techniques/blood/2/exsanguinate';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';
import { formationBead } from '../../items/combatConsumables/formationParts/formationBead';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';

export const demonicDisciple: EnemyEntity = {
  name: 'Demonic Disciple',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  stances: [
    {
      name: 'attack',
      techniques: [
        surgingCorruption,
        exsanguinate,
        clottedBarrier,
        exsanguinate,
        consumeCorruption,
        consumeCorruption,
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
      item: coreFragment,
      chance: 1,
      amount: 3,
    },
    {
      item: enhancementDust,
      chance: 1,
      amount: 50,
    },
    {
      item: healingPillMap.coreFormation,
      chance: 0.5,
      amount: 2,
    },
    {
      item: ironskinPillMap.coreFormation,
      chance: 0.3,
      amount: 1,
    },
    {
      item: formationBead,
      chance: 0.3,
      amount: 1,
    },
    {
      item: hardBone,
      chance: 0.5,
      amount: 2,
    },
    {
      item: hardClaw,
      chance: 0.5,
      amount: 2,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      {
        ...bloodCorruption,
        stacks: 6,
      },
    ],
  },
};
