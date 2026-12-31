import { Quest } from '../../types/quest';
import { firstMountainName } from '../locations/locationNames';
import { forgeSpiritName } from '../characters/characterNames';
import { sublimeTutorialFormlessRecipe } from '../items/recipes/misc/sublimeTutorialRecipes';

// Quest flags
export const pathOfSublimeCraftingComplete = 'pathOfSublimeCraftingComplete';
export const forgeWorksCompleted = 'forgeWorksCompleted';
export const alchemicalArtsCompleted = 'alchemicalArtsCompleted';
export const inscribedPatternsCompleted = 'inscribedPatternsCompleted';
export const spiritualResonanceCompleted = 'spiritualResonanceCompleted';
export const enhancingEchoCompleted = 'enhancingEchoCompleted';
export const eccentricDecreeCompleted = 'eccentricDecreeCompleted';
export const captivatingCadenceCompleted = 'captivatingCadenceCompleted';

export const pathOfSublimeCrafting: Quest = {
  name: 'The Path of Sublime Crafting',
  description:
    'The Forge Spirit has offered to teach you the first step of the sublime path, the Formless Way. Prove that your own crafting can be pushed past perfection into something greater.',
  category: 'main',
  steps: [
    // 1. Introduction + Formless Way lore
    {
      kind: 'event',
      hint: 'Speak to the Forge Spirit to begin your training.',
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'speech',
            character: forgeSpiritName,
            pose: 'smiling',
            text: `"You came back. Good." The Forge Spirit drifts down from the rafters and settles across the bench from you. "Tell me, when you finish a perfect craft, do you ever feel like there's another rung on the ladder, just out of reach?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Yes. Perfect never feels like the end."`,
                children: [
                  {
                    kind: 'speech',
                    character: forgeSpiritName,
                    text: `"Because it isn't. Perfect is where most crafters stop. Forgelord called it the floor of the real work."`,
                  },
                ],
              },
              {
                text: `"No. Perfect is perfect."`,
                children: [
                  {
                    kind: 'speech',
                    character: forgeSpiritName,
                    pose: 'thoughtful',
                    text: `"That's what I told Forgelord too, once. He handed me a blade I couldn't have matched in ten lifetimes. I stopped arguing after that."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: forgeSpiritName,
            pose: 'thoughtful',
            text: `"Beyond perfect lies the sublime. A sublime craft holds a <itm>harmony augment</itm>, a chosen character stamped into the item at the forge that lifts it past anything a normal craft can reach. There are myriad ways to reach it."`,
          },
          {
            kind: 'speech',
            character: forgeSpiritName,
            text: `"Each one asks you to change how you craft, to move a certain way, and each one rewards you for it. Finding new paths to impress a harmony has been a research for countless years. I'm sure with careful exploration you can find masters all over the world to teach you the arts."`,
          },
          {
            kind: 'speech',
            character: forgeSpiritName,
            pose: 'smiling',
            text: `"But, I will teach you the one I know, the <itm>Formless Way</itm>. It's the oldest, the simplest, but just as powerful as the rest. No new steps, no new tricks. You craft exactly as you always have, using every technique you already know."`,
          },
          {
            kind: 'speech',
            character: forgeSpiritName,
            text: `"The catch is the standard. The Formless Way demands far more completion and far tighter perfection than any craft you've attempted. You reach the sublime by dragging your own craft up there through sheer will, with no discipline to lean on. Master this, and every other path will come easier."`,
          },
          {
            kind: 'speech',
            character: forgeSpiritName,
            pose: 'pointing',
            text: `"Enough talk. I've laid out materials on the bench. Craft with everything you have, and don't ease off until the work is sublime."`,
          },
        ],
      },
    },
    // 2. Practice craft with the Formless Way
    {
      kind: 'event',
      hint: 'Craft a sublime item using the Formless Way.',
      completionCondition: pathOfSublimeCraftingComplete,
      event: {
        location: firstMountainName,
        steps: [
          {
            kind: 'speech',
            character: forgeSpiritName,
            text: `"The bench is yours. Push past perfect, all the way to sublime. Nothing less proves the Formless Way."`,
          },
          {
            kind: 'crafting',
            recipe: sublimeTutorialFormlessRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 7,
            forceSublimeCrafting: true,
            sublime: [
              {
                kind: 'speech',
                character: forgeSpiritName,
                pose: 'examining',
                text: `The Forge Spirit darts around the finished piece, its mask dipping close to inspect each edge before the spirit turns it over. The spirit shoots its spectral hand into the air as a low light kindles at the piece's core. "There! You felt it, right at the end, when the work stopped being merely perfect? That is the sublime, and you reached it on your own terms."`,
              },
              {
                kind: 'flag',
                flag: pathOfSublimeCraftingComplete,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'sublimeCraftingUnlocked',
              },
              {
                kind: 'text',
                text: 'You learn the <gold>Formless Way</gold> harmony.',
              },
              {
                kind: 'speech',
                character: forgeSpiritName,
                text: `"From here on, every craft you begin will offer you the choice: normal, or sublime. The Formless Way is always open to you now, at its steep price. Now go, and make wonders."`,
              },
            ],
            perfect: [
              {
                kind: 'speech',
                character: forgeSpiritName,
                pose: 'examining',
                text: `The Forge Spirit sets the piece down. "Perfect. Clean, careful, and not enough. The Formless Way begins where perfect ends. Reach further and try again."`,
              },
            ],
            basic: [
              {
                kind: 'speech',
                character: forgeSpiritName,
                pose: 'examining',
                text: `The Forge Spirit sets the piece down. "Sound work, but a long way short of sublime. Don't ease off partway. Push the craft all the way up and try again."`,
              },
            ],
            failed: [
              {
                kind: 'speech',
                character: forgeSpiritName,
                pose: 'examining',
                text: `The Forge Spirit gathers up the ruined materials. "The Formless Way is punishing, and it punished you. Steady your hands, hold your standard, and try again."`,
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};
