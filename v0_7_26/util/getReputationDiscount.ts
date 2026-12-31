import { reputationPerTier } from '../types/stat';

export const getReputationDiscount = (reputation: number): number => {
  return Math.floor(reputation / reputationPerTier) * 0.05;
};
