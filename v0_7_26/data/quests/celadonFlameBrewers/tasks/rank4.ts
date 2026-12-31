import { Quest } from '../../../../types';
import { createFlameBrewerQuest } from '../../../../util/guildCraftQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import {
  ashglassWardRecipe,
  clockworkMeasureRecipe,
  islandFieldStockRecipe,
  rootAshAssayRecipe,
  routeStabilisationRecipe,
} from '../../../items/recipes/misc/celadonFlameCommissionRecipes';
import { flameToken } from '../../../items/tokens/flameToken';
import { puppetFactory } from '../../../locations/coreFormation/puppetFactory';
import { lowerYanshiYunIsland } from '../../../locations/pillarCreation/lowerYanshiYunIsland';
import {
  celadonFlameBrewersName,
  researchCampName,
  valleyOfHungrySoulsName,
} from '../../../locations/locationNames';
import { celadonFlameOriginRevealed } from '../../questFlags';

const reward = getNumericReward(20000, 'lifeFlourishing', 'Late');

const rootAshAssay = createFlameBrewerQuest(
  rootAshAssayRecipe,
  celadonFlameBrewersName,
  'Root-Ash Assay',
  'A sealed ash sample has arrived from the northern survey. Brew a cleansing pill in the guild assay room so the Brewers can separate the celadon ash from the residue mixed through it.',
  [
    {
      kind: 'text',
      text: 'A copper cylinder stands open beneath the assay room’s extraction hood. Green-grey ash covers the glass tray inside, and even through your gloves it leaves a dry, bitter sting across your fingertips when you measure out the first sample.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The finished pill draws every dark grain from the sample. What remains is a bead of translucent celadon glass with a thin line of gold trapped through its centre.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The finished pill clears the black residue from the sample, leaving clean celadon ash ready for the guild assay.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pill binds most of the black residue. You seal the remaining ash in separate packets so the guild can account for the imperfect separation.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The sample blackens and spits across the glass tray. You seal the contaminated ash before the residue can spread and begin another preparation.',
    },
  ],
  reward,
  1,
  celadonFlameBrewersName,
  flameToken,
  8,
);

const memoryWard = createFlameBrewerQuest(
  ashglassWardRecipe,
  researchCampName,
  'Ashglass Ward',
  'The root-ash samples at the research camp are leaking heat through their storage formation. Brew a barrier pill beside the ward and reinforce it before the next assay.',
  [
    {
      kind: 'text',
      text: 'Three beads of celadon glass hang inside a square copper frame. The ward around them shivers at uneven intervals, releasing dry heat that tightens the skin across your knuckles as you set down your cauldron.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'A translucent shell closes around the copper frame and sinks into its channels. The shivering stops, and the air above the three samples cools enough for dew to gather on their glass containers.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pill dissolves across the copper frame, leaving every channel bright and even.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pill reinforces the weakest channels, though the frame still gives a faint twitch when the largest sample brightens.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The mixture cracks before it can bind. You clear the fragments away from the copper frame and prepare another batch.',
    },
  ],
  reward,
  1,
  celadonFlameBrewersName,
  flameToken,
  8,
);

const mechanismMeasure = createFlameBrewerQuest(
  clockworkMeasureRecipe,
  puppetFactory.name,
  'Clockwork Measure',
  'The Brewers want a pill condensed under the restored puppet factory’s regulated qi supply. Brew an insight pill beneath its control channels and record how the old machinery changes the result.',
  [
    {
      kind: 'text',
      text: 'The factory feeds qi through a row of corroded control channels at an unbroken rate. You place your cauldron below the final node, where the excess flow prickles against your forearms and raises the fine hairs there.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pill forms with concentric rings visible beneath its surface, each layer laid down at the same interval as the spirit stones produced beside you.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pill takes on the mechanism’s regular structure, its surface marked by a sequence of narrow, evenly spaced bands.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'Several uneven bands cross the finished pill. You mark their positions before sealing it for delivery.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The constant flow overwhelms the mixture and leaves a hard ring of residue around the cauldron. You scrape it free and adjust your position for another attempt.',
    },
  ],
  reward,
  1,
  celadonFlameBrewersName,
  flameToken,
  8,
);

const islandFieldStock = createFlameBrewerQuest(
  islandFieldStockRecipe,
  lowerYanshiYunIsland.name,
  'Island Field Stock',
  'A Brewers survey team is tracing celadon residue through the ruins of Lower Yanshi Yun Island. Brew healing pills at their forward shelter before their current supply runs out.',
  [
    {
      kind: 'text',
      text: 'The survey shelter is wedged between two wind-scoured walls near the island’s outer edge. Bandages, cracked ward plates, and three empty pill cases cover the central table when you unpack your cauldron beside it.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'Each pill carries a clean medicinal scent and a steady warmth. You fill every case, with enough left to replace the emergency packet at the station entrance.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pills settle into a uniform batch. You pack them into the empty cases and seal each one against the island mist.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pills will serve, though their colour varies from case to case. You separate the weakest batch for minor wounds.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The medicine curdles into useless grey lumps. You clean the cauldron before the smell can settle into the station’s bedding and begin again.',
    },
  ],
  reward,
  1,
  celadonFlameBrewersName,
  flameToken,
  8,
);

const routeStabilisation = createFlameBrewerQuest(
  routeStabilisationRecipe,
  valleyOfHungrySoulsName,
  'Route Stabilisation',
  'The Brewers found scorched foundation stones along the founders’ southern route, but conflicting soul currents are cutting across the excavation. Brew a control pill there so the survey can continue.',
  [
    {
      kind: 'text',
      text: 'The excavation lies between two low ridges of exposed bone. The Brewers’ stakes surround a line of blackened foundation stones, while four soul currents scrape across the trench hard enough to chatter your cauldron lid against its rim.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pill pulls the four currents into separate bands. The trench falls completely still, and the waiting Brewers uncover another length of foundation before the currents press together again.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The pill steadies the trench. The Brewers lower their measuring frames between the stones and begin recording the cuts beneath the soot.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The worst vibration fades, though the cauldron lid continues to tick softly. The Brewers inspect one section at a time while you maintain the remaining balance.',
    },
  ],
  [
    {
      kind: 'text',
      text: 'The four currents tear the mixture apart before it can settle. You drag the cauldron back from the trench and begin a slower preparation.',
    },
  ],
  reward,
  1,
  celadonFlameBrewersName,
  flameToken,
  8,
);

export const rank4: { quest: Quest; condition: string }[] = [
  { quest: rootAshAssay, condition: `${celadonFlameOriginRevealed} == 1` },
  { quest: islandFieldStock, condition: '1' },
  { quest: routeStabilisation, condition: '1' },
  { quest: mechanismMeasure, condition: '1' },
  { quest: memoryWard, condition: '1' },
];
