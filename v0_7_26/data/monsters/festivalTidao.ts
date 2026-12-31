import type { EnemyEntity } from '../../types/entity';
import { corruptedTidaoFeng, tidaoFeng } from '../characters/tidaoFeng/tidaoFeng';

// The opening challenge uses Tidao's existing combat pattern with her normal appearance and realm.
const crazyFormCombat = corruptedTidaoFeng.definitions[0].stats[0].stats;

// Visuals: Tidao Feng, tall cultivator, ivory and coral robes, pink hair, peony mantle, Fifth Elder, blossom cultivator
export const festivalTidao: EnemyEntity = {
  ...crazyFormCombat,
  name: tidaoFeng.name,
  image: tidaoFeng.image,
  imageScale: tidaoFeng.imageScale ?? 1,
  offensiveImage: tidaoFeng.offensiveImage,
  supportImage: tidaoFeng.supportImage,
  hitImage: tidaoFeng.hitImage,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  isCharacter: true,
  hideFromCompendium: true,
};
