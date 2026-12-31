import type { ConditionalCycle, StoredStance } from '../../types/entity';
import { getRulePreviewText } from '../../util/storedRuleUtils';
import { t } from '../../util/translation';

/** Describe the full stance rule, including its conditional cycle when assigned. */
export const getStanceConditionPreviewText = (
  stance: StoredStance,
  conditionalCycles: ConditionalCycle[],
): string | undefined => {
  const rule = stance.stanceRule;
  if (!rule) {
    return undefined;
  }

  if (rule?.kind === 'conditionalRotation') {
    const cycle = conditionalCycles.find((candidate) => candidate.id === rule.cycleId);
    if (!cycle) {
      return getRulePreviewText(rule);
    }

    return `${getRulePreviewText(rule)} (${t(cycle.name)}). ${getRulePreviewText({ ...cycle, kind: 'conditional' })}`;
  }

  return getRulePreviewText(rule);
};
