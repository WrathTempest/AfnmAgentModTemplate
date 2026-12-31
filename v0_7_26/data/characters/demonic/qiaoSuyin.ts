import type { Character } from '../../../types/character';
import qiaoSuyinImageAsset from '../../../assets/npc/QiaoSuyin.png';
import qiaoSuyinAngryPose from '../../../assets/npc/QiaoSuyin-angry.png';
import portraitAsset from '../../../assets/npc/QiaoSuyinPortrait.png';
import qiaoSuyinOffensiveImageAsset from '../../../assets/npc/QiaoSuyin-offensive.png';
import qiaoSuyinHitImageAsset from '../../../assets/npc/QiaoSuyin-hit.png';

export const qiaoSuyin: Character = {
  name: 'Qiao Suyin',
  gender: 'female',
  allegiance: 'Demonic',
  bio: 'The Life Flourishing matriarch of the northern estate. Qiao Suyin oversees its farms, recruits and cultivation halls, remembering the families her disciples left behind and the debts she believes they owe her. She sends selected disciples to the First Disciple and calls their sacrifice an honour. In battle, she sustains her followers with blood arts and demands their vitality in return.',
  condition: '0',
  definitions: [
    {
      kind: 'enemy',
      condition: '1',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      attackEvent: [],
      encounters: [],
      locations: [],
    },
  ],
  portrait: portraitAsset,
  image: qiaoSuyinImageAsset,
  poses: {
    angry: qiaoSuyinAngryPose,
  },
  hitImage: { image: qiaoSuyinHitImageAsset, scale: 1.07 },
  offensiveImage: { image: qiaoSuyinOffensiveImageAsset, scale: 1.06 },
};
