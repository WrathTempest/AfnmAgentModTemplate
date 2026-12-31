import type { EnemyEntity } from '../../../types/entity';
import type { MysticalKeyItem } from '../../../types/item';
import { glitchPlusBlessing } from '../blessings/glitch';
import { shadowOfTheEmperorVIGlitch } from '../../monsters/mysticalRegion/shadowOfTheEmperor';
import { voiceOfTheEmperorGlitch } from '../../monsters/mysticalRegion/voiceOfTheEmperor';
import { roarOfTheEmperorGlitch } from '../../monsters/mysticalRegion/roarOfTheEmperor';
import {
  yichanDancerIVGlitch,
  yichanDancerVGlitch,
  yichanDancerVIGlitch,
} from '../../monsters/mysticalRegion/yichanDancer';
import {
  yichanInquisitorIVGlitch,
  yichanInquisitorVGlitch,
  yichanInquisitorVIGlitch,
} from '../../monsters/mysticalRegion/yichanInquisitor';
import {
  yichanJudgeIVGlitch,
  yichanJudgeVGlitch,
  yichanJudgeVIGlitch,
} from '../../monsters/mysticalRegion/yichanJudge';
import { attunementPoolIV, attunementPoolV, attunementPoolVI } from './rewardPools/attunementPool';
import icon from '../../../assets/item/mysticalKey/attunementKey.png';

// Match the amplified guardian in A Pattern of Your Own. Keep the existing
// stance mechanics and spawn buffs, with two elites before that guardian.
const amplifyGuardian = (enemy: EnemyEntity): EnemyEntity => ({
  ...enemy,
  realmProgress: 'Late',
  statMultipliers: { ...enemy.statMultipliers, power: 3, hp: 3 },
});

export const attunementKeyVI: MysticalKeyItem = {
  kind: 'mystical_key',
  name: 'Attunement Key (VI)',
  description:
    "A key usable within the Tomb of Lu Bu Lin to open the way to a Mystical Region. By joining the recovered attunement matrix to the tomb's reward formation, you and Jiaohua Lin have found a way to reproduce the patterns preserved in Heavenfall relics. The region condenses these patterns into gems, allowing a cultivator to attune equipment of their own choosing.",
  icon,
  realm: 'lifeFlourishing',
  rarity: 'transcendent',
  stacks: 1,
  valueTier: 5,
  contentType: 'attunement',
  difficulty: 'Late',
  factionCurses: [glitchPlusBlessing.buff.name],
  hasCorePedestal: false,
  rewardRarities: ['transcendent'],
  rewardPools: [attunementPoolVI.name],
  overrideEncounterPool: {
    mob: [],
    elite: [yichanDancerVIGlitch, yichanInquisitorVIGlitch, yichanJudgeVIGlitch].map(
      amplifyGuardian,
    ),
    boss: [amplifyGuardian(shadowOfTheEmperorVIGlitch)],
  },
};

export const attunementKeyIV: MysticalKeyItem = {
  ...attunementKeyVI,
  name: 'Attunement Key (IV)',
  realm: 'coreFormation',
  rewardPools: [attunementPoolIV.name],
  overrideEncounterPool: {
    mob: [],
    elite: [yichanDancerIVGlitch, yichanInquisitorIVGlitch, yichanJudgeIVGlitch].map(
      amplifyGuardian,
    ),
    boss: voiceOfTheEmperorGlitch.map(amplifyGuardian),
  },
};

export const attunementKeyV: MysticalKeyItem = {
  ...attunementKeyVI,
  name: 'Attunement Key (V)',
  realm: 'pillarCreation',
  rewardPools: [attunementPoolV.name],
  overrideEncounterPool: {
    mob: [],
    elite: [yichanDancerVGlitch, yichanInquisitorVGlitch, yichanJudgeVGlitch].map(amplifyGuardian),
    boss: [amplifyGuardian(roarOfTheEmperorGlitch)],
  },
};

export const attunementKeys = [attunementKeyIV, attunementKeyV, attunementKeyVI];
