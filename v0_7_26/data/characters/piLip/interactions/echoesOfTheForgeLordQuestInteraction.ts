import { TalkCharacterInteraction } from '../../../../types/character';
import { echoesOfTheForgeLord } from '../../../quests/piLip/echoesOfTheForgelord';
import { vaultRepaired } from '../../../quests/questFlags';
import { echoesOfTheForgeLordQuestGiven, piLipName } from '../piLipFlags';

export const echoesOfTheForgeLordQuestInteraction: TalkCharacterInteraction = {
  notifyCondition: '1',
  condition: `${vaultRepaired} == 1 && ${echoesOfTheForgeLordQuestGiven} == 0`,
  event: [
    {
      kind: 'speech',
      character: piLipName,
      pose: 'serious',
      text: `"Hey, {forename}. Do you have a moment? There's something I want to look in to."`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'thoughtful',
      text: `"You found Forgelord's workshop in the wastes, didn't you? I'm not sure if I mentioned, but I spent some time there, before I came to the sect. An apprentice of sorts to Forgelord, I guess you could say. He's been gone a long time and no one seems to know what happened to him. I was hoping that place might have some hints."`,
    },
    {
      kind: 'quest',
      quest: echoesOfTheForgeLord.name,
    },
    {
      kind: 'flag',
      flag: echoesOfTheForgeLordQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'shrugging',
      text: `"No pressure, of course. After this many years, another couple won't make a difference after all."`,
    },
  ],
};
