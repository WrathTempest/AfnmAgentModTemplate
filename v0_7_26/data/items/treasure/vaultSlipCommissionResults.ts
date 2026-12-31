import type { TreasureItem } from '../../../types/item';
import blossomIcon from '../../../assets/item/material/remembranceOfBlossomI.png';
import meteorIcon from '../../../assets/item/material/livingMeteor.png';
import starIcon from '../../../assets/item/material/fallenStarshard.png';
import yinyingIcon from '../../../assets/item/material/yinyingGlobule.png';
import anchorIcon from '../../../assets/item/material/mountainCoreStone.png';

export const blurredBlossomPlate: TreasureItem = {
  kind: 'treasure',
  name: 'Blurred Blossom Memory Plate',
  description:
    'A thin iron plate holds part of a Blossom technique impression. Its outer strokes fade where the qi escaped during inscription.',
  icon: blossomIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const blossomMemoryPlate: TreasureItem = {
  kind: 'treasure',
  name: 'Blossom Memory Plate',
  description:
    'The complete technique impression runs through this iron plate in fine, unbroken channels. Even the smallest turns remain sharp enough to trace onto a fresh plate.',
  icon: blossomIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const unstableMeteorCage: TreasureItem = {
  kind: 'treasure',
  name: 'Unstable Meteor Cage',
  description:
    'A Living Meteor fragment shifts inside this silver frame. The joints strain each time the fragment presses against them.',
  icon: meteorIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const boundMeteorCage: TreasureItem = {
  kind: 'treasure',
  name: 'Bound Meteor Cage',
  description:
    'Resonating silver carries the fragment’s movements around a closed frame. The Living Meteor turns within it without striking the metal, leaving the sect a specimen it can study safely.',
  icon: meteorIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const cloudedStarLens: TreasureItem = {
  kind: 'treasure',
  name: 'Clouded Starfall Lens',
  description:
    'A sliver of Fallen Starshard sits inside this crystal lens. Bright flecks crowd the view and hide the direction of its pull.',
  icon: starIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const starfallSurveyLens: TreasureItem = {
  kind: 'treasure',
  name: 'Starfall Survey Lens',
  description:
    'The starshard is suspended at the centre of a clear lens. When turned toward a distant starfall trace, a narrow line of light appears across the crystal.',
  icon: starIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const leakingYinyingVessel: TreasureItem = {
  kind: 'treasure',
  name: 'Leaking Yinying Vessel',
  description:
    'A Yinying Globule hangs inside the metal vessel. Black qi gathers at one seam and stains the quartz rim.',
  icon: yinyingIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const sealedYinyingVessel: TreasureItem = {
  kind: 'treasure',
  name: 'Sealed Yinying Vessel',
  description:
    'Metal channels close around a Yinying Globule. Its dark qi moves behind the seal without reaching the quartz rim.',
  icon: yinyingIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const measuredYinyingVessel: TreasureItem = {
  kind: 'treasure',
  name: 'Measured Yinying Vessel',
  description:
    'A sealed Yinying Globule circles the vessel’s centre. Fine marks along the outer channels brighten in sequence, exposing the specimen’s changing pressure without opening the seal.',
  icon: yinyingIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const fracturedWardAnchor: TreasureItem = {
  kind: 'treasure',
  name: 'Fractured Mountain Ward Anchor',
  description:
    'The Mountain Core Stone holds the anchor upright, but a crack cuts across the channels meant to carry formation qi.',
  icon: anchorIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const trueWardAnchor: TreasureItem = {
  kind: 'treasure',
  name: 'Mountain Ward Anchor',
  description:
    'Orichalcum channels run without a break through the Mountain Core Stone. The anchor can take the pressure at an upper section of Eighth Mountain’s formation.',
  icon: anchorIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const harmonisedWardAnchor: TreasureItem = {
  kind: 'treasure',
  name: 'Harmonised Mountain Ward Anchor',
  description:
    'A continuous ring of qi moves through the anchor’s carved channels. The stone remains steady even when the pressure against the formation changes.',
  icon: anchorIcon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};

export const vaultSlipCommissionResults: TreasureItem[] = [
  blurredBlossomPlate,
  blossomMemoryPlate,
  unstableMeteorCage,
  boundMeteorCage,
  cloudedStarLens,
  starfallSurveyLens,
  leakingYinyingVessel,
  sealedYinyingVessel,
  measuredYinyingVessel,
  fracturedWardAnchor,
  trueWardAnchor,
  harmonisedWardAnchor,
];
