import type { PhysicalStatistic } from '../types/stat';
import {
  dantianInfusion,
  eyesInfusion,
  fleshInfusion,
  insightInfusion,
  meridiansInfusion,
  musclesInfusion,
} from '../data/items/breakthrough/bodyForging';
import {
  fleshAnnihalationPill,
  fleshIncinerationPill,
  fleshMoldingPill,
} from '../data/items/breakthrough/bodyForgingPill';
import type { BreakthroughItem } from '../types/item';

export const forgingPrimers: BreakthroughItem[] = [
  fleshMoldingPill,
  fleshIncinerationPill,
  fleshAnnihalationPill,
];

export const forgingInfusions: Record<PhysicalStatistic, BreakthroughItem> = {
  eyes: eyesInfusion,
  meridians: meridiansInfusion,
  dantian: dantianInfusion,
  muscles: musclesInfusion,
  digestion: insightInfusion,
  flesh: fleshInfusion,
};
