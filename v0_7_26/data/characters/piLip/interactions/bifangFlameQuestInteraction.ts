import { TalkCharacterInteraction } from '../../../../types/character';
import { bifangFlameAcquired } from '../../../quests/flameOfCreation';
import { flameOfDiscordanceQuestGiven } from '../../../quests/flameOfDiscordance';
import { piLipBifangFlameQuest } from '../../../quests/piLip/bifangFlameQuest';
import { bifangFlameQuestGiven, piLipName } from '../piLipFlags';

export const bifangFlameQuestInteraction: TalkCharacterInteraction = {
  notifyCondition: '1',
  condition: `${bifangFlameAcquired} == 1 && ${flameOfDiscordanceQuestGiven} == 1 && ${bifangFlameQuestGiven} == 0`,
  event: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"{forename}, just the person I've been looking for. I have a request for you, if you'd be willing."`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'serious',
      text: `"I've been speaking to the Forge Spirit, and it says you have discovered the source of one of Forgelord's early flames? I was wondering if you'd be willing to acquire one for me. You'd just need to take this flame chamber, and guide it in. I will do the rest once it's returned to me."`,
    },
    {
      kind: 'quest',
      quest: piLipBifangFlameQuest.name,
    },
    {
      kind: 'flag',
      flag: bifangFlameQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"No pressure, of course. But if you do manage it, I will seriously owe you one. Good luck."`,
    },
  ],
};
