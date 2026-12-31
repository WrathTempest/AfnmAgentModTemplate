import type { ConsumablePillItem } from '../../../../types/item';
import fleshIcon from '../../../../assets/item/pill/fossilMarrowFlesh.png';
import eyesIcon from '../../../../assets/item/pill/fossilMarrowEyes.png';
import musclesIcon from '../../../../assets/item/pill/fossilMarrowMuscles.png';
import meridiansIcon from '../../../../assets/item/pill/fossilMarrowMeridians.png';
import dantianIcon from '../../../../assets/item/pill/fossilMarrowDantian.png';
import insightIcon from '../../../../assets/item/pill/fossilMarrowInsight.png';

export const fossilMarrowFleshPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Fossil Marrow Flesh Pill',
  icon: fleshIcon,
  description:
    'An ivory pill refined from the marrow of the immense creature whose bones house the Hollow Spine repository. Its flesh has long since vanished, yet something of its endurance survives in this medicine. The alchemists who worked within its ribs found a way to pass that strength into a human body.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  max: 4,
  consumptionGroup: 'Fossil Marrow',
  groupCap: 4,
  physicalStats: { flesh: 1 },
  socialStats: {},
};

export const fossilMarrowEyesPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Fossil Marrow Eyes Pill',
  icon: eyesIcon,
  description:
    'The faded writing on its silk wrapping identifies this as a medicine for the eyes. Whoever refined it could draw more than brute strength from the marrow of the creature buried around their workshop. Beneath the reddish band, the pill remains smooth and ivory white, preserved through the long abandonment of the repository.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  max: 4,
  consumptionGroup: 'Fossil Marrow',
  groupCap: 4,
  physicalStats: { eyes: 1 },
  socialStats: {},
};

export const fossilMarrowMusclesPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Fossil Marrow Muscles Pill',
  icon: musclesIcon,
  description:
    'The creature that supplied this marrow had ribs large enough to shelter galleries and stairs. Its muscles once moved that vast skeleton, and the repository alchemists concentrated a portion of their strength into pills small enough to swallow. Bitter preservative still coats the ivory surface.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  max: 4,
  consumptionGroup: 'Fossil Marrow',
  groupCap: 4,
  physicalStats: { muscles: 1 },
  socialStats: {},
};

export const fossilMarrowMeridiansPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Fossil Marrow Meridians Pill',
  icon: meridiansIcon,
  description:
    'A meridian medicine recovered from the sealed heart of the Hollow Spine. Its makers carved channels through fossil bone to feed and preserve their preparations, adapting the remains of an immense creature into an alchemical workshop. This pill carries their work further, using its marrow to strengthen the channels of a living cultivator.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  max: 4,
  consumptionGroup: 'Fossil Marrow',
  groupCap: 4,
  physicalStats: { meridians: 1 },
  socialStats: {},
};

export const fossilMarrowDantianPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Fossil Marrow Dantian Pill',
  icon: dantianIcon,
  description:
    'This dense ivory pill was stored beneath a cavity of dried marrow, deep inside a hollow vertebra. The repository was built to extract and preserve what remained of the buried creature, with sealed capsules protecting medicines for different parts of the body. The writing on this bundle names the dantian as its intended recipient.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  max: 4,
  consumptionGroup: 'Fossil Marrow',
  groupCap: 4,
  physicalStats: { dantian: 1 },
  socialStats: {},
};

export const fossilMarrowInsightPill: ConsumablePillItem = {
  kind: 'pill',
  pillKind: 'consumable',
  name: 'Fossil Marrow Insight Pill',
  icon: insightIcon,
  description:
    'An insight medicine wrapped in the same oiled silk as the body tempering pills of the Hollow Spine. The alchemists drew all of them from the remains of a single immense creature, finding uses for its marrow that extended beyond flesh and sinew. Their labelled bundles have survived alongside the instruments of their craft, awaiting a cultivator who can put them to use again.',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  max: 4,
  consumptionGroup: 'Fossil Marrow',
  groupCap: 4,
  physicalStats: { digestion: 1 },
  socialStats: {},
};

export const fossilMarrowPills: ConsumablePillItem[] = [
  fossilMarrowFleshPill,
  fossilMarrowEyesPill,
  fossilMarrowMusclesPill,
  fossilMarrowMeridiansPill,
  fossilMarrowDantianPill,
  fossilMarrowInsightPill,
];
