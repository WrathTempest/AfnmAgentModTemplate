import { ancientTaiKong } from './ancientTaiKong/ancientTaiKong';
import { celadonFlame } from './celadonFlame/celadonFlame';
import { delveTechniques } from './delve/delveTechniques';
import { formationTechniques } from './formations/formationTechniques';
import { immortalFangTechniques } from './immortalFang/immortalFangTechniques';
import { newgameTechniques } from './newGame';
import { shadowTechniques } from './shadow/shadowTechniques';
import { starObservers } from './starObservers/starObservers';
import { dropletTechniques } from './droplet/dropletTechniques';

export const noneTechniques = [
  ...dropletTechniques,
  ...newgameTechniques,
  ...immortalFangTechniques,
  ...celadonFlame,
  ...shadowTechniques,
  ...formationTechniques,
  ...starObservers,
  ...delveTechniques,
  ...ancientTaiKong,
];
