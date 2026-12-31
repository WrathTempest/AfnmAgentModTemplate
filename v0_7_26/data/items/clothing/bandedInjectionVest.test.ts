import { describe, expect, it } from 'vitest';
import { expectedPowerPerMuscle, type Scaling } from '../../../types/stat';
import { type Realm } from '../../../types/realm';
import { getScaledStat } from '../../../util/entityUtils';
import { evaluateScaling } from '../../../util/evaluateScaling';
import { type ClothingItem } from '../../../types';
import {
  bandedInjectionVestIII,
  bandedInjectionVestIV,
  bandedInjectionVestPlusIII,
  bandedInjectionVestPlusIV,
  bandedInjectionVestSIV,
  bandedInjectionVestUV,
} from './bandedInjectionVest';

// Regression for #10678: drive the buff's real power Scaling through
// evaluateScaling at full Toxicity so a regression to the HP curve fails.

const resolveFullToxicityPower = (item: ClothingItem): number => {
  const scaling = item.buffs![0]!.buff!.stats!.power as Scaling;
  const maxToxicity = item.stats.maxtoxicity ?? 1;
  return evaluateScaling(
    scaling,
    { toxicity: maxToxicity, maxtoxicity: maxToxicity, stacks: 1 },
    1,
  );
};

const cases: ReadonlyArray<{
  label: string;
  item: ClothingItem;
  realm: Realm;
  multiplier: number;
}> = [
  { label: 'III', item: bandedInjectionVestIII, realm: 'qiCondensation', multiplier: 0.6 },
  { label: '+III', item: bandedInjectionVestPlusIII, realm: 'qiCondensation', multiplier: 1.2 },
  { label: 'IV', item: bandedInjectionVestIV, realm: 'coreFormation', multiplier: 0.6 },
  { label: '+IV', item: bandedInjectionVestPlusIV, realm: 'coreFormation', multiplier: 1.2 },
  { label: 'S IV', item: bandedInjectionVestSIV, realm: 'coreFormation', multiplier: 1.6 },
  { label: 'U V', item: bandedInjectionVestUV, realm: 'pillarCreation', multiplier: 1.6 },
];

describe('Banded Injection Vest Power uses the per-muscle scale (#10678)', () => {
  for (const { label, item, realm, multiplier } of cases) {
    it(`Banded Injection Vest ${label}: full-Toxicity Power equals per-muscle ${multiplier}x target`, () => {
      const expected = getScaledStat(realm, 'Early', expectedPowerPerMuscle) * multiplier;
      expect(resolveFullToxicityPower(item)).toBeCloseTo(expected, -2);
    });
  }
});