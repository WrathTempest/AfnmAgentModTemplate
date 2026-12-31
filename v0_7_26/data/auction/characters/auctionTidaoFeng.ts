import image from '../../../assets/npc/tidaoFeng.png';
import { AuctionCharacter } from '../../../types/auction';
import { yichanFormationCoreGiven } from '../../characters/tidaoFeng/tidaoFengFlags';
import { tidaoFengBadPath, tidaoFengDefeated } from '../../quests/questFlags';

/** Tidao Feng, Fifth Elder of the Nine Mountain Sect. Life Flourishing tier.
 *  Only attends if she reached Life Flourishing (core given) and is not corrupted/defeated. */
export const auctionTidaoFeng: AuctionCharacter = {
  name: 'Tidao Feng',
  allegiance: 'Nine Mountains',
  image: image,
  condition: `${yichanFormationCoreGiven} == 1 && ${tidaoFengBadPath} == 0 && ${tidaoFengDefeated} == 0`,
  funds: {
    min: 18,
    max: 30,
  },
  maxSpend: 0.85,
  minSpend: 0.25,
  opener: {
    none: [
      'Useless to me.',
      'That will not help me break through.',
      'I did not come here for scraps.',
      'No.',
    ],
    low: [
      'Might have something. I will watch.',
      'There is a trace of what I need in there.',
      'Possibly useful. Depends on the price.',
    ],
    medium: [
      'Good. I can feel it from here. I want it.',
      'This could push me closer. I am bidding.',
      'The qi density alone makes it worth pursuing.',
    ],
    high: [
      'This is what I came here for. Nobody else touches it.',
      'I have been hunting for this. The cost does not matter.',
      'Everything I have has gone toward advancement. This goes on the pile.',
      'Mine. I will not explain myself twice.',
    ],
  },
  bowOut: [
    'There will be other auctions. There is always another chance.',
    'I know my limits. The breakthrough comes another way.',
    'Pulled. I refuse to bankrupt myself when I am this close.',
    'Fine. But I will remember who took this from me.',
  ],
  bid: [
    'I ate a mountain to get where I am. A bidding war is nothing.',
    'Every stone I spend brings me closer to the next realm. Worth it.',
    'The Fifth Elder of the Nine Mountains does not back down from what she needs.',
    'I have waited years for an item like this. Your wallet is not my concern.',
    'Keep raising. I will match you until one of us breaks.',
  ],
};
