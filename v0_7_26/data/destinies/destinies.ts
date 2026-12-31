import { Destiny } from '../../types/destiny';
import { diaoGianChosen } from './diaoGianChosen';
import { feitengResistant } from './feitingResistant';
import { heavenTouched } from './heavenTouched';
import { jinshuChosen } from './jinshuChosen';
import { luBuLinChosen } from './luBuLinChosen';
import { meihuaChosen } from './meihuaChosen';
import { originTouched } from './originTouched';
import { knowledgeOfThePeople } from './knowledgeOfThePeople';
import { ruGongChosen } from './ruGongChosen';
import { tiangChosen } from './tiangChosen';
import { waveMaster } from './waveMaster';
import { yichanFavoured, yichanMarked } from './yichanMarked';
import { trueFoundation } from './trueFoundation';

export const destinies = [
  heavenTouched,
  knowledgeOfThePeople,
  feitengResistant,
  yichanMarked,
  yichanFavoured,
  waveMaster,
  ...meihuaChosen,
  ...ruGongChosen,
  ...tiangChosen,
  ...diaoGianChosen,
  ...jinshuChosen,
  ...luBuLinChosen,
  originTouched,
  trueFoundation,
];

export const destiniesMap: { [key: string]: Destiny } = destinies.reduce(function (map, obj) {
  map[obj.name] = obj;
  return map;
}, {});
