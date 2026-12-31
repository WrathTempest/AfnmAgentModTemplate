import { Quest } from '../../../types/quest';
import { GameEvent, TriggeredEvent } from '../../../types/event';
import {
  gateOfSlaughterName,
  mausoleumGateName,
  shenHendaCityName,
} from '../../locations/locationNames';
import { genericOldMan5 } from '../../characters/genericOldMan5';
import { sublimeTutorialResonanceRecipe } from '../../items/recipes/misc/sublimeTutorialRecipes';
import {
  spiritualResonanceCompleted,
  pathOfSublimeCraftingComplete,
} from '../pathOfSublimeCrafting';

export const spiritualResonanceQuestGiven = 'spiritualResonanceQuestGiven';

export const spiritualResonanceQuest: Quest = {
  name: 'Ringing Resonance',
  description:
    'An elderly cultivator in Shen Henda has set you a test. Master Spiritual Resonance, the harmony of unwavering commitment, and craft something sublime with it.',
  category: 'side',
  steps: [
    // 1. Lore
    {
      kind: 'event',
      hint: 'Return to the elderly cultivator in Shen Henda City.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'text',
            text: 'You find the old cultivator where you left him, seated on the same worn step, striking a small iron chime with a stick at a slow, even beat. The note repeats without a break in its rhythm, each strike landing exactly where the last one did.',
          },
          {
            kind: 'speech',
            character: genericOldMan5.name,
            pose: 'examining',
            nameOverride: 'Chen Shouren',
            text: `He does not look up from the chime. "Most crafters flit. A little of this, a touch of that, proud of how many tricks they own." The stick falls again, the same clean note. "<itm>Spiritual Resonance</itm> is the opposite of flitting. You pick one action, and you stay."`,
          },
          {
            kind: 'speech',
            character: genericOldMan5.name,
            pose: 'pointing',
            nameOverride: 'Chen Shouren',
            text: `"Repeat the same action and it deepens. Each time you return to it, the resonance builds on itself and gives more than the last. Stay long enough and a single humble action outshines any clever scramble."`,
          },
          {
            kind: 'speech',
            character: genericOldMan5.name,
            nameOverride: 'Chen Shouren',
            text: `Now the stick stills, and he finally turns his eyes on you. "But waver, switch to another action, and the resonance breaks. You slip back a step, and lose some footing besides. To settle into a new action you must choose it twice over, commit to it in earnest, before it will resonate at all."`,
          },
          {
            kind: 'speech',
            character: genericOldMan5.name,
            pose: 'examining',
            nameOverride: 'Chen Shouren',
            text: `He turns the stick over once in his fingers. "That is the whole of it. Commitment, and the patience to hold it. Show me you understand. Craft, and let one action carry you all the way to the sublime."`,
          },
        ],
      },
    },
    // 2. Practice craft
    {
      kind: 'event',
      hint: 'Craft a sublime item using the Spiritual Resonance harmony.',
      completionCondition: spiritualResonanceCompleted,
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'speech',
            character: genericOldMan5.name,
            nameOverride: 'Chen Shouren',
            text: `"One action. Hold to it. Let the resonance carry you past perfect." He nods you toward a low crate at the foot of the step, a crafter's tools and materials laid out across it, the slow beat of his chime keeping time as you work.`,
          },
          {
            kind: 'crafting',
            recipe: sublimeTutorialResonanceRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 7,
            forceSublimeCrafting: true,
            sublime: [
              {
                kind: 'speech',
                character: genericOldMan5.name,
                pose: 'examining',
                nameOverride: 'Chen Shouren',
                text: `The old cultivator lets the chime fall silent and studies the piece in your hands, then dips his head. "You held to it. No flinching, no wandering, and the resonance held all the way through. Few pass this test on the first sitting. Spiritual Resonance is yours."`,
              },
              {
                kind: 'flag',
                flag: spiritualResonanceCompleted,
                value: '1',
                global: true,
              },
              {
                kind: 'text',
                text: 'You learn the <gold>Spiritual Resonance</gold> harmony.',
              },
              {
                kind: 'speech',
                character: genericOldMan5.name,
                nameOverride: 'Chen Shouren',
                text: `He takes up the slow beat of his chime once more. "Carry it well. Commitment is the easiest thing to speak of and the hardest to keep."`,
              },
            ],
            perfect: [
              {
                kind: 'speech',
                character: genericOldMan5.name,
                nameOverride: 'Chen Shouren',
                text: `The old cultivator's beat does not falter. "Perfect, and scattered. You spread yourself across too many actions and none of them ever sang. Choose one, stay with it, and try again."`,
              },
            ],
            basic: [
              {
                kind: 'speech',
                character: genericOldMan5.name,
                nameOverride: 'Chen Shouren',
                text: `The old cultivator shakes his head slowly. "You wavered, and the resonance broke each time you did. Hold to a single action and try again."`,
              },
            ],
            failed: [
              {
                kind: 'speech',
                character: genericOldMan5.name,
                nameOverride: 'Chen Shouren',
                text: `The old cultivator's beat carries on, steady. "You switched, and switched again, until nothing held. Patience. Pick one action and stay with it. Try again."`,
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};

const spiritualResonanceUnlockEvent: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: 'A slow, steady note draws you off the main thoroughfare and into a quiet side street. An old cultivator sits on a worn step, striking a small iron chime with a stick, over and over, each strike landing on exactly the same spot. He has clearly been at it a long while, and shows no sign of stopping.',
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      nameOverride: 'Chen Shouren',
      text: `He speaks without breaking his rhythm. "You have the callused hands of a crafter, and you slowed to listen. Good. Most hurry past." The stick falls again, the same clean note. "Do you know why one note, struck a thousand times, carries further than a thousand different ones?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Commitment."`,
          children: [
            {
              kind: 'speech',
              character: genericOldMan5.name,
              pose: 'smiling',
              nameOverride: 'Chen Shouren',
              text: `A dry smile creases his face. "A crafter who already knows the shape of the answer. Then you are worth my time."`,
            },
          ],
        },
        {
          text: `"Tell me."`,
          children: [
            {
              kind: 'speech',
              character: genericOldMan5.name,
              pose: 'shrugging',
              nameOverride: 'Chen Shouren',
              text: `"Because it does not waver. That is the whole secret, and most never learn it. Perhaps you will."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      nameOverride: 'Chen Shouren',
      text: `"There is a harmony built on exactly this, one your forge kin call <itm>Spiritual Resonance</itm>. I will teach it to you, if you can prove you have the patience for it. Come find me here when you are ready to be tested."`,
    },
    {
      kind: 'quest',
      quest: spiritualResonanceQuest.name,
    },
    {
      kind: 'flag',
      flag: spiritualResonanceQuestGiven,
      value: '1',
      global: true,
    },
  ],
};

export const spiritualResonanceUnlockTrigger: TriggeredEvent = {
  event: spiritualResonanceUnlockEvent,
  name: 'spiritualResonanceUnlock',
  trigger: `${pathOfSublimeCraftingComplete} == 1 && ${spiritualResonanceQuestGiven} == 0`,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName, gateOfSlaughterName],
  triggerChance: 0.3,
};
