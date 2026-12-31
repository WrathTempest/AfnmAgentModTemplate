import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import {
  auctionAbilityList,
  auctionBid,
  auctionCurrentDesire,
  auctionCurrentItem,
  auctionCurrentPower,
  auctionSkip,
} from './tutorialIds';

export const auctionTutorial: Tutorial = {
  name: 'auctionTutorial',
  autoStart: true,
  contexts: [tutorialContexts.auction],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is the Chenmai Auction. Here you will compete against a number of other bidders to purchase the wide array of rare items the auction has put up for sale.',
    },
    {
      kind: 'describe',
      elementId: auctionCurrentItem,
      description:
        'This is the item currently up for bidding, and the price it will sell for. Each time you or any other attendee bids, this price will increase.',
    },
    {
      kind: 'describe',
      elementId: auctionCurrentDesire,
      description:
        'Here you can see an attendees desire for the current item. The lower this desire is, the greater the chance they will drop out of the bidding (displayed by the percentage on the right). This desire is decreased with every bid made, and by Auction Abilities. When all other bidders have dropped out, you will win the item.',
    },
    {
      kind: 'describe',
      elementId: auctionSkip,
      description:
        'You can drop out of the bidding for the current item by clicking Skip. This will allow the other attendees to bid amongst themselves until someone wins the item.',
    },
    {
      kind: 'describe',
      elementId: auctionBid,
      description:
        'If you have enough Spirit Stones, you can bid on the item. The amount this will raise the current price by is displayed within the button. Each time you bid, you will gain 1 Bid Power.',
    },
    {
      kind: 'describe',
      elementId: auctionCurrentPower,
      description:
        'This is your current Bid Power. Each time you bid, and if you win an item, you will gain Bid Power. This power can be expended to use Auction Abilities, that manipulate the auction in your favour.',
    },
    {
      kind: 'describe',
      elementId: auctionAbilityList,
      description:
        'These are your currently unlocked Auction Abilities. Each one has a Bid Power cost, optional other buff costs, and a number of effects. Hover over each to see a description of what they do. The power of your auction abilities scales with your charisma.',
    },
    {
      kind: 'general',
      description:
        'The auction opens every year, and its stock regularly changes. Use your funds and your abilities to dominate the opposition and gather the items that can push you to the position of the strongest.',
    },
  ],
};
