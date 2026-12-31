import { MysticalKeyItem } from '../../../types';
import { glitchPlusBlessing } from '../blessings/glitch';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';

import icon from '../../../assets/item/mysticalKey/linKey.png';
import { voiceOfTheEmperorGlitch } from '../../monsters/mysticalRegion/voiceOfTheEmperor';
import {
  yichanDancerIVGlitch,
  yichanDancerVGlitch,
  yichanDancerVIGlitch,
} from '../../monsters/mysticalRegion/yichanDancer';
import {
  yichanDervishIVGlitch,
  yichanDervishVGlitch,
  yichanDervishVIGlitch,
} from '../../monsters/mysticalRegion/yichanDervish';
import {
  yichanJudgeIVGlitch,
  yichanJudgeVGlitch,
  yichanJudgeVIGlitch,
} from '../../monsters/mysticalRegion/yichanJudge';
import { zhangaiIV, zhangaiV, zhangaiVI } from '../../monsters/mysticalRegion/zhangai';
import {
  yichanInquisitorIVGlitch,
  yichanInquisitorVGlitch,
  yichanInquisitorVIGlitch,
} from '../../monsters/mysticalRegion/yichanInquisitor';
import { distortedPoolIV, distortedPoolV, distortedPoolVI } from './rewardPools/distortedPool';
import { corruptKeyPoolIV } from './rewardPools/corruptKeyPool';
import { roarOfTheEmperorGlitch } from '../../monsters/mysticalRegion/roarOfTheEmperor';
import { shadowOfTheEmperorVIGlitch } from '../../monsters/mysticalRegion/shadowOfTheEmperor';

export const linKeyIV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'linGlitch',
  rewardRarities: ['resplendent', 'incandescent'],
  factionCurses: [glitchPlusBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.coreFormation.name,
    corruptKeyPoolIV.name,
    distortedPoolIV.name,
    distortedPoolIV.name,
  ],
  hasCorePedestal: false,
  name: '/$(-^&$*( Lin Key (IV)',
  displayName: 'Lin Key (IV)',
  description:
    'A key forged from a secret key recipe held by the Lin themselves. It allows the user to break out of the usual confines of the Mystical Regions, and explore the twisted spaces beyond.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  valueTier: 0,
  overrideEncounterPool: {
    mob: [zhangaiIV],
    elite: [
      yichanDancerIVGlitch,
      yichanDervishIVGlitch,
      yichanInquisitorIVGlitch,
      yichanJudgeIVGlitch,
    ],
    boss: [...voiceOfTheEmperorGlitch],
  },
};

export const linKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'linGlitch',
  rewardRarities: ['resplendent', 'incandescent'],
  factionCurses: [glitchPlusBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.pillarCreation.name,
    //corruptKeyPoolV.name,
    distortedPoolV.name,
    distortedPoolV.name,
  ],
  hasCorePedestal: false,
  name: '/$(-^&$*( Lin Key (V)',
  displayName: 'Lin Key (V)',
  description:
    'A key forged from a secret key recipe held by the Lin themselves. It allows the user to break out of the usual confines of the Mystical Regions, and explore the twisted spaces beyond.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 0,
  overrideEncounterPool: {
    mob: [zhangaiV],
    elite: [yichanDancerVGlitch, yichanDervishVGlitch, yichanInquisitorVGlitch, yichanJudgeVGlitch],
    boss: [roarOfTheEmperorGlitch],
  },
};

export const linKeyVI: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'linGlitch',
  rewardRarities: ['resplendent', 'incandescent'],
  factionCurses: [glitchPlusBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.lifeFlourishing.name,
    //corruptKeyPoolV.name,
    distortedPoolVI.name,
    distortedPoolVI.name,
  ],
  hasCorePedestal: false,
  name: '/$(-^&$*( Lin Key (VI)',
  displayName: 'Lin Key (VI)',
  description:
    'A key forged from a secret key recipe held by the Lin themselves. It allows the user to break out of the usual confines of the Mystical Regions, and explore the twisted spaces beyond.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  valueTier: 0,
  overrideEncounterPool: {
    mob: [zhangaiVI],
    elite: [
      yichanDancerVIGlitch,
      yichanDervishVIGlitch,
      yichanInquisitorVIGlitch,
      yichanJudgeVIGlitch,
    ],
    boss: [shadowOfTheEmperorVIGlitch],
  },
};

export const linKeys = [linKeyIV, linKeyV, linKeyVI];
