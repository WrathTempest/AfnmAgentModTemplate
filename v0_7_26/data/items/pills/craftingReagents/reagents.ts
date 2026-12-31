import { controlReagents } from './controlReagent';
import { methodicalReagents } from './methodicalReagent';
import { blessedReagents } from './blessedReagent';
import { successChanceReagents } from './successChanceReagent';
import { poolCostReagents } from './poolCostReagent';
import { critChanceReagents } from './critChanceReagent';
import { intensityReagents } from './intensityReagent';
import { poolReagents } from './poolReagent';
import { penaltyScalingReagents } from './penaltyScalingReagent';
import { passivePerfectionReagents } from './passivePerfection';
import { passiveCompletionReagents } from './passiveCompletionReagent';
import { stabilityCostReagents } from './stabilityCostReagent';
import { penaltyBonusReagents } from './penaltyBonusReagent';
import { resistanceReagents } from './resistanceReagent';
import { celestialInfusionReagents } from './celestialInfusionReagent';
import { taiKongReagents } from './taiKongReagent';
import { abundantReagents } from './abundantReagent';

export const reagents = [
  ...controlReagents,
  ...poolReagents,
  ...intensityReagents,
  ...passivePerfectionReagents,
  ...passiveCompletionReagents,
  ...penaltyBonusReagents,
  ...stabilityCostReagents,
  ...resistanceReagents,
  ...successChanceReagents,
  ...methodicalReagents,
  ...critChanceReagents,
  ...penaltyScalingReagents,
  ...blessedReagents,
  ...poolCostReagents,
  ...celestialInfusionReagents,
  ...taiKongReagents,
  ...abundantReagents,
];
