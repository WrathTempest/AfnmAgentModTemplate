import { RewardPool } from '../../../../types/item';
import { mysticBarrierPillMap } from '../../../items/pills/combatPills/barrierPill';
import { mysticControlPillMap } from '../../../items/pills/craftingPills/controlPill';
import { mysticDeadlyEyePillMap } from '../../../items/pills/combatPills/deadlyEyePill';
import { mysticHealingPillMap } from '../../../items/pills/combatPills/healingPill';
import { mysticInnerFuryPillMap } from '../../../items/pills/combatPills/innerFuryPill';
import { mysticIntensityPillMap } from '../../../items/pills/craftingPills/intensityPill';
import { mysticIronskinPillMap } from '../../../items/pills/combatPills/ironskinPill';

export const pillPoolIII: RewardPool = {
  rarity: 'mundane',
  name: 'Mystic Pills (III)',
  rewards: [
    {
      rarity: 'empowered',
      item: { ...mysticControlPillMap.qiCondensation, stacks: 2 },
    },
    {
      rarity: 'empowered',
      item: { ...mysticIntensityPillMap.qiCondensation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticIronskinPillMap.qiCondensation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticInnerFuryPillMap.qiCondensation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticDeadlyEyePillMap.qiCondensation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticHealingPillMap.qiCondensation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticBarrierPillMap.qiCondensation, stacks: 2 },
    },
  ],
};

export const pillPoolIV: RewardPool = {
  rarity: 'mundane',
  name: 'Mystic Pills (IV)',
  rewards: [
    {
      rarity: 'empowered',
      item: { ...mysticControlPillMap.coreFormation, stacks: 2 },
    },
    {
      rarity: 'empowered',
      item: { ...mysticIntensityPillMap.coreFormation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticIronskinPillMap.coreFormation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticInnerFuryPillMap.coreFormation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticDeadlyEyePillMap.coreFormation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticHealingPillMap.coreFormation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticBarrierPillMap.coreFormation, stacks: 2 },
    },
  ],
};

export const pillPoolV: RewardPool = {
  rarity: 'mundane',
  name: 'Mystic Pills (V)',
  rewards: [
    {
      rarity: 'empowered',
      item: { ...mysticControlPillMap.pillarCreation, stacks: 2 },
    },
    {
      rarity: 'empowered',
      item: { ...mysticIntensityPillMap.pillarCreation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticIronskinPillMap.pillarCreation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticInnerFuryPillMap.pillarCreation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticDeadlyEyePillMap.pillarCreation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticHealingPillMap.pillarCreation, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticBarrierPillMap.pillarCreation, stacks: 2 },
    },
  ],
};

export const pillPoolVI: RewardPool = {
  rarity: 'mundane',
  name: 'Mystic Pills (VI)',
  rewards: [
    {
      rarity: 'empowered',
      item: { ...mysticControlPillMap.lifeFlourishing, stacks: 2 },
    },
    {
      rarity: 'empowered',
      item: { ...mysticIntensityPillMap.lifeFlourishing, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticIronskinPillMap.lifeFlourishing, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticInnerFuryPillMap.lifeFlourishing, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticDeadlyEyePillMap.lifeFlourishing, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticHealingPillMap.lifeFlourishing, stacks: 2 },
    },
    {
      rarity: 'mundane',
      item: { ...mysticBarrierPillMap.lifeFlourishing, stacks: 2 },
    },
  ],
};

export const pillPools: RewardPool[] = [pillPoolIII, pillPoolIV, pillPoolV, pillPoolVI];
