import { Quest } from '../../../types/quest';
import { GameEvent, TriggeredEvent } from '../../../types/event';
import { shenHendaCityName } from '../../locations/locationNames';
import { eccentricLong } from '../../characters/eccentricLong';
import { longTrialThree } from '../../encounters/encounterFlags';
import { sublimeTutorialEccentricDecreeRecipe } from '../../items/recipes/misc/sublimeTutorialRecipes';
import { eccentricDecreeCompleted, pathOfSublimeCraftingComplete } from '../pathOfSublimeCrafting';

export const eccentricDecreeQuestGiven = 'eccentricDecreeQuestGiven';

export const eccentricDecreeQuest: Quest = {
  name: 'The Eccentric Decree',
  description:
    'Eccentric Long has kept his promise and returned to teach you a harmony most masters warn against. Master the Eccentric Decree, the discipline of pouring yourself into one goal at a time, and craft something sublime with it.',
  category: 'side',
  steps: [
    // 1. Lore
    {
      kind: 'event',
      hint: 'Find the furnace pagoda Eccentric Long has prepared for you in Shen Henda City.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'text',
            text: 'You find the pagoda in a quiet colonnade off the main tier, a cauldron already warm and a spread of materials laid out in neat, deliberate rows. Eccentric Long is sitting straight, with his back against a pillar, watching you approach.',
          },
          {
            kind: 'speech',
            character: eccentricLong.name,
            pose: 'smiling',
            text: `"Good, you're finally ready." He pushes off the pillar and circles the furnace once, dragging a finger along its edge. "Most harmonies preach balance. Feed a little here, tend a little there, keep the status quo. The <itm>Eccentric Decree</itm> burns that rulebook and works the opposite way."`,
          },
          {
            kind: 'speech',
            character: eccentricLong.name,
            pose: 'thoughtful',
            text: `"You bind yourself to a goal by decree and pour everything into it. Completion first. While the decree holds, every push you land on completion feeds your harmony and drives the craft on."`,
          },
          {
            kind: 'speech',
            character: eccentricLong.name,
            text: `"Spend a stroke on perfection while your decree demands completion, and the craft bites back. Your harmony bleeds, and your qi burns away with it. Chase one goal, and save the other for its turn."`,
          },
          {
            kind: 'speech',
            character: eccentricLong.name,
            pose: 'thoughtful',
            text: `He taps the side of his head. "The decree sharpens your focus toward that goal too. Set on completion, your intensity surges. Set on perfection, your control. Fulfill a decree, and the focus jumps to the other, and you throw every scrap of that fervour to your new order."`,
          },
          {
            kind: 'speech',
            character: eccentricLong.name,
            text: `"That is the whole of it. One goal, ran to the bone, then the next. Show me you've the spine for it, young one. Craft, and carry it all the way to the sublime."`,
          },
        ],
      },
    },
    // 2. Practice craft
    {
      kind: 'event',
      hint: 'Craft a sublime item using the Eccentric Decree harmony.',
      completionCondition: eccentricDecreeCompleted,
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'speech',
            character: eccentricLong.name,
            text: `He waves at the warm cauldron and steps back to give you room. "One goal at a time. Fulfill the decree, then flip and do it again. Eyes forward."`,
          },
          {
            kind: 'crafting',
            recipe: sublimeTutorialEccentricDecreeRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 7,
            forceSublimeCrafting: true,
            sublime: [
              {
                kind: 'text',
                text: 'You pour everything into completion until you feel the decree settle, fulfilled. The moment it flips, your focus swings to perfection and you drive it just as hard. The cauldron answers, and the finished piece sits heavy in your hands, completion and perfection each carried to its apex in its turn.',
              },
              {
                kind: 'speech',
                character: eccentricLong.name,
                pose: 'smiling',
                text: `Eccentric Long lifts the piece with a grin, turns it over once, and the grin deepens as he studies it. "There. You felt it flip, and you turned with it on the instant. That is the spine I have been hunting for. This Eccentric Decree has been made yours."`,
              },
              {
                kind: 'flag',
                flag: eccentricDecreeCompleted,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'eccentricDecreeUnlocked',
              },
              {
                kind: 'text',
                text: 'You learn the <gold>Eccentric Decree</gold> harmony.',
              },
              {
                kind: 'speech',
                character: eccentricLong.name,
                pose: 'smiling',
                text: `He claps you once on the shoulder, hard enough to rock you. "Carry it well, young one. When the world calls it reckless, remember this: the bold are the ones who reach the peak."`,
              },
            ],
            perfect: [
              {
                kind: 'speech',
                character: eccentricLong.name,
                text: `Eccentric Long sets the piece down and clicks his tongue. "Perfect, and <i>timid</i>. You kept defying the decree, hedging your work. The decree spits on hedging. Pick one goal and run it into the ground. Again."`,
              },
            ],
            basic: [
              {
                kind: 'speech',
                character: eccentricLong.name,
                pose: 'smiling',
                text: `Eccentric Long shakes his head, his grin growing more wry. "You split yourself between the two the whole way and half-served both. That is the sin the decree punishes hardest. Choose one, pour everything in. Again."`,
              },
            ],
            failed: [
              {
                kind: 'speech',
                character: eccentricLong.name,
                pose: 'weary',
                text: `Eccentric Long sweeps the ruined materials off the bench with his sleeve. "Too hard, too blind, and you strained the craft to breaking. Fervour, yes, but keep your foundation steady under you. Again."`,
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};

const eccentricDecreeUnlockEvent: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: 'You are crossing the upper tier of Shen Henda when the crowd ahead splits and eddies around a figure who has appeared in its midst. Eccentric Long stands with his hands folded behind his back, watching you draw closer with the same bright-eyed grin you remember from his trial.',
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      pose: 'smiling',
      text: `"I said we would meet again soon, and here you are. You have kept climbing, foundation holding firm every step of the way. Precious few manage that, truly, the young replace the old in time..."`,
    },
    {
      kind: 'text',
      text: 'He falls into step beside you as the other cultivators on the tier open a wide, careful berth around him.',
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      text: `"I promised you something more taboo, and I keep my promises. There is a harmony most masters warn you to leave well alone. They call it reckless. They are cowards." He waves the thought away with one hand. "It is the <itm>Eccentric Decree</itm>, and it suits a {man/woman} with iron in the spine."`,
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      pose: 'pointing',
      text: `"I have laid out for you a furnace pagoda, further down the tier. When you are ready to learn, I will be there ready to teach. Come quickly, this old man has waited long enough already."`,
    },
    {
      kind: 'quest',
      quest: eccentricDecreeQuest.name,
    },
    {
      kind: 'flag',
      flag: eccentricDecreeQuestGiven,
      value: '1',
      global: true,
    },
  ],
};

export const eccentricDecreeUnlockTrigger: TriggeredEvent = {
  event: eccentricDecreeUnlockEvent,
  name: 'eccentricDecreeUnlock',
  trigger: `${longTrialThree} == 1 && ${pathOfSublimeCraftingComplete} == 1 && ${eccentricDecreeQuestGiven} == 0`,
  screens: ['location'],
  locations: [shenHendaCityName],
  triggerChance: 0.3,
};
