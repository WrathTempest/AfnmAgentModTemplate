import { Crop } from '../../types/herbField';
import { Realm } from '../../types/realm';
import { bodyForgingCrops } from './bodyForging';
import { coreFormationCrops } from './coreFormation';
import { lifeFlourishingCrops } from './lifeFlourishing';
import { meridianOpeningCrops } from './meridianOpening';
import { pillarCreationCrops } from './pillarCreation';
import { qiCondensationCrops } from './qiCondensation';
import { worldShapingCrops } from './worldShaping';

export const crops: { [key in Realm]: Crop[] } = {
  mundane: [],
  bodyForging: bodyForgingCrops,
  meridianOpening: meridianOpeningCrops,
  qiCondensation: qiCondensationCrops,
  coreFormation: coreFormationCrops,
  pillarCreation: pillarCreationCrops,
  lifeFlourishing: lifeFlourishingCrops,
  worldShaping: worldShapingCrops,
  innerGenesis: [],
  soulAscension: [],
};
