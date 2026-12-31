import { Quest } from '../../../types/quest';
import { GameEvent, TriggeredEvent } from '../../../types/event';
import { celadonFlameBrewersName, shenHendaCityName } from '../../locations/locationNames';
import { flameKeeper } from '../../characters/flameKeeper';
import { maoMao } from '../../characters/maoMao';
import { sublimeTutorialAlchemyRecipe } from '../../items/recipes/misc/sublimeTutorialRecipes';
import { alchemicalArtsCompleted, pathOfSublimeCraftingComplete } from '../pathOfSublimeCrafting';
import { flag } from '../../../util/flag';
import { alchemyGuild } from '../../guilds/alchemyGuild';
import { flameToken } from '../../items/tokens/flameToken';

export const alchemicalArtsQuestGiven = 'alchemicalArtsQuestGiven';

export const alchemicalArtsQuest: Quest = {
  name: 'The Alchemical Arts',
  description: 'The Flame Keeper has invited you to learn of an art of the harmony of alchemy.',
  category: 'side',
  steps: [
    // 1. Lore
    {
      kind: 'event',
      hint: 'Go to the Celadon Flame Brewers in Shen Henda to learn Alchemical Arts from the Flame Keeper.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: celadonFlameBrewersName,
          },
          {
            kind: 'text',
            text: 'You walk back through the scorched inner door of the Brewers, into the chamber where the living flame roars behind its alcove. The Flame Keeper waits beside it, his hood turned toward you.',
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'smiling',
            text: `"You have grown, recruit. The flame notices." His voice comes low and rough, a crackle under every word. "It is time you learn the <itm>Alchemical Arts</itm>. A harmony that few practise."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'thoughtful',
            text: `"Most think alchemy is destruction. Break the ingredient, take what spills out. They are wrong. Alchemy is transformation, guided. You coax a thing into becoming more than it was."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            text: `"In <itm>Alchemical Arts</itm> harmony, you combine three different action types to create powerful synergistic effects. Each combination produces a unique result."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'worried',
            text: `"But a careless trio poisons the work. Actions that do not belong together throw off wild, discordant energy that eats your harmony and loosens your grip on the craft. Choose the three that want to become something. Then let them."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'pointing',
            text: `"Observe as I demonstrate. Watch how I combine three different actions, <itm>Fusion</itm>, <itm>Refine</itm>, and <itm>Support</itm>..."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'smiling',
            text: `"See that? The three energies didn't just add together, they transformed into something new entirely. A new force that makes stabilization far more efficient."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            text: `"This is the core principle of <itm>Alchemical Arts</itm>, transformation through understanding natural affinities. Each action has spiritual affinities, like how <itm>Fusion</itm> seeks to merge with <itm>Refine</itm>, creating potential for transformation when combined with <itm>Support</itm>."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'thoughtful',
            text: `"Now, tell me, what do you think is the key to using actions in the <itm>Alchemical Arts</itm> harmony?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"The actions naturally want to combine in certain ways?"`,
                children: [
                  {
                    kind: 'speech',
                    character: flameKeeper.name,
                    pose: 'smiling',
                    text: `"Exactly! Work with natural patterns, not against them. Your intuitive understanding is remarkable."`,
                  },
                  {
                    kind: 'addItem',
                    item: {
                      name: flameToken.name,
                    },
                    amount: '7',
                  },
                ],
              },
              {
                text: `"It's about precise timing and technique?"`,
                children: [
                  {
                    kind: 'speech',
                    character: flameKeeper.name,
                    text: `"Technique matters, yes, but you're missing the deeper truth. It's not about perfect execution, it's about recognizing which actions want to dance together."`,
                  },
                  {
                    kind: 'addItem',
                    item: {
                      name: flameToken.name,
                    },
                    amount: '5',
                  },
                ],
              },
              {
                text: `"The three actions create a physical reaction?"`,
                children: [
                  {
                    kind: 'speech',
                    character: flameKeeper.name,
                    text: `"You're thinking too literally. This isn't about base matter, it's about spiritual alchemy. The transformation happens in the realm of qi and intention."`,
                  },
                  {
                    kind: 'addItem',
                    item: {
                      name: flameToken.name,
                    },
                    amount: '3',
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'worried',
            text: `"The danger in <itm>Alchemical Arts</itm> is creating meaningless combinations. If your three actions don't form a valid synergy, the chaotic energies will work against you, draining harmony and weakening your control."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            text: `"This teaches the second truth of sublime crafting: transformation through understanding, not force. Work with the natural patterns, and power flows effortlessly."`,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'smiling',
            text: `"Now go practice this technique. I will provide materials for you to demonstrate your mastery of <itm>Alchemical Arts</itm> harmony."`,
          },
        ],
      },
    },
    // 2. Practice craft
    {
      kind: 'event',
      hint: 'Return to the Celadon Flame Brewers and craft a sublime item using Alchemical Arts.',
      completionCondition: alchemicalArtsCompleted,
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: celadonFlameBrewersName,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            text: `The Flame Keeper gestures to the bench set before the alcove. "Three actions, joined true. Transform the work, and reach the sublime."`,
          },
          {
            kind: 'crafting',
            recipe: sublimeTutorialAlchemyRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 7,
            forceSublimeCrafting: true,
            sublime: [
              {
                kind: 'speech',
                character: flameKeeper.name,
                pose: 'examining',
                text: `The Flame Keeper lifts the finished piece toward the alcove, and the living flame leans toward it before settling. "The flame approves. Your three actions became one greater thing, and the craft carries it. Alchemical Arts is yours."`,
              },
              {
                kind: 'flag',
                flag: alchemicalArtsCompleted,
                value: '1',
                global: true,
              },
              {
                kind: 'text',
                text: 'You learn the <gold>Alchemical Arts</gold> harmony.',
              },
              {
                kind: 'speech',
                character: flameKeeper.name,
                pose: 'smiling',
                text: `"Take this harmony to your own bench now, recruit. The flame will be watching what you make of it."`,
              },
            ],
            perfect: [
              {
                kind: 'speech',
                character: flameKeeper.name,
                pose: 'examining',
                text: `The Flame Keeper sets the piece down without warmth. "Perfect, and hollow. Your actions never truly bound. Find the three that transform and try again."`,
              },
            ],
            basic: [
              {
                kind: 'speech',
                character: flameKeeper.name,
                pose: 'weary',
                text: `The Flame Keeper shakes his hooded head. "Discord. You forced actions together that did not belong, and the work suffered for it. Choose your trio with care and try again."`,
              },
            ],
            failed: [
              {
                kind: 'speech',
                character: flameKeeper.name,
                pose: 'examining',
                text: `The Flame Keeper draws the spoiled materials away from the flame. "The transformation broke apart in your hands. Alchemy punishes the careless. Steady yourself and try again."`,
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};

const alchemicalArtsUnlockEvent: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: 'You are passing through the market district when you are greeted by a familiar voice. Turning, you spot Mao Mao approaching you, hand raised in greeting.',
    },
    {
      kind: 'speech',
      character: maoMao.name,
      pose: 'smiling',
      text: `"There you are! I've been hoping to catch you." She pauses to catches her breath. "The Flame Keeper asked for you, by name." Mao Mao lowers her voice. "Word is he's ready to teach you something, and you don't keep that old man waiting for long. Not if you desire the goodies he is finally willing to give out."`,
    },
    {
      kind: 'quest',
      quest: alchemicalArtsQuest.name,
    },
    {
      kind: 'flag',
      flag: alchemicalArtsQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: maoMao.name,
      text: `She tips her head back toward the Brewers' hall. "Come to the guild when you can. See you there."`,
    },
  ],
};

export const alchemicalArtsUnlockTrigger: TriggeredEvent = {
  event: alchemicalArtsUnlockEvent,
  name: 'alchemicalArtsUnlock',
  trigger: `guildRank_${flag(alchemyGuild.name)} >= 2 && ${pathOfSublimeCraftingComplete} == 1 && ${alchemicalArtsQuestGiven} == 0`,
  screens: ['location'],
  locations: [shenHendaCityName],
};
