import { BreakthroughItem } from '../../../types';
import resentmentPowderIconAsset from '../../../assets/item/breakthrough/ResentmentPowder.png';
import compressedSeaPearlIconAsset from '../../../assets/item/breakthrough/CompressedSeaPearl.png';
import smoulderingSapIconAsset from '../../../assets/item/breakthrough/smoulderingSap.png';
import starSteepedDewIconAsset from '../../../assets/item/breakthrough/StarSteepedDew.png';
import earthwoodNectarIconAsset from '../../../assets/item/breakthrough/EarthwoodNectar.png';
import sixFoldDissolvingPoisonIconAsset from '../../../assets/item/breakthrough/Six-foldDissolvingPoison.png';

export const musclesInfusion: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Six-fold Dissolving Poison',
  description:
    "A poison whose source is unknown to the vast majority of the world. It's effects are inconsequential to someone at least at the Meridian Opening realm, but is extremely deadly to those with little to no qi. Also referred to as the mortal's curse, this poison's appearances are watched closely for fear of a mortal extinction. After application, each hour the poison targets an ethereal aspect within, with a burning sensation growing worse after each hour. Cultivators who have aligned their qi with their school's teachings report that a period of the effects seem nonexistant, only for it to flare up as the hour rolls over.",
  icon: sixFoldDissolvingPoisonIconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const eyesInfusion: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Earthwood Nectar',
  description:
    "A refined spirit filled nectar used during a cultivator's body forging efforts. By dripping this nectar into one's eyes before forging them anew, the user will have eyes as clear as jade, notice details finer than a hair, and stare through even the most brilliant of flashes. With over a century passing since the might of Lu Bu Lin suppressed the world, acquisition of the key ingredient has become much harder, and far less profitable. As such, meeting someone with these jade like eyes has become increasingly rare.",
  icon: earthwoodNectarIconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const insightInfusion: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Star Steeped Dew',
  description:
    "A collection of dew that sits within the bulb of the Zhen blossom. The Zhen blossom is a 'nocturnal' plant, only opening it's bud with the moon overhead. When planted exposed to the heavens, a year's worth of accumulation results in a dew that bestows a wondorous effect for those attempting to forge their mind.",
  icon: starSteepedDewIconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const meridiansInfusion: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Smouldering Sap',
  description:
    "By combining the 'essence' of Fist, the 'memory' of a beast's might and will, with flaring medicinal properties, the spirit of the Phoenix is born in the resulting sap. By channeling this sap through one's meridians during a forging attempt, the searing pain is said to be worse than death. Overcoming that pain, however, creates meridians that can handle any influx of qi, and cannot be split, burst, or destroyed.",
  icon: smoulderingSapIconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const dantianInfusion: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Compressed Sea Pearl',
  description:
    "A monopolized product of the Azure Dragon Sect, this sea pearl is a highly sought out product for Body Forging cultivators who dream of bottomless qi. By seating the pearl within one's dantian during a forging attempt, the annihilation energy will burst the pearl and the user's dantian at the same time. The resulting vortices clash and fuse, creating an expansive, dense, and shockingly durable dantian in it's place.",
  icon: compressedSeaPearlIconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const fleshInfusion: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Resentment Powder',
  description:
    'To some, an unethical product, to others, a simple ingredient for their growth. This powder relies on the incredibly rare reverse scale of a dragon youngling. The younger the dragon, the more effective the resulting powder is. Banned multiple times and borderline tyrannically enforced briefly during the reign of Dong Tiang, Ying Meihua, and Lu Bu Lin due to the aggressive over harvesting of the young. Many wondered for what reason the progenitors protected the beasts, and many theories arose over why their existence was maintained.',
  icon: resentmentPowderIconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const bodyForgingBreakthrough = [
  eyesInfusion,
  musclesInfusion,
  insightInfusion,
  meridiansInfusion,
  dantianInfusion,
  fleshInfusion,
];
