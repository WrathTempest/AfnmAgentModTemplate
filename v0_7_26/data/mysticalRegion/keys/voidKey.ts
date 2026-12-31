import { MysticalKeyItem } from '../../../types/item';

import icon from '../../../assets/item/mysticalKey/voidKey.png';

import { glitchBlessing } from '../blessings/glitch';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { talismanPoolMap } from './rewardPools/talismanPool';
import { zhangaiIII } from '../../monsters/mysticalRegion/zhangai';
import { yichanDancerIIIGlitch } from '../../monsters/mysticalRegion/yichanDancer';
import { yichanDervishIIIGlitch } from '../../monsters/mysticalRegion/yichanDervish';
import { yichanInquisitorIIIGlitch } from '../../monsters/mysticalRegion/yichanInquisitor';
import { yichanJudgeIIIGlitch } from '../../monsters/mysticalRegion/yichanJudge';
import { echoOfTheEmperor } from '../../monsters/mysticalRegion/echoOfTheEmperor';

export const voidKeyIII: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'blessed',
  rewardRarities: ['mundane', 'qitouched'],
  factionCurses: [],
  difficulty: 'Early',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    clothingPoolMap.qiCondensation.name,
    artefactPoolMap.qiCondensation.name,
    talismanPoolMap.qiCondensation.name,
    mountPoolMap.qiCondensation.name,
    cauldronPoolMap.qiCondensation.name,
  ],
  hasCorePedestal: false,
  name: 'Void Key (III)',
  description:
    'A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. This key is fractured, without the usual qi intensity of the others of its ilk. As a result, it only offers meagre rewards.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const corruptVoidKeyIII: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'glitch',
  rewardRarities: ['resplendent', 'incandescent'],
  factionCurses: [glitchBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.qiCondensation.name,
    clothingPoolMap.qiCondensation.name,
    artefactPoolMap.qiCondensation.name,
    talismanPoolMap.qiCondensation.name,
    mountPoolMap.qiCondensation.name,
    cauldronPoolMap.qiCondensation.name,
  ],
  hasCorePedestal: false,
  name: '/$(-^&$*( Void Key (III)',
  displayName: 'Void Key (III)',
  description:
    'A fractured Void Key, further twisted to a specific purpose by Tidao Feng. Where this specific key leads you do not know, but the qi roiling off it suggests it will be the most deadly place.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  valueTier: 0,
  overrideEncounterPool: {
    mob: [zhangaiIII],
    elite: [
      yichanDancerIIIGlitch,
      yichanDervishIIIGlitch,
      yichanInquisitorIIIGlitch,
      yichanJudgeIIIGlitch,
    ],
    boss: [...echoOfTheEmperor],
  },
};

export const voidKeys = [voidKeyIII, corruptVoidKeyIII];
