import image from '../../../assets/npc/flameKeeper.png';
import { AuctionCharacter } from '../../../types/auction';

/** The Flame Keeper, head of the Celadon Flame Brewers. Life Flourishing tier. */
export const auctionFlameKeeper: AuctionCharacter = {
  name: 'Flame Keeper',
  allegiance: 'Celadon Flame',
  image: image,
  funds: {
    min: 20,
    max: 32,
  },
  maxSpend: 0.8,
  minSpend: 0.2,
  opener: {
    none: [
      'No alchemical merit.',
      'The celadon flame would reject that outright.',
      'I have burned better.',
      'Worthless to the guild.',
    ],
    low: [
      'Trace potential. The refinement yield would be marginal.',
      'A Flame Tender might find a use for it.',
      'There is something in the base material. Perhaps.',
    ],
    medium: [
      'Good purity. The flame would take to this well.',
      'I can smell the reagent potential from here. I want it.',
      'This would produce something remarkable in the right hands. My hands.',
    ],
    high: [
      'Extraordinary. I have not seen base material of this grade in decades.',
      'The guild needs this. I was given full authority to spend what is necessary.',
      'What I could brew from this would shake the markets for years.',
      'This is a once-in-a-generation find. I will not leave without it.',
    ],
  },
  bowOut: [
    'At that price I could commission three expeditions for raw ingredients.',
    'The guild treasury has limits, even for the Flame Keeper.',
    'Withdrawn. The refinement margin no longer justifies the expenditure.',
    'Someone else can overpay. I will source the material another way.',
  ],
  bid: [
    'I have stood before the celadon flame for longer than most of you have been alive. I know value.',
    'The Celadon Flame Brewers did not send the Flame Keeper to watch.',
    'What this becomes after I refine it is worth ten times the auction price.',
    'My guild has brewed for emperors and elders alike. Our budget reflects that.',
    'An alchemist of my standing does not lose materials to amateurs.',
  ],
};
