import { GameEvent, TriggeredEvent } from '../../../types/event';
import { Quest } from '../../../types/quest';
import { genericWoman7 } from '../../characters/genericWoman7';
import { sublimeTutorialCaptivatingCadenceRecipe } from '../../items/recipes/misc/sublimeTutorialRecipes';
import { jiaoRestStopName } from '../../locations/locationNames';
import {
  captivatingCadenceCompleted,
  pathOfSublimeCraftingComplete,
} from '../pathOfSublimeCrafting';
import { getExpectedCharisma } from '../../../util/getExpectedCharisma';

export const captivatingCadenceQuestGiven = 'captivatingCadenceQuestGiven';

const songstressName = 'Liang Yue';

export const captivatingCadenceCharismaRequirement = getExpectedCharisma('qiCondensation') * 2;

export const canDiscoverCaptivatingCadence = (
  flags: Record<string, number>,
  charisma: number,
): boolean =>
  flags[pathOfSublimeCraftingComplete] === 1 &&
  charisma >= captivatingCadenceCharismaRequirement &&
  flags[captivatingCadenceQuestGiven] !== 1 &&
  flags[captivatingCadenceCompleted] !== 1;

export const captivatingCadenceQuest: Quest = {
  name: 'A Captivating Cadence',
  description:
    'Liang Yue offered to teach you a crafting style in exchange for a future favour. She is waiting at Jiao Rest Stop.',
  category: 'side',
  steps: [
    {
      kind: 'event',
      hint: 'Find Liang Yue at Jiao Rest Stop.',
      event: {
        location: jiaoRestStopName,
        steps: [
          {
            kind: 'text',
            text: 'The Jiao Rest Stop is crowded when you arrive. Wagons stand in long rows through the caravan yard while porters carry crates between them, calling for space over the rattle of wheels and harness. You pass beneath awnings thick with road dust until you spot a strip of red canvas near the stables.',
          },
          {
            kind: 'text',
            text: "Liang Yue's wagon stands at the end of the row. You recognise the four jade chimes hanging beside its lowered tailboard. She has set a workbench beneath the awning, with a small cauldron held inside a bronze collar and a lump of deep copper beside an empty key mould. Liang Yue looks up from the collar as you approach and raises her striker in greeting.",
          },
          {
            kind: 'speech',
            character: genericWoman7.name,
            pose: 'smiling',
            nameOverride: songstressName,
            text: `"You came." Liang Yue sets her striker across the bench. "One lesson for one favour. I won't ask for anything that puts you in danger. Do we have a bargain?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"We do."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericWoman7.name,
            nameOverride: songstressName,
            text: `"The art is called <itm>Captivating Cadence</itm>. And it is simple in its elegance." Liang Yue closes the bronze collar around the cauldron and strikes two different chimes, the notes ringing out in a melodic harmony. "It thrives on variety, and has just the one rule. Never repeat an action type twice in a row."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"And if I do repeat one?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericWoman7.name,
            pose: 'pointing',
            nameOverride: songstressName,
            text: `Liang Yue strikes the second chime again. Its clear note breaks into a flat clack, the melody shattered. "The chain breaks, and your craft suffers." She turns the cauldron towards you and sets the deep copper beside it. "Think you can give it a go?"`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Craft a sublime item using the Captivating Cadence harmony.',
      completionCondition: captivatingCadenceCompleted,
      event: {
        location: jiaoRestStopName,
        steps: [
          {
            kind: 'speech',
            character: genericWoman7.name,
            nameOverride: songstressName,
            text: `Liang Yue fastens the bronze collar around your cauldron and places the deep copper beside the key mould. "Remember, always use a different category from the last action. Do not repeat yourself."`,
          },
          {
            kind: 'crafting',
            recipe: sublimeTutorialCaptivatingCadenceRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 7,
            forceSublimeCrafting: true,
            sublime: [
              {
                kind: 'text',
                text: 'The molten copper fills every tooth of the mould. When you lift the key free, its edges are clean and the round bow catches the light without a ripple in its surface.',
              },
              {
                kind: 'speech',
                character: genericWoman7.name,
                pose: 'examining',
                nameOverride: songstressName,
                text: `Liang Yue checks each tooth before handing the key back to you. "Sublime. Take the collar off." She turns it over and points to the first channel cut into the bronze. "Now form it yourself. Start here."`,
              },
              {
                kind: 'text',
                text: 'Liang Yue takes you through the formation one channel at a time. You copy each line around your cauldron and repeat the work until the pattern holds without the bronze collar.',
              },
              {
                kind: 'flag',
                flag: captivatingCadenceCompleted,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'captivatingCadenceUnlocked',
              },
              {
                kind: 'text',
                text: 'You learn the <gold>Captivating Cadence</gold> harmony.',
              },
              {
                kind: 'speech',
                character: genericWoman7.name,
                nameOverride: songstressName,
                text: `Liang Yue packs the collar and chimes into a wooden case. "You have your lesson, and I have your word. I will find you when I need the favour."`,
              },
            ],
            perfect: [
              {
                kind: 'speech',
                character: genericWoman7.name,
                pose: 'examining',
                nameOverride: songstressName,
                text: `Liang Yue tries the key in a small lock on her bench, turns it once, then hands it back. "Perfect, but I asked for sublime. Melt it down and begin again."`,
              },
            ],
            basic: [
              {
                kind: 'speech',
                character: genericWoman7.name,
                pose: 'examining',
                nameOverride: songstressName,
                text: `Liang Yue catches one crooked tooth with her thumbnail. "This tooth is crooked. Melt it down."`,
              },
            ],
            failed: [
              {
                kind: 'speech',
                character: genericWoman7.name,
                pose: 'offering',
                nameOverride: songstressName,
                text: `The copper cools before it reaches the last tooth. Liang Yue passes you a pair of tongs. "Clear the mould. I will reset the formation."`,
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};

export const createCaptivatingCadenceUnlockEvent = (location: string): GameEvent => ({
  location,
  steps: [
    {
      kind: 'text',
      text: 'You have taken only a few steps into the market when the space ahead begins to open. A porter lowers his bundle and moves aside. Two cultivators break off their argument as you approach. Merchants lean across their counters with lacquered boxes, spirit fruit, and polished artefacts held out for your attention. By the time you reach the caravan stalls, a clear path runs through the crowd behind you.',
    },
    {
      kind: 'text',
      text: 'A woman seated beneath the red awning of a caravan wagon watches the crowd move around you. Four jade chimes hang from a rack at her side. When you draw level with the wagon, she raises a hand and gestures to you, a wash of qi flowing from her palm. She is evidently a cultivator, but her robes are plain and her hair is tied back in a simple braid.',
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      pose: 'smiling',
      nameOverride: songstressName,
      text: `"You sure are a head-turner, dressed like that." She nods towards the cleared lane when you approach. "I would bet every market clears a path for you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Can I help you?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      nameOverride: songstressName,
      text: `"Yes, but more importantly I can help <i>you</i>. I know something that would be of interest to you. An art of crafting someone of your..." she looks you up and down, "talents would be quite suited for."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's the price?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      pose: 'laughing',
      nameOverride: songstressName,
      text: `She laughs. "Nothing much to one such as yourself. Merely a favour, to be called in the future. I can sense you will rise far, and I would like to be able to say I helped you along the way. I promise, nothing that would bring you harm."`,
    },
    {
      kind: 'quest',
      quest: captivatingCadenceQuest.name,
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      pose: 'smiling',
      nameOverride: songstressName,
      text: `"Come find me in the Jiao Rest Stop when you are ready to learn. I'll be waiting."`,
    },
    {
      kind: 'flag',
      flag: captivatingCadenceQuestGiven,
      value: '1',
      global: true,
    },
  ],
});

export const captivatingCadenceUnlockTrigger: TriggeredEvent = {
  event: createCaptivatingCadenceUnlockEvent(''),
  name: 'captivatingCadenceUnlock',
  trigger: `${pathOfSublimeCraftingComplete} == 1 && charisma >= ${captivatingCadenceCharismaRequirement} && ${captivatingCadenceQuestGiven} == 0 && ${captivatingCadenceCompleted} == 0`,
  screens: ['market'],
};
