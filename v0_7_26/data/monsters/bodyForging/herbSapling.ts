import image from '../../../assets/monster/herbSapling.png';
import leafSlapIcon from '../../../assets/monster/techniques/attack5.png';
import foldLeavesIcon from '../../../assets/monster/techniques/block2.png';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import herbSaplingHitImageAsset from '../../../assets/monster/herbSapling-hit.png';
import herbSaplingOffensiveImageAsset from '../../../assets/monster/herbSapling-offensive.png';

// Visuals: Herb Sapling, a squat leaf-bodied plant spirit, olive-green and ochre foliage, amber eyes in a leaf-mask face, small golden chest bud, stubby root feet, young herb spirit, leaf sprite, chrysanthemum sapling

const leafSlap: Technique = {
  name: 'Leaf Slap',
  icon: leafSlapIcon,
  type: 'blossom',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const foldLeaves: Technique = {
  name: 'Fold Leaves',
  icon: foldLeavesIcon,
  type: 'blossom',
  effects: [{ kind: 'barrier', amount: { value: 0.5, stat: 'power' } }],
};

export const herbSapling: EnemyEntity = {
  name: 'Chibiwu',
  image,
  offensiveImage: { image: herbSaplingOffensiveImageAsset, scale: 1 },
  hitImage: { image: herbSaplingHitImageAsset, scale: 1 },
  imageScale: 0.65,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  stances: [{ name: 'practice', techniques: [leafSlap, foldLeaves, leafSlap] }],
  stanceRotation: [{ kind: 'single', stance: 'practice' }],
  rotationOverrides: [],
  shardMult: 0,
  qiMult: 0,
  drops: [],
};
