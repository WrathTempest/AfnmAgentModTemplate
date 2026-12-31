import { TreasureItem } from '../../../types';
import rootAshIcon from '../../../assets/item/treasure/longTrialAsh.png';
import ashglassWardIcon from '../../../assets/item/talisman/HemostaticWard.png';
import clockworkMeasureIcon from '../../../assets/item/pill/insightPill.png';
import islandFieldStockIcon from '../../../assets/item/pill/barrierRegenPill.png';
import routeStabilisationIcon from '../../../assets/item/pill/controlPill.png';

const createCommissionResult = (
  name: string,
  description: string,
  icon: string,
  rarity: TreasureItem['rarity'],
): TreasureItem => ({
  kind: 'treasure',
  name,
  description,
  icon,
  stacks: 1,
  rarity,
  realm: 'lifeFlourishing',
});

export const rootAshAssayResults: [TreasureItem, TreasureItem, TreasureItem] = [
  createCommissionResult(
    'Bound Root-Ash Sample',
    'Green-grey ash fills this waxed packet. Most of the black residue has clumped into dull grains, though the powder still leaves a dry sting on your fingertips.',
    rootAshIcon,
    'empowered',
  ),
  createCommissionResult(
    'Purified Root-Ash Sample',
    'Fine celadon ash rests inside this sealed glass tube. No dark grains remain, and the powder carries only a faint bitter scent when you loosen the stopper.',
    rootAshIcon,
    'resplendent',
  ),
  createCommissionResult(
    'Celadon Root-Ash Glass',
    'A translucent celadon bead holds the refined ash in solid form. A narrow line of gold runs through its centre beneath the smooth glass surface.',
    rootAshIcon,
    'incandescent',
  ),
];

export const ashglassWardResults: [TreasureItem, TreasureItem, TreasureItem] = [
  createCommissionResult(
    'Patched Ashglass Ward',
    'Three celadon glass beads hang inside a copper frame. The repaired channels glow unevenly, and the metal releases a faint pulse of dry heat.',
    ashglassWardIcon,
    'empowered',
  ),
  createCommissionResult(
    'Reinforced Ashglass Ward',
    'Three celadon glass beads hang inside a copper frame with bright, even channels. The metal remains cool while the samples shine within it.',
    ashglassWardIcon,
    'resplendent',
  ),
  createCommissionResult(
    'Sealed Ashglass Ward',
    'A clear shell encloses the copper frame and its three celadon glass samples. The channels remain steady, and beads of moisture gather across the cold outer surface.',
    ashglassWardIcon,
    'incandescent',
  ),
];

export const clockworkMeasureResults: [TreasureItem, TreasureItem, TreasureItem] = [
  createCommissionResult(
    'Banded Measure Pill',
    'Several dark bands cross the pale surface of this pill at uneven intervals. The rough edges catch against your fingertip when you turn it.',
    clockworkMeasureIcon,
    'empowered',
  ),
  createCommissionResult(
    'Calibrated Measure Pill',
    'Narrow bands circle this pill at regular intervals. Each ring has the same depth and leaves a faint metallic scent on your fingers.',
    clockworkMeasureIcon,
    'resplendent',
  ),
  createCommissionResult(
    'Clockwork Measure Pill',
    'Concentric rings are visible beneath the smooth surface of this pill. A new ring brightens with each steady pulse of qi through its centre.',
    clockworkMeasureIcon,
    'incandescent',
  ),
];

export const islandFieldStockResults: [TreasureItem, TreasureItem, TreasureItem] = [
  createCommissionResult(
    'Island Field Medicine Case',
    'A sealed field case holds several batches of healing medicine. Their colour varies between compartments, with the weakest pills marked for minor wounds.',
    islandFieldStockIcon,
    'empowered',
  ),
  createCommissionResult(
    'Sealed Island Field Medicine',
    'Uniform healing pills fill every compartment of this field case. Wax seals keep the island mist away from their clean medicinal scent.',
    islandFieldStockIcon,
    'resplendent',
  ),
  createCommissionResult(
    'Complete Island Field Stock',
    'Warm, evenly formed medicine fills this field case and its attached emergency packet. Each compartment is sealed against salt and island mist.',
    islandFieldStockIcon,
    'incandescent',
  ),
];

export const routeStabilisationResults: [TreasureItem, TreasureItem, TreasureItem] = [
  createCommissionResult(
    'Current-Binding Pill',
    'Four shallow grooves divide the surface of this dark pill. Its qi catches and trembles where the grooves meet.',
    routeStabilisationIcon,
    'empowered',
  ),
  createCommissionResult(
    'Current-Separating Pill',
    'Four clean grooves cross this pill without touching. Each carries a distinct thread of qi that remains separate from the others.',
    routeStabilisationIcon,
    'resplendent',
  ),
  createCommissionResult(
    'Fourfold Current Pill',
    'Four bands of qi circle this smooth pill in separate layers. The currents remain steady even when you roll it across your palm.',
    routeStabilisationIcon,
    'incandescent',
  ),
];

export const celadonFlameCommissionResults = [
  ...rootAshAssayResults,
  ...ashglassWardResults,
  ...clockworkMeasureResults,
  ...islandFieldStockResults,
  ...routeStabilisationResults,
];
