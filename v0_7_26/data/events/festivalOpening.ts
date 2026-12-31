import { herbTenderBackground } from '../childBackgrounds';
import { trueAwakeningPill } from '../items/pills/trueAwakeningPill';
import { tutorialComplete, tutorialCompleteMonth } from '../quests/questFlags';
import type { EventStep, GameEvent } from '../../types/event';
import { festivalElder } from '../characters/tutorialFestivalCharacters';
import { luGian, luGianReturnToSectTutorial } from '../characters/luGian';
import { tidaoFeng } from '../characters/tidaoFeng/tidaoFeng';
import { heavenTouched } from '../destinies/heavenTouched';
import { festivalTidao } from '../monsters/festivalTidao';
import {
  festivalFormationLocationId,
  festivalLightningLocationId,
  festivalLocationId,
  firstMountainName,
  herbGardenName,
  spiritOreMineName,
  nineMountainSectName,
} from '../locations/locationNames';
import { tieOfFateI } from '../quests/tieOfFate';
import { trialsOfWorthinessQuest } from '../quests/trialsOfWorthinessQuest';
import {
  festivalActive,
  festivalEnded,
  festivalManualChosen,
  festivalTidaoMet,
  festivalInductionActive,
  festivalRequestsComplete,
} from '../tutorial/festivalFlags';
import { genericMan } from '../characters/genericMan';
import { liangTiaoHome } from '../locations/bodyForging/liangTiaoHome';
import { festivalInductionQuest } from '../quests/festivalInductionQuest';
import { festivalStarterManualChoices } from './festivalStarterManual';
import { backgroundFlag } from '../../util/flag';
import { peersGuidance } from '../quests/peersGuidance';
import { earthwoodNectarRecipe } from '../items/recipes/breakthrough/earthwoodNectarRecipe';
import { fleshMoldingPillRecipe } from '../items/recipes/breakthrough/fleshAnnihalationPillRecipe';
import { healingPillRecipeBodyForging } from '../items/recipes/pill/healingPillRecipe';

export const festivalNight: EventStep[] = [
  { kind: 'flag', flag: festivalActive, value: '0', global: true },
  { kind: 'flag', flag: festivalEnded, value: '1', global: true },
  { kind: 'location', location: liangTiaoHome.name },
  {
    kind: 'text',
    text: 'You leave the festival and go home. Slowly the sound dies down as the revelers retreat to their accomodations, the lanterns are snuffed out, and the village settles back to peaceful sleep. You lie in bed, looking at the ceiling of your home, your thoughts racing. There is something about tonight, something that stops you from settling completely.',
  },
  {
    kind: 'text',
    text: 'Then you feel it. A tug, a draw of qi. Subtle, but enough to draw your interest. Then you feel a pulse through the world. The cup beside your bed trembles against its saucer, and a faint golden light shimmers through the gap beneath your shutters.',
  },
  {
    kind: 'text',
    text: '<b><i>That</i></b> draws your attention.',
  },
  { kind: 'location', location: festivalFormationLocationId },
  {
    kind: 'text',
    text: 'Moving quickly, you dress and step out into the cold night. Immediately you can see the source of the disturbance. Golden light, shining into the sky in an undulating beam from down the riverbank, behind your home. You weave through buildings and around leftover stalls as your curiosity draws you forward, through an alley, and onto the grass beyond.',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: festivalTidaoMet,
        children: [
          {
            kind: 'text',
            text: "Then you see it. The visiting elder's formation, you instantly realise. The black and gold inscriptions glow brightly in the gloom of night, though the elder herself is nowhere to be seen.",
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'text',
            text: 'Then you see it. A large circular section of the riverbank has been torn away, replaced with a strange inscribed formation of black and gold. Gold that glows brightly in the gloom of night.',
          },
        ],
      },
    ],
  },
  {
    kind: 'text',
    text: 'You step closer, the qi and lights mesmerising you. <i>This</i> was power, true power. Maybe if you... Then you stop. The formation is incomplete. You can see, just before you, the formation is cracked. A piece of inscribed black and gold <i>something</i> has broken away, and light leaks from the fractured lines like powder falling from a sack.',
  },
  {
    kind: 'text',
    text: "Your heart starts to pound in your chest. You've heard the stories of the terrible things broken formations can do, and the houses just behind you contain families you've known for years. Your neighbours. The qi of the formation rises every moment. Maybe if you just pushed it back into place, it'll be fine?",
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Nudge the piece back into place',
        children: [],
      },
    ],
  },
  {
    kind: 'text',
    text: 'It clicks into place.',
  },
  { kind: 'location', location: festivalLightningLocationId },
  {
    kind: 'text',
    text: 'In an instant, the sky turns to white. You raise your hand, squinting in agony, before a bolt of golden lightning as wide as a house falls from the sky. You never had any hope of moving in time. It strikes you, crushes you, and flashes through you.',
  },
  {
    kind: 'text',
    text: "You open your mouth and scream. Power, greater than anything you've ever felt before cascades through you, filling your soul to bursting. Time seems to slow and stretch as you hang there, mid fall, a vastness thundering through you.",
  },
  { kind: 'destiny', destiny: heavenTouched.name },
  { kind: 'location', location: festivalFormationLocationId },
  {
    kind: 'text',
    text: 'Then, suddenly, it is over. You hit the ground hard as the sound of falling stone crashes behind you, punctuated by screams. Every muscle spasm as you writhe, the pain of whatever just occured pulsing through you in agonizing waves. Slowly, the world fades to soothing oblivion.',
  },
  {
    kind: 'text',
    text: "When you come to, you find yourself lying face down on the dirt. With a groan, you push yourself to your feet, before going still. Opposite you sits a beautiful woman, petals flickering around her in sharp bursts like snapping snakes. She looks down at you with a sweet smile that doesn't quite touch her eyes.",
  },
  {
    kind: 'speech',
    character: tidaoFeng.name,
    pose: 'smug',
    text: `"So, the little meddler is alive. What a surprise." She says. "Few can survive such a heavenly tribulation without consequence. Lucky for you."`,
  },
  {
    kind: 'speech',
    character: tidaoFeng.name,
    pose: 'angry',
    text: `"Do you have any idea how much you've cost me with that little... indiscretion? How long it took to map it to this spot. The sheer value of the channel setting? The essence of ten thousand Tigao's I will never get-" She grits her teeth, then rubs her hand over her face. When she removes it, a sweet smile is back on her lips.`,
  },
  {
    kind: 'speech',
    character: tidaoFeng.name,
    pose: 'smiling',
    text: `"I am Tidao Feng, Fifth Elder of the Nine Mountain Sect. Today is your lucky day. I will forgive what you did and make you a member of my sect. There is now a tie of fate between us that you need to repay."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"I don\'t understand."',
        children: [],
      },
      {
        text: `"Don't I get a say in this?"`,
        children: [
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'stern',
            text: '"You forfeited your say when you took what was rightfully mine."',
          },
        ],
      },
      {
        text: '"I never agreed to join your sect."',
        children: [
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'stern',
            text: '"I do not care. You will repay what you owe, or die trying."',
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: tidaoFeng.name,
    pose: 'pointing',
    text: `"You will come with me to the Nine Mountain Sect. You will become a cultivator, strengthen yourself, and rise through the ranks. And when you reach a suitable realm you will aid me in a particular task I require of you. Now, come."`,
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"You will have to make me."',
        children: [
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'stern',
            text: `Her eyes narrow, and the smile drops away. "Fine, if you wish to get this pointless resistance out of your system, then come little meddler. Show me what you're made of."`,
          },
          {
            kind: 'combat',
            enemies: [festivalTidao],
            victory: [
              {
                kind: 'text',
                text: 'You push her back step by step, your victory in your grasp. But then she stops. A flick of her wrist, and you are slammed to the floor in an instant.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You hit the stones before you can finish the first movement. A flick of her wrist, and you are slammed to the floor in an instant.',
              },
            ],
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'smiling',
            text: `"There, I hope you feel better now. Enough of this pointless bravado. You are coming with me."`,
          },
        ],
      },
      {
        text: 'Do as she says',
        children: [],
      },
    ],
  },
  {
    kind: 'text',
    text: 'Tidao closes a hand around your wrist and yanks you behind her as she soars into the sky. Your shoulder yanks painfully as she explodes off to the west, wind tearing at your face as the village vanishes behind you. Journeys that would take hours vanish beneath you in seconds in a nauseating display of power. Over the horizon rise the great peaks of the nine mountains, and then in another blink you have arrived.',
  },
  { kind: 'location', location: nineMountainSectName, updatePlayerLocation: true },
  { kind: 'pose', character: tidaoFeng.name, pose: 'stern' },
  {
    kind: 'text',
    text: 'Without ceremony she dumps you on the gold-hued stones of a wide courtyard, surrounded by towering pagodas. Cultivators bustle around, clad in the bright robes of the Nine Mountain Sect, and the air is filled with people riding flying swords that shimmer with qi.',
  },
  {
    kind: 'speech',
    character: tidaoFeng.name,
    pose: 'shouting',
    text: `"Lu Gian. Bring me Lu Gian!" She calls, sending a new pulse of activity through the surrounding disciples. Before long, a dark haired man arrives, bowing deeply before the elder.`,
  },
  {
    kind: 'speech',
    character: tidaoFeng.name,
    pose: 'pointing',
    text: `"Lu Gian. Enter this one into the register. As an Outer Disciple. Immediately."`,
  },
  {
    kind: 'speech',
    character: luGian.name,
    pose: 'startled',
    text: `Lu Gian looks from your scorched clothes to Tidao. "Fifth Elder, the intake has already..."`,
  },
  {
    kind: 'speech',
    character: tidaoFeng.name,
    pose: 'stern',
    text: `"Immediately. They have much work to do if they wish to repay what they owe me."`,
  },
  {
    kind: 'speech',
    character: tidaoFeng.name,
    pose: 'pointing',
    text: `She turns to you. "You will progress until you reach Qi Condensation. There is a particular tomb I cannot enter at my realm, but you will bring me what I need from it. Until then, you belong here."`,
  },
  {
    kind: 'text',
    text: 'Then, with a swirl of petals and a blur of movement too fast for you to follow, she is gone.',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: backgroundFlag(herbTenderBackground.name),
        children: [
          {
            kind: 'speech',
            character: luGian.name,
            pose: 'smug',
            text: `Lu Gian looks you over, his gaze stopping at your scorched sleeves. "You used to work in the herb gardens, didn't you? And now the Fifth Elder wants you registered as an Outer Disciple. I suppose I must find you somewhere else to be useful."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: luGian.name,
            pose: 'smug',
            text: `Lu Gian looks you over, his gaze stopping at your scorched sleeves. "An Outer Disciple. Straight from the village, by the look of you. I suppose the Elder expects me to make something useful out of this."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"I did not ask to be brought here."',
        children: [
          {
            kind: 'speech',
            character: luGian.name,
            pose: 'stern',
            text: `"And I did not ask to spend my time inducting you. Yet here we both are. You will obey the Elder's instructions, as will I."`,
          },
        ],
      },
      {
        text: '"What does she mean by a tie of fate?"',
        children: [
          {
            kind: 'speech',
            character: luGian.name,
            pose: 'stern',
            text: `"It means you owe her. Whatever you did to draw her attention, you had better hope you can repay it. Elder Feng has little patience for disappointments."`,
          },
        ],
      },
      {
        text: '"What do I need to do?"',
        children: [
          {
            kind: 'speech',
            character: luGian.name,
            pose: 'stern',
            text: `"Listen, follow instructions, and try to remember them. I intend to explain this once."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: luGian.name,
    pose: 'offering',
    text: `Lu Gian pulls a small bottle from his spatial ring and presses it into your hand. "Your True Awakening Pill. Find an empty Cultivation Chamber and use it to break through into <rlm>Body Forging</rlm>. A mundane Outer Disciple is an embarrassment to the sect."`,
  },
  { kind: 'addItem', item: trueAwakeningPill, amount: '1' },
  {
    kind: 'conditional',
    branches: [
      {
        condition: 'qi < 500',
        children: [
          {
            kind: 'speech',
            character: luGian.name,
            pose: 'smug',
            text: `"You seem like you lack the qi to break through. So drink this." He almost forces a vial into your hand and pushes it to your lips.`,
          },
          {
            kind: 'qi',
            amount: '500',
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: luGian.name,
    pose: 'offering',
    text: `Lu Gian hands you a folded sheet. "This is your <itm>${healingPillRecipeBodyForging.name}</itm>. After all these resources the worst thing you can do is die. Craft them, and use them to keep yourself alive. The ingredients are plentiful in the herb garden to the north, so it is expected for you to always have a supply at hand."`,
  },
  { kind: 'addRecipe', recipe: healingPillRecipeBodyForging.name },
  { kind: 'quest', quest: festivalInductionQuest.name },
  { kind: 'flag', flag: festivalInductionActive, value: '1', global: true },
  {
    kind: 'speech',
    character: luGian.name,
    text: `"Whilst you break through, I will go to Third Mountain and register you as part of the sect. Find me there afterwards for your manual. Now, get yourself into the cultivation chamber."`,
  },
  { kind: 'changeScreen', screen: 'location' },
];

const leaveFestivalEarly: EventStep[] = [
  {
    kind: 'text',
    text: 'You pause at the edge of the crowd, where the calls from the stalls are a little quieter. The street ahead leads home, while behind you the festival carries on.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Go home and leave the festival',
        children: [
          {
            kind: 'text',
            text: 'You turn towards home, then stop as someone calls for another pair of hands at the stalls. There is still work to do if you stay.',
          },
          {
            kind: 'choice',
            choices: [
              { text: 'Finish the day and go home', children: festivalNight },
              {
                text: 'Stay at the festival',
                children: [
                  {
                    kind: 'text',
                    text: 'You turn back towards the stalls and join the crowd again.',
                  },
                  { kind: 'exit' },
                ],
              },
            ],
          },
        ],
      },
      {
        text: 'Stay at the festival',
        children: [
          {
            kind: 'text',
            text: 'You turn back towards the stalls and join the crowd again.',
          },
          { kind: 'exit' },
        ],
      },
    ],
  },
];

export const leaveFestival: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      { condition: festivalRequestsComplete, children: festivalNight },
      { condition: '1', children: leaveFestivalEarly },
    ],
  },
];

export const newGameEvent: GameEvent = {
  location: festivalLocationId,
  steps: [
    { kind: 'flag', flag: festivalActive, value: '1', global: true },
    { kind: 'location', location: festivalLocationId, updatePlayerLocation: true },
    {
      kind: 'text',
      text: 'You step out the door to your home and are nearly knocked flying by a passing cart. Liang Tiao, the village you call home, is a hive of activity. Today is the festival of Lu Bu Lin, and everyone has turned out to help with the preparations.',
    },
    {
      kind: 'speech',
      character: genericMan.name,
      pose: 'offering',
      text: `"{forename}! We need more hands to set up, and there's no one more reliable than you!" Calls a voice to your side, coming from a man carrying a stack of lanterns. He walks up to you and shoves one into your hands. "Here, hang them from the eaves. The festival starts at sunset, and Elder Fu wants it all to be ready before the cultivators arrive."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: 'Before you can say a word he is pulled away into the crowd. And with that, you are swept up into the activity too. Quickly, the village is festooned with white streamers and shining lanterns. Then the smell of hot dough and sizzling meat fills the air, growing along with the murmur of the crowd as more and more people arrive.',
    },
    {
      kind: 'speech',
      character: festivalElder.name,
      text: `"There you are! Come and hold this for me." Zuang Fu, the village elder, calls to you from the steps of the shrine to the progenitors, holding a streamer above his head.`,
    },
    {
      kind: 'speech',
      character: festivalElder.name,
      pose: 'smiling',
      text: `"Happy Lu Bu Lin Festival, {forename}! Now come, we must finish before the cultivators arrive. We have quite the tradition to uphold."`,
    },
    {
      kind: 'speech',
      character: festivalElder.name,
      text: `You join him, and hold the streamer as he ties it to the shrine post. "Thank you, as always. Time is short, and we must impress. I have put the remaining requests on the board beside the shrine. Take whichever you like. But, save some time for yourself, eh? The dumplings are best while they are hot."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: 'Zuang Fu pats your shoulder and turns to the next streamer. Across the square, a gong sounds from the forming arena, its reinforcement formations shimmering in the afternoon light. Beyond, a crowd is forming around the loremaster as he tells small anecdotes to prepare for his great retelling. And at the center of the village the food stalls are gaining long queues already, platters piled high with dumplings and skewers.',
    },
    {
      kind: 'text',
      text: 'Then, the cultivators arrive. Powerful people, with robes that shine like the sun and the stars. They arrive on flying swords and soaring disks, dropping from the skies like meteors. Each one a powerful force to be reckoned with, a being to be respected, and the purpose of this entire festival. They are who keep the world safe. ',
    },
    {
      kind: 'text',
      text: 'You bow your head in respect, then turn to the request board. There is much work left before the festival is ready. You have a long day ahead of you.',
    },
    { kind: 'changeScreen', screen: 'location' },
  ],
};

export const skipFestivalEvent: GameEvent = {
  location: nineMountainSectName,
  steps: [
    { kind: 'location', location: nineMountainSectName, updatePlayerLocation: true },
    {
      kind: 'text',
      text: 'Tidao has brought you to the Nine Mountain Sect after the discharge. Choose a starting manual before your first breakthrough.',
    },
    {
      kind: 'choice',
      choices: [
        ...festivalStarterManualChoices,
        {
          text: 'Skip choosing a manual and receive 1,000 Sect Favour',
          children: [{ kind: 'favour', amount: '1000' }],
        },
      ],
    },
    { kind: 'flag', flag: festivalManualChosen, value: '1', global: true },
    { kind: 'destiny', destiny: heavenTouched.name },
    { kind: 'flag', flag: festivalActive, value: '0', global: true },
    { kind: 'flag', flag: festivalEnded, value: '1', global: true },
    { kind: 'changeHp', amount: 'maxhp' },
    { kind: 'unlockLocation', location: nineMountainSectName },
    { kind: 'addItem', item: trueAwakeningPill, amount: '1' },
    { kind: 'flag', flag: 'firstMountainUnlocked', value: '1', global: true },
    { kind: 'flag', flag: 'gatheringLocationsUnlocked', value: '1', global: true },
    { kind: 'flag', flag: 'missionCompleted', value: '1', global: true },
    { kind: 'flag', flag: luGianReturnToSectTutorial, value: '1', global: true },
    { kind: 'flag', flag: tutorialComplete, value: '1', global: true },
    { kind: 'flag', flag: tutorialCompleteMonth, value: 'month', global: true },
    { kind: 'unlockLocation', location: firstMountainName },
    { kind: 'unlockLocation', location: spiritOreMineName },
    { kind: 'unlockLocation', location: herbGardenName },
    { kind: 'quest', quest: tieOfFateI.name },
    { kind: 'quest', quest: trialsOfWorthinessQuest.name },
    { kind: 'quest', quest: peersGuidance.name },
    { kind: 'addRecipe', recipe: earthwoodNectarRecipe.name },
    { kind: 'addRecipe', recipe: fleshMoldingPillRecipe.name },
    { kind: 'addRecipe', recipe: healingPillRecipeBodyForging.name },
    { kind: 'changeScreen', screen: 'cultivation' },
  ],
};
