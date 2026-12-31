import { Quest } from '../../../types/quest';
import { GameEvent, TriggeredEvent } from '../../../types/event';
import { formationMasterName } from '../../characters/characterNames';
import { sublimeTutorialInscriptionRecipe } from '../../items/recipes/misc/sublimeTutorialRecipes';
import {
  inscribedPatternsCompleted,
  pathOfSublimeCraftingComplete,
} from '../pathOfSublimeCrafting';
import { formationsSolvedTotal } from '../../flags/unlockFlags';
import {
  fallingStarObservatoryName,
  gateOfSlaughterName,
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  shenHendaCityName,
  xiDianOutpostName,
} from '../../locations/locationNames';

export const inscribedPatternsQuestGiven = 'inscribedPatternsQuestGiven';

const formationMasterLocations = [
  shenHendaCityName,
  mausoleumGateName,
  jiaoRestStopName,
  xiDianOutpostName,
  liangTiaoVillageName,
  fallingStarObservatoryName,
  gateOfSlaughterName,
];

export const inscribedPatternsQuest: Quest = {
  name: 'A Master of Inscription',
  description:
    'The Formation Master has seen your formation work and offered to teach you Inscribed Patterns, the harmony that binds formation discipline into a craft.',
  category: 'side',
  steps: [
    // 1. Lore
    {
      kind: 'speakToCharacter',
      hint: 'Find the Formation Master and learn about Inscribed Patterns.',
      character: formationMasterName,
      event: [
        {
          kind: 'speech',
          character: formationMasterName,
          text: `The Formation Master sets his orbiting parts spinning as you approach. "So you did come find me. Good, good. I've heard that you've inscribed more formations than half the sect brats will manage in a lifetime. Well on your way to mastery of the formation arts."`,
        },
        {
          kind: 'speech',
          character: formationMasterName,
          pose: 'pointing',
          text: `"To be able to wield formations in battle, you must also master the arts of crafting. Luckily, there is great overlap between these techniques. We formation masters have long cultivated an art of harmony that helps with this."`,
        },
        {
          kind: 'speech',
          character: formationMasterName,
          text: `"<itm>Inscribed Patterns</itm>. Think of it as a formation laid into the craft itself. Each pattern block contains one <itm>Stabilize</itm>, one <itm>Support</itm>, one <itm>Fusion</itm>, and two <itm>Refines</itm>. That set must be filled, all of it, before the block completes."`,
        },
        {
          kind: 'speech',
          character: formationMasterName,
          pose: 'smiling',
          text: `"Here's the part the sects never grasp when they dabble in this art. The order inside the block is yours, as it is in a formation. Lay those actions in whatever sequence suits you, as long as every one is placed. Rigid in what, free in how."`,
        },
        {
          kind: 'speech',
          character: formationMasterName,
          text: `"But wander off the pattern, use an action the block never asked for, and the whole thing recoils. Your harmony, your stability, your qi, your momentum, all of it pays. So read the block, fill exactly what it needs, and nothing it doesn't. Come back to me when you're ready to craft."`,
        },
      ],
    },
    // 2. Practice craft
    {
      kind: 'speakToCharacter',
      hint: 'Return to the Formation Master and craft a sublime item using Inscribed Patterns.',
      character: formationMasterName,
      completionCondition: inscribedPatternsCompleted,
      event: [
        {
          kind: 'speech',
          character: formationMasterName,
          text: `"Then let's see it. Fill every block, stray from none, and take it all the way to sublime." He gestures to a workbench laid ready.`,
        },
        {
          kind: 'crafting',
          recipe: sublimeTutorialInscriptionRecipe.name,
          basicCraftSkill: 0,
          perfectCraftSkill: 0,
          sublimeCraftSkill: 7,
          forceSublimeCrafting: true,
          sublime: [
            {
              kind: 'speech',
              character: formationMasterName,
              pose: 'smiling',
              text: `The Formation Master snatches the finished piece and turns it over twice, his grin widening. "Ha! Not one stray action, every block filled clean, and sublime at the end of it. You've got the hands for this. Inscribed Patterns is yours."`,
            },
            {
              kind: 'flag',
              flag: inscribedPatternsCompleted,
              value: '1',
              global: true,
            },
            {
              kind: 'text',
              text: 'You learn the <gold>Inscribed Patterns</gold> harmony.',
            },
            {
              kind: 'speech',
              character: formationMasterName,
              pose: 'smiling',
              text: `"Take it and make the sects jealous. That's the only thanks I want."`,
            },
          ],
          perfect: [
            {
              kind: 'speech',
              character: formationMasterName,
              text: `The Formation Master clicks his tongue. "Perfect, but you played it safe and the pattern never truly bound. Fill the blocks with intent and try again."`,
            },
          ],
          basic: [
            {
              kind: 'speech',
              character: formationMasterName,
              text: `The Formation Master waves a hand at the piece. "You strayed off the block somewhere, I felt the recoil from here. Stay inside what each block asks and try again."`,
            },
          ],
          failed: [
            {
              kind: 'speech',
              character: formationMasterName,
              text: `The Formation Master sweeps the ruined work aside. "You fought the pattern, and it broke the craft. It always breaks when you fight it. Read the blocks, place only what they need, and try again."`,
            },
          ],
        },
      ],
    },
  ],
  rewards: [],
};

const inscribedPatternsUnlockEvent: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: `As you arrive, you notice a group of cultivators watching a demonstration. Stepping into the crowd you get close enough to hear what is being said.`,
    },
    {
      kind: 'speech',
      character: formationMasterName,
      text: `"Now you can clearly see these wondrous effect! These weapons are clearly not just for show, they are a part of a formation! No longer must you scrounge together whatever you have in an attempt to progress, formations are the answer!"`,
    },
    {
      kind: 'text',
      text: `With a flourish of his hands and a flashing lustrous orb glowing brightly, numerous blades, bells, and shields revolve around the man, emitting shocking pressure.`,
    },
    {
      kind: 'speech',
      character: formationMasterName,
      pose: 'shouting',
      text: `"This is the power of formations! With the right weapons and-" He stops mid sentence, his gazing falling on you. "Ah, excuse me all, I will return shortly."`,
    },
    {
      kind: 'speech',
      character: formationMasterName,
      text: `Ignoring the cries of confusion, he pushes through the crowd and approaches you. "Well, if it isn't the budding formation expert {himself/herself}! I've been waiting to run into you again. There's something of a tradition, between us formation masters, a technique we pass on to all seeking to learn the arts. I feel you are ready."`,
    },
    {
      kind: 'speech',
      character: formationMasterName,
      pose: 'smiling',
      text: `"Just come find me when you want to learn about the <itm>Inscribed Patterns</itm>. I promise you will not be disappointed."`,
    },
    {
      kind: 'quest',
      quest: inscribedPatternsQuest.name,
    },
    {
      kind: 'flag',
      flag: inscribedPatternsQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: `With that he returns to the crowd, formation parts once again dancing around him.`,
    },
  ],
};

export const inscribedPatternsUnlockTrigger: TriggeredEvent = {
  event: inscribedPatternsUnlockEvent,
  name: 'inscribedPatternsUnlock',
  trigger: `${formationsSolvedTotal} >= 5 && ${pathOfSublimeCraftingComplete} == 1 && formationMasterMet == 1 && ${inscribedPatternsQuestGiven} == 0`,
  screens: ['location'],
  locations: formationMasterLocations,
};
