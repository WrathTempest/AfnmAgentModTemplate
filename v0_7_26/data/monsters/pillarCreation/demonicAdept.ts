import type { EnemyEntity } from '../../../types/entity';
import image from '../../../assets/npc/demonicCultivator3.png';
import offensiveImage from '../../../assets/npc/demonicCultivator3-offensive.png';
import hitImage from '../../../assets/npc/demonicCultivator3-hit.png';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';
import { exsanguinate } from '../../techniques/blood/2/exsanguinate';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { bloodCorruption } from '../../techniques/blood/blood';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { enhancementDust } from '../../items/technique/dust';

// Visuals: Demonic Adept, hooded human cultivator, grey robes, angular shoulder plates, hooked ritual knife, demonic cultivator, blood cultivator, ritualist
export const demonicAdept: EnemyEntity = {
  name: 'Demonic Adept',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'long',
  stances: [
    {
      name: 'Bloodletting',
      techniques: [
        surgingCorruption,
        exsanguinate,
        clottedBarrier,
        exsanguinate,
        clottedBarrier,
        exsanguinate,
        consumeCorruption,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Bloodletting' }],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...bloodCorruption, stacks: 6 }],
  },
  drops: [
    { item: spiritCoreMap.pillarCreation, chance: 1, amount: 1 },
    { item: enhancementDust, chance: 1, amount: 75 },
  ],
};
