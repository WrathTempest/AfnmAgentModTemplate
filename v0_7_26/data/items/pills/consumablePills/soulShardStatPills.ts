import { ConsumablePillItem } from '../../../../types';

import fleshIcon from '../../../../assets/item/pill/soulShardStatPillFlesh.png';
import eyesIcon from '../../../../assets/item/pill/soulShardStatPillEyes.png';
import musclesIcon from '../../../../assets/item/pill/soulShardStatPillMuscles.png';
import meridiansIcon from '../../../../assets/item/pill/soulShardStatPillMeridians.png';
import dantianIcon from '../../../../assets/item/pill/soulShardStatPillDantian.png';
import digestionIcon from '../../../../assets/item/pill/soulShardStatPillDigestion.png';

const GROUP = 'Vital Refinement';
const CAP = 4;

const baseFields: Omit<ConsumablePillItem, 'name' | 'description' | 'physicalStats' | 'icon'> = {
  pillKind: 'consumable',
  kind: 'pill',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  max: CAP,
  consumptionGroup: GROUP,
  groupCap: CAP,
  socialStats: {},
};

export const heartwoodVitalityPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Heartwood Vitality Pill',
  description:
    "A pill refined from heartwood pulp and bone essence. The pulp shrinks as it dries, so a finished pill must be sealed within hours of refining. Strengthens the consumer's flesh.",
  physicalStats: { flesh: 1 },
  icon: fleshIcon,
};

export const hollowCoreAcuityPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Hollow Core Acuity Pill',
  description:
    "A pill refined from hollow core fragment and scale essence. Without the scale essence to brace it, the fragment collapses on itself during pressing. Sharpens the consumer's eyes.",
  physicalStats: { eyes: 1 },
  icon: eyesIcon,
};

export const boundWillPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Bound Will Pill',
  description:
    "A pill refined from memory gland, ossified meridian, and claw essence. The three components have to be ground separately and combined only at the final pressing. Hardens the consumer's muscles.",
  physicalStats: { muscles: 1 },
  icon: musclesIcon,
};

export const ossifiedConduitPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Ossified Conduit Pill',
  description:
    "A pill refined from ossified meridian and heartwood pulp. The two materials are combined while still warm from refining. Cooled material refuses to bind. Widens the consumer's meridians.",
  physicalStats: { meridians: 1 },
  icon: meridiansIcon,
};

export const hollowReservoirPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Hollow Reservoir Pill',
  description:
    "A pill refined from hollow core fragment and fur essence. The fragment's interior is wider than its outer dimensions. The essence holds the property in place during pressing. Expands the consumer's dantian.",
  physicalStats: { dantian: 1 },
  icon: dantianIcon,
};

export const glandularInsightPill: ConsumablePillItem = {
  ...baseFields,
  name: 'Glandular Insight Pill',
  description:
    "A pill refined from memory gland and bone essence. The gland is the rarer component. Small amounts go further than in other glandular preparations. Quickens the consumer's insight.",
  physicalStats: { digestion: 1 },
  icon: digestionIcon,
};

export const soulShardStatPills = [
  heartwoodVitalityPill,
  hollowCoreAcuityPill,
  boundWillPill,
  ossifiedConduitPill,
  hollowReservoirPill,
  glandularInsightPill,
];
