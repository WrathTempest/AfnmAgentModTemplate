import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { shenHendaCityStreetName } from '../../locations/locationNames';
import { carefulInvestmentUnlocked } from '../../flags/auctionFlags';
import { haggardNobleOfferMade } from '../../characters/haggardNoble';
import { shenHendaArrivalMonth } from '../../flags/monthFlags';
import { genericMaleCultivator3 } from '../../characters/genericMaleCultivator3';
import { genericOldMan5 } from '../../characters/genericOldMan5';

const carefulInvestmentUnlockEvent: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: 'As you navigate the bustling market street, you notice a small crowd gathered around a street vendor. Unlike the energetic hawkers shouting their wares, this merchant sits calmly behind a modest stall of jade ornaments.',
    },
    {
      kind: 'text',
      text: `A well-dressed cultivator is attempting to haggle aggressively, but the vendor simply shakes his head after each offer, his expression serene.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'angry',
      text: `"Your price is absurd!" the cultivator snaps. "I could get this elsewhere for half!"`,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      text: `The vendor's reply is soft but firm. "Then you should do so, honored customer. I know what my work is worth. I will not diminish its value by accepting less, nor will I inflate it by creating false scarcity. The price is fair, take it or leave it."`,
    },
    {
      kind: 'text',
      text: 'The cultivator storms off. The vendor returns to polishing his jade.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"That was quite the scene. You didn't seem concerned about losing the sale."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      pose: 'smiling',
      text: `He glances up, a faint smile on his weathered face. "Desperation breeds poor decisions. In my youth, I chased every potential buyer, lowered prices when pressured, raised them when I sensed weakness. I made sales, yes, but I never made profit."`,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      text: `"The secret," he continues, setting down his polishing cloth, "is knowing when to hold firm and when to step back. In any exchange, market, auction, or negotiation, the moment you appear too eager you've already lost."`,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      pose: 'examining',
      text: `He picks up a piece of jade, turning it in the light. "An investment made in haste often costs more than it's worth. But one made with care, with patience, with restraint... that is an investment that does not diminish you."`,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      text: `He sets the jade down and returns to his work. "Now, if you'll excuse me. I have pieces to finish."`,
    },
    {
      kind: 'unlockAuctionTechnique',
      ability: carefulInvestmentUnlocked,
    },
    {
      kind: 'text',
      text: `The auction hall comes to mind as you walk away. You have seen cultivators drive prices past reason, each frantic bid feeding the next until the winner pays twice what the item was worth. The vendor's word for it was desperation.`,
    },
    {
      kind: 'flag',
      flag: carefulInvestmentUnlocked,
      value: '1',
      global: true,
    },
  ],
};

export const carefulInvestmentUnlockTrigger: TriggeredEvent = {
  event: carefulInvestmentUnlockEvent,
  name: 'carefulInvestmentUnlockTrigger',
  trigger: `(${flag(haggardNobleOfferMade)} == 1) && (month - ${shenHendaArrivalMonth}) > 46 && (${flag(carefulInvestmentUnlocked)} != 1)`,
  locations: [shenHendaCityStreetName],
  screens: ['location'],
  triggerChance: 0.25,
};
