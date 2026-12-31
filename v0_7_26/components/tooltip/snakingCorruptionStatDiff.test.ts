import { describe, expect, test } from 'vitest';
import { statDiffSuffix, statDiffSuffixForBuffStat } from './tooltipUtils';
import type { CombatStatistic } from '../../types/stat';

const vulnerability: CombatStatistic = 'vulnerability';
const weakness: CombatStatistic = 'weakness';

describe('Snaking Corruption S stat comparison colours', () => {
  test('vulnerability +3% diff from harmony upgrade is green when buff is applied to target', () => {
    // Snaking Corruption S: inflictDebuffS.vulnerability.value = 7
    // After alchemical harmony (+3 per quality tier): vulnerability = 10
    // Diff between augmented (10) and base (7) is +3% vulnerability.
    // The buff is applied to the enemy via technique (applicationEntity is set),
    // but MORE vulnerability on the enemy is GOOD for the player, so the
    // positive delta must render green, not red.
    const result = statDiffSuffixForBuffStat(vulnerability, 10, 7, true, true);
    expect(result).toBe(' <good>(+3%)</good>');
  });

  test('weakness +3% diff from forge harmony upgrade is green when buff is applied to target', () => {
    // Snaking Corruption S: inflictDebuffS.weakness.value = 4
    // After forge harmony (+3 per quality tier): weakness = 7
    // Diff between augmented (7) and base (4) is +3% weakness.
    const result = statDiffSuffixForBuffStat(weakness, 7, 4, true, true);
    expect(result).toBe(' <good>(+3%)</good>');
  });

  test('statDiffSuffix produces good tag for positive vulnerability delta (no target)', () => {
    const result = statDiffSuffix(10, 7, true, false);
    expect(result).toBe(' <good>(+3%)</good>');
  });
});