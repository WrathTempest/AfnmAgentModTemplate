import { GameEvent, TriggeredEvent } from '../../types/event';
import { yufuChen, yufuChenUnlocked } from '../characters/yufuChen';
import { boilingBreathPillRecipe } from '../items/recipes/misc/boilingBreathPillRecipe';
import { crystalShoreName } from '../locations/locationNames';
import { feitengResistanceQuest } from '../quests/feitengResistanceQuest';
import { feitengLakeResistanceUnlocked } from '../quests/questFlags';

const crystalShoreEnterEvent: GameEvent = {
  location: crystalShoreName,
  steps: [
    {
      kind: 'text',
      text: "You're striding towards the edge of the bubbling lake, the heat rising with each step, when a voice calls out to you.",
    },
    {
      kind: 'speech',
      character: yufuChen.name,
      pose: 'stern',
      text: `"I wouldn't do that, if I were you. That is, unless you have a death wish, of course."`,
    },
    {
      kind: 'text',
      text: 'Turning back, you find an old, wizened woman walking towards you, a rod and bait held in her hands. Her face and skin are entirely hairless, the skin that would normally be concealed beneath shining in the light of the sun.',
    },
    {
      kind: 'speech',
      character: yufuChen.name,
      pose: 'thoughtful',
      text: `"Unless you've accustomed your body to the waters, you'll die if you step within. But do not worry, it's a simple task, especially for one of the Nine Mountain Sect like you. Come, I'll tell you more in my cabin."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Why are you helping me?"`,
          children: [
            {
              kind: 'speech',
              character: yufuChen.name,
              pose: 'smiling',
              text: `She waves a hand at the lake and smiles. "These waters are large enough for everyone, and the more people we have out there the safer we will all be. Any of the fishers that work these waters would do the same. Now come, follow me."`,
            },
          ],
        },
        {
          text: 'Follow her',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'She leads you to a wooden cabin, with a number of boxes of fishing tackle haphazardly stacked outside. Pulling the door open, you enter the small home. The interior is sparse, with a meditation mat in the corner, a small washbasin to its side, and the rest of the available space taken up by shelves of an eclectic assortment of items.',
    },
    {
      kind: 'speech',
      character: yufuChen.name,
      pose: 'thoughtful',
      text: `"Where are those recipes..." She mutters to herself as she rummages through the mess, before finally emerging with a pile of scrolls. "We all take efforts to make copies of the recipe whenever we can, to let others begin the process of entering the lake, so here is one for you."`,
    },
    {
      kind: 'addItem',
      item: { name: boilingBreathPillRecipe.name },
      amount: '1',
    },
    {
      kind: 'speech',
      character: yufuChen.name,
      pose: 'pointing',
      text: `"Craft one of those, and take it to the bubbling pool at the far end of this beach. There you can immerse yourself until the limits of your endurance. Let your body recover, then repeat until you can dive to the pool's bottom. Once you can manage that, you can withstand the lake itself."`,
    },
    {
      kind: 'quest',
      quest: feitengResistanceQuest.name,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"How can I repay you?"`,
          children: [
            {
              kind: 'speech',
              character: yufuChen.name,
              text: `"Simply help us cull the dangerous beasts that make the lake their home, aid any other fishers who may be in trouble, and teach anyone new to the lake that same that I just taught you. That is the Feiteng creed we all live by."`,
            },
          ],
        },
        {
          text: `"Thank you"`,
          children: [],
        },
      ],
    },
    {
      kind: 'flag',
      flag: feitengLakeResistanceUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'flag',
      flag: yufuChenUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'crystalShoreEnter',
    },
    {
      kind: 'speech',
      character: yufuChen.name,
      pose: 'smiling',
      text: `"Take care of yourself out on the lake, I do not want to be fishing up your corpse. So long."`,
    },
  ],
};

export const crystalShoreEnterEventTrigger: TriggeredEvent = {
  event: crystalShoreEnterEvent,
  name: 'crystalShoreEnterEvent',
  trigger: '1',
  screens: ['location'],
  locations: [crystalShoreName],
};
