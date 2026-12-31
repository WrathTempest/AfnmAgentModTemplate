import { echoOfTheEmperor } from './echoOfTheEmperor';
import { roarOfTheEmperor } from './roarOfTheEmperor';
import { shadowOfTheEmperor } from './shadowOfTheEmperor';
import { voiceOfTheEmperor } from './voiceOfTheEmperor';
import { yichanDancer } from './yichanDancer';
import { yichanDervish } from './yichanDervish';
import { yichanInquisitor } from './yichanInquisitor';
import { yichanJudge } from './yichanJudge';
import { zhangai } from './zhangai';

export const mysticalRegionMonsters = [
  ...zhangai,
  ...yichanDancer,
  ...yichanDervish,
  ...yichanJudge,
  ...yichanInquisitor,
  ...echoOfTheEmperor,
  ...voiceOfTheEmperor,
  roarOfTheEmperor,
  shadowOfTheEmperor,
];
