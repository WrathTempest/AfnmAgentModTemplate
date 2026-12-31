import image from '../../../assets/npc/insaneDemonicCultivator.png';
import offensiveImage from '../../../assets/npc/insaneDemonicCultivator-offensive.png';
import hitImage from '../../../assets/npc/insaneDemonicCultivator-hit.png';
import { EnemyEntity } from '../../../types';
import { sunFuryTalismanII } from '../../items/talisman/sunFuryTalisman';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { smallBone } from '../../items/material/bone';
import { smallClaw } from '../../items/material/claw';
import { formationBlade } from '../../items/combatConsumables/formationParts/formationBlade';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';
import { congeal } from '../../techniques/blood/1/congeal';

export const insaneDemonicCultivatorEnemy: EnemyEntity = {
  name: 'Insane Demonic Cultivator',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  stances: [
    {
      name: 'attack',
      techniques: [arterialEjection, congeal, arterialEjection, consumeCorruption],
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
      item: healingPillMap.meridianOpening,
      chance: 0.5,
      amount: 1,
    },
    {
      item: smallBone,
      chance: 0.5,
      amount: 2,
    },
    {
      item: smallClaw,
      chance: 0.5,
      amount: 2,
    },
    {
      item: formationBlade,
      chance: 0.3,
      amount: 1,
    },
  ],
  talismans: [sunFuryTalismanII],
  artefacts: [],
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
};
