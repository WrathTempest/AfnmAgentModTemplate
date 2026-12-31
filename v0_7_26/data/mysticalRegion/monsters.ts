import { RegionMonsters } from '../../types/item';
import { Realm } from '../../types/realm';
import { echoOfTheEmperor } from '../monsters/mysticalRegion/echoOfTheEmperor';
import { roarOfTheEmperor } from '../monsters/mysticalRegion/roarOfTheEmperor';
import { shadowOfTheEmperor } from '../monsters/mysticalRegion/shadowOfTheEmperor';
import { voiceOfTheEmperor } from '../monsters/mysticalRegion/voiceOfTheEmperor';
import {
  yichanDancerIII,
  yichanDancerIV,
  yichanDancerV,
  yichanDancerVI,
} from '../monsters/mysticalRegion/yichanDancer';
import {
  yichanDervishIII,
  yichanDervishIV,
  yichanDervishV,
  yichanDervishVI,
} from '../monsters/mysticalRegion/yichanDervish';
import {
  yichanInquisitorIII,
  yichanInquisitorIV,
  yichanInquisitorV,
  yichanInquisitorVI,
} from '../monsters/mysticalRegion/yichanInquisitor';
import {
  yichanJudgeIII,
  yichanJudgeIV,
  yichanJudgeV,
  yichanJudgeVI,
} from '../monsters/mysticalRegion/yichanJudge';
import { zhangaiIII, zhangaiIV, zhangaiV, zhangaiVI } from '../monsters/mysticalRegion/zhangai';

export const regionMonsterMap: Record<Realm, RegionMonsters> = {
  mundane: {} as RegionMonsters,
  bodyForging: {} as RegionMonsters,
  meridianOpening: {} as RegionMonsters,
  qiCondensation: {
    mob: [zhangaiIII],
    elite: [yichanDancerIII, yichanDervishIII, yichanInquisitorIII, yichanJudgeIII],
    boss: [...echoOfTheEmperor],
  },
  coreFormation: {
    mob: [zhangaiIV],
    elite: [yichanDancerIV, yichanDervishIV, yichanInquisitorIV, yichanJudgeIV],
    boss: [...voiceOfTheEmperor],
  },
  pillarCreation: {
    mob: [zhangaiV],
    elite: [yichanDancerV, yichanDervishV, yichanInquisitorV, yichanJudgeV],
    boss: [roarOfTheEmperor],
  },
  lifeFlourishing: {
    mob: [zhangaiVI],
    elite: [yichanDancerVI, yichanDervishVI, yichanInquisitorVI, yichanJudgeVI],
    boss: [shadowOfTheEmperor],
  } as RegionMonsters,
  worldShaping: {} as RegionMonsters,
  innerGenesis: {} as RegionMonsters,
  soulAscension: {} as RegionMonsters,
};
