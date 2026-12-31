import { Quest } from '../../../types/quest';
import { GameEvent, TriggeredEvent } from '../../../types/event';
import { jadeSerpentSectName } from '../../locations/locationNames';
import { genericWoman8 } from '../../characters/genericWoman8';
import { sublimeTutorialEnhancingEchoRecipe } from '../../items/recipes/misc/sublimeTutorialRecipes';
import { enhancingEchoCompleted, pathOfSublimeCraftingComplete } from '../pathOfSublimeCrafting';

export const enhancingEchoQuestGiven = 'enhancingEchoQuestGiven';

const forgeMasterName = 'Bo Shuang';

export const enhancingEchoQuest: Quest = {
  name: 'The Answering Strike',
  description:
    'A forge-master of the Jade Serpent Sect has offered to teach you a harmony she works into every blade she strikes. Master Enhancing Echo, the discipline of paired actions, and craft something sublime with it.',
  category: 'side',
  steps: [
    // 1. Lore
    {
      kind: 'event',
      hint: "Return to Bo Shuang's forge in the Jade Serpent Sect.",
      event: {
        location: jadeSerpentSectName,
        steps: [
          {
            kind: 'text',
            text: 'The forge is as you left it, a long hall off the sect yard with the coals banked low at the back. Bo Shuang stands at the anvil over a glowing billet, a seam of resonance-jade bright green down its length. She sets the hammer aside and wipes her hands on her apron as you step in out of the sun.',
          },
          {
            kind: 'speech',
            character: genericWoman8.name,
            pose: 'smiling',
            nameOverride: forgeMasterName,
            text: `"Good, you came back. Stand where you can watch the anvil." She lays the billet flat and taps it once, then taps the same spot again. The jade rings, louder on the second tap. "The first blow just wakes the metal. The second, landed on the same spot, is the one that sets the shape. Twice the work out of one extra swing."`,
          },
          {
            kind: 'speech',
            character: genericWoman8.name,
            nameOverride: forgeMasterName,
            text: `She strikes a fresh spot, then swings down onto a cold length further along the billet. The jade clatters flat and the shock jumps back up her arm. "Break the pair like that and it costs you. The blow lands dead, and it throws you back a step." She shakes out her wrist.`,
          },
          {
            kind: 'speech',
            character: genericWoman8.name,
            pose: 'examining',
            nameOverride: forgeMasterName,
            text: `"So you work in twos. Whatever you do first, do it again. Match it and the second comes cheap and feeds the harmony. Jump to something new and you pay more for it and lose ground." She sets the hammer down. "Easy to say. Hard to hold to once the work speeds up. It is called <itm>Enhancing Echo</itm>."`,
          },
          {
            kind: 'speech',
            character: genericWoman8.name,
            pose: 'pointing',
            nameOverride: forgeMasterName,
            text: `She points you to a bench along the wall, a cauldron and materials already laid out. "Enough talk. Make me something sublime, and make it in pairs. I will hear it if you rush."`,
          },
        ],
      },
    },
    // 2. Practice craft
    {
      kind: 'event',
      hint: 'Craft a sublime item using the Enhancing Echo harmony.',
      completionCondition: enhancingEchoCompleted,
      event: {
        location: jadeSerpentSectName,
        steps: [
          {
            kind: 'speech',
            character: genericWoman8.name,
            nameOverride: forgeMasterName,
            text: `She sits on a stool beside the anvil, the hammer across her knees. "In pairs. Every action twice. Go."`,
          },
          {
            kind: 'crafting',
            recipe: sublimeTutorialEnhancingEchoRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 7,
            forceSublimeCrafting: true,
            sublime: [
              {
                kind: 'text',
                text: 'You find the rhythm of it, doubling each action before you move on to the next. Every matched pair lands light and clean, and the work climbs past perfect into something that hums when you lift it clear of the cauldron.',
              },
              {
                kind: 'speech',
                character: genericWoman8.name,
                pose: 'examining',
                nameOverride: forgeMasterName,
                text: `Bo Shuang takes the piece and holds it up near her ear, turning it slowly. "There. You held the pairs the whole way through, start to finish." She hands it back. "Enhancing Echo is yours."`,
              },
              {
                kind: 'flag',
                flag: enhancingEchoCompleted,
                value: '1',
                global: true,
              },
              {
                kind: 'analytics',
                type: 'progression',
                eventName: 'enhancingEchoUnlocked',
              },
              {
                kind: 'text',
                text: 'You learn the <gold>Enhancing Echo</gold> harmony.',
              },
              {
                kind: 'speech',
                character: genericWoman8.name,
                nameOverride: forgeMasterName,
                text: `"Take it to your own bench and use it. One strike is only ever half the job." She turns back to the anvil, and the paired ring of her hammer follows you out across the yard.`,
              },
            ],
            perfect: [
              {
                kind: 'speech',
                character: genericWoman8.name,
                pose: 'examining',
                nameOverride: forgeMasterName,
                text: `Bo Shuang holds the piece to her ear and shakes her head. "Clean work, but you kept breaking off to something new. I could hear every jump, flat and dead. Pair your actions. Again."`,
              },
            ],
            basic: [
              {
                kind: 'speech',
                character: genericWoman8.name,
                pose: 'examining',
                nameOverride: forgeMasterName,
                text: `Bo Shuang sets the piece down and leaves it there. "Every action struck once and dropped. Half a job, all the way through. Hit each one twice before you move on. Again."`,
              },
            ],
            failed: [
              {
                kind: 'speech',
                character: genericWoman8.name,
                nameOverride: forgeMasterName,
                text: `Bo Shuang sweeps the ruined materials off the bench. "You jammed pairs together that fought each other and it cracked. Match, then move on, and keep your hand steady. Again."`,
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};

const enhancingEchoUnlockEvent: GameEvent = {
  location: jadeSerpentSectName,
  steps: [
    {
      kind: 'text',
      text: 'Paired hammer blows ring across the sect yard as you cross it, two quick strikes and a pause, again and again. You follow them to a forge hall standing open to the air, where a woman works a glowing billet on the anvil, a seam of resonance-jade green down its length. Every pair of blows sets the jade ringing.',
    },
    {
      kind: 'speech',
      character: genericWoman8.name,
      nameOverride: forgeMasterName,
      text: `She lands another pair and lets the jade ring out, then looks up when she catches you watching. "You waited for the second strike. Most people only hear the first and walk on." She wipes her brow with the back of her wrist. "Come in out of the sun."`,
    },
    {
      kind: 'text',
      text: 'She sets the hammer on the anvil and waves you in under the eaves, where the heat of the coals rolls off the back wall. Blades hang in racks along the side, each one paired with a twin of the same length, a thread of green jade run down the spine of both.',
    },
    {
      kind: 'speech',
      character: genericWoman8.name,
      pose: 'smiling',
      nameOverride: forgeMasterName,
      text: `"I forge them two at a time, and I strike them two at a time." She lifts a blade off the rack and turns it so you can see the jade thread in the spine. "One blow, then the same blow again on the same spot. The second drives the first home and the jade takes the note. Skip the pairs and the steel stays soft." She sets it back. "There is a crafting harmony that runs the same way. You could learn it."`,
    },
    {
      kind: 'speech',
      character: genericWoman8.name,
      pose: 'smiling',
      nameOverride: forgeMasterName,
      text: `"Come back when you have time to learn it properly. I will clear a bench and lay out materials." She nods toward the anvil. "Bring me a second strike worth hearing."`,
    },
    {
      kind: 'quest',
      quest: enhancingEchoQuest.name,
    },
    {
      kind: 'flag',
      flag: enhancingEchoQuestGiven,
      value: '1',
      global: true,
    },
  ],
};

export const enhancingEchoUnlockTrigger: TriggeredEvent = {
  event: enhancingEchoUnlockEvent,
  name: 'enhancingEchoUnlock',
  trigger: `${pathOfSublimeCraftingComplete} == 1 && ${enhancingEchoQuestGiven} == 0`,
  screens: ['location'],
  locations: [jadeSerpentSectName],
  triggerChance: 0.3,
};
