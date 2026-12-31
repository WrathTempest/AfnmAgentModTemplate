import { TalkCharacterInteraction } from '../../../../types/character';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { piLipName } from '../piLipFlags';

export const interaction1Early: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You find ${piLipName} hunched over a workbench, an eclectic assortment of materials scattered out before him. As you approach, he looks up and flashes you a smile.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Hi there, {forename}. What's up? Settling into the sect alright?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What are you up to?"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"Working on my own little project, artefacts. Amazing things, able to act and operate with their own limited minds. A true wonder of qi engineering." His eyes light up as the words spill from his lips.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"I'm trying to replicate the <itm>${bladeOfFirstMountain.name}</itm> you can buy in the Favour Exchange. Word is, Forgelord managed to craft his first one as a mere peak Body Forging cultivator. That's my goal, to replicate that feat."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'laughing',
              text: `He lets out a laugh and waves his hand. "A lofty goal, I know. But something to work towards."`,
            },
          ],
        },
        {
          text: `"Any advice on how to advance?"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'serious',
              text: `"Other than to just push yourself, not much. You need to find where your skills lie, and develop them as much as possible. I'm a crafter at heart, so I focus on what I can do here in the sect, and aim to develop my skills to their maximum. Aei Ma, on the other hand, likes to venture out and fight."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"To excel as a crafter, however, just focus on crafting a range of recipes. The more diverse your skillset is, the better you will understand the intricacies of how materials change during refinement and fusion, and the better you will become. That's what I'm focusing on."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"But don't worry too much. You'll find what works for you, and push up through the realms in no time."`,
            },
          ],
        },
        {
          text: `"Nothing for now"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Well, take care of yourself then, and I'll see you around."`,
            },
          ],
        },
      ],
    },
  ],
};
