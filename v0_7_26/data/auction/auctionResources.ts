import { AuctionResource } from '../../types/auction';

import bigSpenderIcon from '../../assets/techniques/auction/bigSpender.png';
import carefulInvestmentIcon from '../../assets/techniques/auction/carefulInvestment.png';
import marketKnowledgeIcon from '../../assets/techniques/auction/marketKnowledge.png';
import riskyGambleIcon from '../../assets/techniques/auction/riskyGamble.png';

export const bigSpender: AuctionResource = {
  name: 'Big Spender',
  tooltip:
    'Gain <num>1</num> for each item you win. Consumed by certain abilities that manipulate the other attendees.',
  icon: bigSpenderIcon,
  colour: 'goldenrod',
};

export const riskyGambleResource: AuctionResource = {
  name: 'Risky Gamble',
  tooltip:
    'If you win the bidding for the current item, gain <num>4</num> <name>Big Spender</name>.',
  icon: riskyGambleIcon,
  degeneration: 'item',
  colour: 'orange',
};

export const carefulInvestmentResource: AuctionResource = {
  name: 'Careful Investment',
  tooltip: 'Your next bid does not increase the item price.',
  icon: carefulInvestmentIcon,
  degeneration: 'bid',
  bidMult: 0,
  colour: 'peru',
};

export const marketKnowledge: AuctionResource = {
  name: 'Market Knowledge',
  tooltip: 'Whilst you have this, item cost increase from bids is halved.',
  icon: marketKnowledgeIcon,
  degeneration: 'bid',
  bidMult: 0.5,
  colour: 'greenyellow',
};

export const auctionResources: AuctionResource[] = [
  bigSpender,
  riskyGambleResource,
  carefulInvestmentResource,
  marketKnowledge,
];

export const auctionResourceMap: Record<string, AuctionResource> = auctionResources.reduce(
  function (map, obj) {
    map[obj.name] = obj;
    return map;
  },
  {},
);
