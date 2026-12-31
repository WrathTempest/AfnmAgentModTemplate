import { IntimateTechnique } from '../../types/dualCultivation';
import { passionateTechniques } from './passionate';
import { roughTechniques } from './rough';
import { tenderTechniques } from './tender';

export const dualCultivationTechniques: IntimateTechnique[] = [
  ...roughTechniques,
  ...tenderTechniques,
  ...passionateTechniques,
];
