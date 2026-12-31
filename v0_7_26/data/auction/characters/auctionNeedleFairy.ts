import image from '../../../assets/npc/needleFairy.png';
import { AuctionCharacter } from '../../../types/auction';
import { needleFairyDisappearedFlag } from '../../quests/needleFairysDisappearance/questFlags';

/** The Needle Fairy, Second Elder of the Nine Mountain Sect. Life Flourishing tier.
 *  Only attends if she has not disappeared. */
export const auctionNeedleFairy: AuctionCharacter = {
  name: 'Needle Fairy',
  allegiance: 'Nine Mountains',
  image: image,
  condition: `${needleFairyDisappearedFlag} == 0`,
  funds: {
    min: 20,
    max: 35,
  },
  maxSpend: 0.95,
  minSpend: 0.2,
  opener: {
    none: [
      'The weave is wrong. Useless.',
      'I could not stitch a single thread with that.',
      'Crude. Whoever made this had no eye for texture.',
      'Nothing for me.',
    ],
    low: [
      'Interesting fibre structure. Possibly.',
      'The material has a certain quality to it.',
      'I could work with the threads, at least.',
    ],
    medium: [
      'Oh, the grain on this is lovely. I want it.',
      'My girls would adore something woven from this.',
      'This is exactly the kind of thing I have been searching the markets for.',
    ],
    high: [
      'Do you have any idea what I could create from this? I must have it.',
      'The qi conductivity alone is extraordinary. It is mine.',
      'I have not seen material of this quality since I was young. Nobody else touch it.',
      'The Second Mountain needs this. I need this. The price does not matter.',
    ],
  },
  bowOut: [
    'Fine. I will spin something better from scratch.',
    'At that price I would rather grow the fibres myself. It only takes a decade.',
    'Someone else can have it. I will remember the texture and replicate it.',
    'Pulled. The inspiration was worth the trip, at least.',
  ],
  bid: [
    'I have spent centuries perfecting my craft. Do you think a few spirit stones will stop me?',
    'Everything I buy becomes something greater. That is why I keep bidding.',
    'My creations have clothed elders and sect masters. I know what good material costs.',
    'The Needle Fairy does not walk away from rare material. Ask anyone.',
    'I will stitch something from this that makes the price look like pocket change.',
  ],
};
