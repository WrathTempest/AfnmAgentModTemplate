import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { scenicTavernName } from '../../locations/locationNames';
import { riskyGambleUnlocked } from '../../flags/auctionFlags';
import { shenHendaShiaoGianConflictMonth } from '../../flags/monthFlags';
import { cloakOfShadows1 } from '../../quests/questFlags';
import { genericMan } from '../../characters/genericMan';

const riskyGambleUnlockEvent: GameEvent = {
  location: scenicTavernName,
  steps: [
    {
      kind: 'text',
      text: `The tavern's back room buzzes with energy. A dice game is underway, and one player in particular commands attention, a merchant with wild eyes and wilder bets.`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'shouting',
      text: `"Double or nothing!" he declares, shoving his entire stack of spirit stones forward. The other players exchange uncertain glances.`,
    },
    {
      kind: 'text',
      text: `The dice tumble. The merchant wins. The crowd erupts.`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'laughing',
      text: `He laughs, scooping up his winnings. "This is how fortunes are made, my friends! Not through timid nibbles, but bold bites!"`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'smiling',
      text: `He notices you watching and grins. "You have the look of someone who plays it safe. Tell me, how much have you won by being cautious?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Not much, but I haven't lost much either."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'laughing',
      text: `"Exactly!" He slaps the table. "Playing it safe means standing still while fortunes flow past you. I've watched countless cultivators protect their little hoards, never risking, never growing. Where are they now? Still counting the same spirit stones decades later."`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      text: `He leans in, voice dropping. "True risk requires calculation. Everyone at an auction hesitates when the price climbs. They imagine the stones slipping away. But if you know the prize will return double what you spend, why hesitate at all?"`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'smug',
      text: `He taps his temple. "Commit fully when opportunity appears. One decisive bid on a rare artifact can reshape your cultivation path. Miss it by being cautious, and someone else claims the advantage while you stand empty-handed."`,
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'smiling',
      text: `He stands, pocketing his winnings. "Fortune favors the bold, cultivator. The question is, are you bold enough to seize it?"`,
    },
    {
      kind: 'text',
      text: `Without waiting for an answer, he strides toward the tavern's main room, already calling for another round of drinks to celebrate his victory.`,
    },
    {
      kind: 'unlockAuctionTechnique',
      ability: riskyGambleUnlocked,
    },
    {
      kind: 'text',
      text: `His words linger long after he's gone. The auction house rewards different approaches. Sometimes conservative bidding preserves resources. Sometimes a single bold stroke wins what no amount of caution could secure.`,
    },
    {
      kind: 'flag',
      flag: riskyGambleUnlocked,
      value: '1',
      global: true,
    },
  ],
};

export const riskyGambleUnlockTrigger: TriggeredEvent = {
  event: riskyGambleUnlockEvent,
  name: 'riskyGambleUnlockTrigger',
  trigger: `((${shenHendaShiaoGianConflictMonth} > 0) || (${flag(cloakOfShadows1)} >= 1)) && (${flag(riskyGambleUnlocked)} != 1)`,
  locations: [scenicTavernName],
  screens: ['location'],
  triggerChance: 0.35,
};
