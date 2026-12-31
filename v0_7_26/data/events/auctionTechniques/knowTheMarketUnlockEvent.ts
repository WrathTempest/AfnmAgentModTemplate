import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { shenHendaCityStreetName } from '../../locations/locationNames';
import { knowTheMarketUnlocked } from '../../flags/auctionFlags';
import { lingxiGianFriendshipUnlocked } from '../../characters/lingxiGian/lingxiGianFlags';
import { shenHendaArrivalMonth } from '../../flags/monthFlags';
import { genericWoman7 } from '../../characters/genericWoman7';

const knowTheMarketUnlockEvent: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `As you wander the market street once again, you find yourself unconsciously noting patterns. The flow of customers, the shifts in merchant pricing, the subtle manipulations. An  woman beside you chuckles, noticing your analytical gaze.`,
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      pose: 'smiling',
      text: `"First time watching the patterns?" she asks, sipping her tea. "Or are you a fellow student of the market's moods?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What patterns?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      pose: 'pointing',
      text: `She gestures to the street. "Watch. The herb seller there, see how he's arranging his best products at the front? That's because morning buyers have fresh spirit stones and clouded judgment. By afternoon, he'll swap them for cheaper stock. The early buyers will feel clever for getting the 'best' picks, unaware they paid premium prices."`,
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      text: `Her eyes gleam with sharp intelligence. "And that weapon smith? He just raised his prices. Why? Because a group of sect disciples walked by. They'll pay extra to avoid appearing poor in front of their peers."`,
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      pose: 'examining',
      text: `She takes another sip. "Markets are not about goods or gold. They're about psychology. Understand the rhythms, the pressures, the unspoken rules, and you can navigate them without being swept away."`,
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      text: `"Take auctions," she continues. "Everyone thinks the winner is who pays the most. But the real winner? The one who knows when enthusiasm peaks, when rivals are running dry, when to push and when to fade. They read the room, not just the item."`,
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      pose: 'smiling',
      text: `She stands, brushing off her robes. "The market has patterns. Learn them, and you'll spend less while gaining more. Ignore them, and you'll be another mark feeding someone else's profit."`,
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      text: `She nods to you once, then turns and melts into the flow of pedestrians, leaving you alone with your thoughts.`,
    },
    {
      kind: 'unlockAuctionTechnique',
      ability: knowTheMarketUnlocked,
    },
    {
      kind: 'text',
      text: `You find yourself seeing the market differently. Every transaction, every raised voice, every hesitation, they're all part of a larger pattern. And at the auction house, these same patterns repeat, predictable to those who know how to look.`,
    },
    {
      kind: 'flag',
      flag: knowTheMarketUnlocked,
      value: '1',
      global: true,
    },
  ],
};

export const knowTheMarketUnlockTrigger: TriggeredEvent = {
  event: knowTheMarketUnlockEvent,
  name: 'knowTheMarketUnlockTrigger',
  trigger: `((${flag(lingxiGianFriendshipUnlocked)} == 1) || (month - ${shenHendaArrivalMonth}) > 30) && (${flag(knowTheMarketUnlocked)} != 1)`,
  locations: [shenHendaCityStreetName],
  screens: ['location'],
  triggerChance: 0.2,
};
