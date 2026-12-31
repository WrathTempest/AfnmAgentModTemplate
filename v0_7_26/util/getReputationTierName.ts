import { ReputationTier, reputationPerTier } from '../types/stat';

export const getReputationTierName = (reputation: number): ReputationTier => {
  if (reputation >= reputationPerTier * 5) {
    return 'exalted';
  } else if (reputation >= reputationPerTier * 4) {
    return 'revered';
  } else if (reputation >= reputationPerTier * 3) {
    return 'honoured';
  } else if (reputation >= reputationPerTier * 2) {
    return 'respected';
  } else if (reputation >= reputationPerTier) {
    return 'friendly';
  }

  return 'neutral';
};
