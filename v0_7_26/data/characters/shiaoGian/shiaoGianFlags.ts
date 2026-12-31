import { getExplorationUnlockFlag } from '../../../util/locationUtils';
import { ancestralBarrows } from '../../locations/bodyForging/ancestralBarrows';
import { ExplorationLink } from '../../../types/location';
import { getMineDepth } from '../../../util/getMineDepth';
import { deepHeianForest } from '../../locations/bodyForging/deepHeianForest';

export const shiaoGianUnlocked = 'shiaoGianUnlocked';
export const shiaoGianName = 'Shiao Gian';

export const shiaoGianIIEarly =
  getExplorationUnlockFlag(ancestralBarrows, ancestralBarrows.unlocks[0] as ExplorationLink) +
  ' > 0 || ' +
  getExplorationUnlockFlag(deepHeianForest, deepHeianForest.unlocks[0] as ExplorationLink) +
  ' > 0';
export const shiaoGianIIMid = `realm > 1`;
export const shiaoGianIILate = `mineDepth >= ${getMineDepth('meridianOpening', 'Middle')}`;
export const shiaoGianIILateFlee = 'realm > meridianOpening';

export const shiaoGianGoToShenHenda = 'shiaoGianGoToShenHenda';
