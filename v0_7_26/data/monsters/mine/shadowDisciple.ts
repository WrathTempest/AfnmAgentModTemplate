import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/shadowDisciple.png';
import defensiveImage from '../../../assets/monster/shadowDisciple-defensive.png';
import aggressiveImage from '../../../assets/monster/shadowDisciple-aggressive.png';
import hitImage from '../../../assets/monster/shadowDisciple-hit.png';
import { crystalsIIMap, crystalsIMap } from '../../items/technique/crystal';
import { discipleSeal } from '../../items/treasure/discipleSeal';
import { gnawingShadowTalisman } from '../../items/talisman/gnawingShadowTalisman';
import { bloodBolt } from '../../techniques/blood/1/bloodBolt';
import { profaneBarrage } from '../../techniques/blood/1/profaneBarrage';
import { exsanguinate } from '../../techniques/blood/2/exsanguinate';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';

export const shadowDisciple: EnemyEntity = {
  name: 'Shadow Disciple',
  image: image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong++++',
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [profaneBarrage, exsanguinate, bloodBolt, bloodBolt],
    },
    {
      name: 'attack',
      techniques: [exsanguinate, bloodBolt, bloodBolt, consumeCorruption],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'setup',
    },
  ],
  drops: [
    {
      item: discipleSeal,
      amount: 1,
      chance: 1,
    },
    {
      item: crystalsIIMap.blood,
      amount: 1,
      chance: 1,
    },
    {
      item: crystalsIMap.blood,
      amount: 1,
      chance: 1,
    },
  ],
  talismans: [{ name: gnawingShadowTalisman.name }],
};
