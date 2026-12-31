import { Quest } from '../../types/quest';
import { TriggeredEvent } from '../../types/event';
import { huaTongName, zhiwuName } from '../characters/characterNames';
import { herbGardenName } from '../locations/locationNames';
import { wanderingHerbCoreComplete } from './questFlags';
import { firmamentZhiwuLeaf } from '../items/mount/zhiwuLeaf';
import {
  huaTongRemainingIncursions,
  zhiwuEnteredInnerWorld,
  zhiwuIncursionQuestStarted,
  zhiwuReturnedFromInnerWorld,
} from './zhiwuIncursionFlags';

export const wanderingHerb4Quest: Quest = {
  name: 'Wandering Herb: A World Within',
  description:
    'Hua Tong has concealed the incursions within their soul from Zhiwu. Travel with him on an expedition into another world so he can prepare to defend his creator.',
  category: 'side',
  steps: [
    {
      kind: 'expedition',
      amount: 1,
      requiredCompanions: [zhiwuName],
      hint: 'Invite Zhiwu to accompany you, then successfully complete an expedition with him on your expedition team. Expeditions depart from the Heavenly Sword Sect.',
    },
    {
      kind: 'event',
      hint: 'Return to the Spirit Fields with what you and Zhiwu learned.',
      event: {
        location: herbGardenName,
        steps: [
          { kind: 'setMultiCharacter', left: [zhiwuName], right: [huaTongName] },
          {
            kind: 'text',
            text: 'The irrigation water smells of turned earth, familiar after the dry air of the expedition. You settle on the sun-warmed edge of the channel beside Zhiwu. Hua Tong sets a basin between your feet, and he dips a root into it to draw on the paving. The wet line darkens the stone as he traces your route.',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'worried',
            text: '"HERE WE ENTERED. HERE WE CAME OUT." Zhiwu brings the line round to your boot. "TELL CREATOR. WE FOUND OUR OWN WAY THROUGH."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Trace the route beside his root. "We had to work out where we could safely go."',
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    text: '"TOOK TOO MUCH QI AT FIRST. FRIEND-RIVAL HELD MY LEAF WHILE ZHIWU LET IT OUT."',
                  },
                  {
                    kind: 'speech',
                    character: huaTongName,
                    text: '"And you waited for him to learn it?" Hua Tong looks up at you, then rubs a thumb through a stray mark. "Good. I am glad."',
                  },
                ],
              },
              {
                text: '"We kept looking for the way home. Zhiwu helped us reach it."',
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    text: 'Zhiwu taps the end of the line. "ZHIWU CAME BACK. WITH FRIEND-RIVAL. WITH WHAT WE LEARNED."',
                  },
                  {
                    kind: 'speech',
                    character: huaTongName,
                    pose: 'examining',
                    text: 'Hua Tong lowers a hand towards the wet drawing, holding it just above the stone. "Yes. I see."',
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'worried',
            text: '"But they could have pulled you out." Hua Tong presses a fingertip onto the mark beside your boot. "The expedition organisers. If you had fallen, they could have brought you home. Inside me, you would have to reach safety yourself."',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'offering',
            text: 'Zhiwu nudges the basin towards that outstretched hand. "THEN SHOW ME WHERE IT IS."',
          },
          {
            kind: 'text',
            text: 'You shift your feet to give Hua Tong room. Their damp sleeve brushes your ankle as they kneel, and the first green mark appears beneath their fingertip. More follow it across the paving. Each gives off a little warmth against your shins. At the furthest mark, Hua Tong stops to catch their breath.',
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'smiling',
            text: '"Come back along this route if you are hurt." Hua Tong draws a circle close to their knee. "I can sustain this ground. These other marks are where the incursions press against me. You will have to see for yourself what has come through."',
          },
          { kind: 'speech', character: zhiwuName, text: `"YOU HAVE LIVED WITH ALL OF THESE?"` },
          { kind: 'speech', character: huaTongName, text: `"For some time."` },
          {
            kind: 'speech',
            character: zhiwuName,
            text: 'Zhiwu reaches over your knee to touch the furthest mark. "WHEN YOU CARRIED ME TO THE TOMB. WERE THESE HERE THEN?"',
          },
          {
            kind: 'speech',
            character: huaTongName,
            text: '"Some of them."',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'startled',
            text: '"YOU CARRIED ME ALL THAT WAY." His root draws back across your knee, leaving a damp streak. "ZHIWU COULD HAVE HELPED YOU SOONER."',
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'worried',
            text: '"You could barely stand."',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'smiling',
            text: '"I CAN HELP NOW." Zhiwu gets up beside you. "LET ME."',
          },
          {
            kind: 'text',
            text: 'Hua Tong draws their hand back from the marks, leaving the route clear. You brush grit from your palms as you stand. Before you can step back, Zhiwu winds a root around your wrist.',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'smiling',
            text: '"KEEP GROWING, FRIEND-RIVAL." The root tightens once, its fine hairs prickling your skin. "ZHIWU WILL ASK FOR A BATTLE WHEN I COME BACK."',
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'offering',
            text: '"Let go of them first, Zhiwu." Hua Tong holds out a hand beside yours.',
          },
          {
            kind: 'text',
            text: "The root slips from your wrist into Hua Tong's palm. You hear his leaves folding, the familiar papery rustle growing fainter as green light gathers around him. His outline contracts until the last curled leaf rests against Hua Tong's fingers, then sinks beneath the skin. Water continues to trickle through the channel beside your feet.",
          },
          { kind: 'setCharacter', character: huaTongName },
          { kind: 'breakParty', character: zhiwuName },
          { kind: 'flag', flag: zhiwuEnteredInnerWorld, value: 'month', global: true },
          { kind: 'updateCharacterDefinition', character: zhiwuName },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'offering',
            text: 'Hua Tong keeps their hand open. "You can leave the basin there, disciple." They look down at the marks drying on the stone. "Come and see me when you pass this way."',
          },
          { kind: 'clearCharacter' },
        ],
      },
    },
    {
      kind: 'wait',
      hint: 'Wait for Zhiwu to return.',
      months: 36,
    },
    {
      kind: 'event',
      hint: 'Return to the Spirit Fields to meet Zhiwu.',
      event: {
        location: herbGardenName,
        steps: [
          { kind: 'setMultiCharacter', left: [huaTongName], right: [zhiwuName] },
          {
            kind: 'text',
            text: 'You hear water rushing before you reach the workbench. Hua Tong is lifting a sluice board from the channel, dark mud dripping from it onto their bare feet. They wave you over with their free hand. Halfway through setting the board down, they press that hand to their chest.',
          },
          {
            kind: 'text',
            text: 'Green light spills across the wet paving, and Zhiwu unfolds into the narrow space between you. You catch him beneath a curl of leaves. A split in his stem catches your sleeve, smearing it with sticky sap that smells sharply of resin. Several leaf stalks end in pale, hardened stumps.',
          },
          { kind: 'speech', character: zhiwuName, pose: 'worried', text: `"FRIEND-RIVAL. ZHIWU FAILED."` },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'worried',
            text: '"Hold him a little higher." Hua Tong reaches beneath your arm, lifting a trailing root clear of the paving. "There. Against me, Zhiwu. Let me see."',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            text: 'Zhiwu pushes a root against their wrist. "WAIT. ONE IS LEFT. ZHIWU CLEARED THE OTHERS. THE LAST..." His leaves scrape against your collar as he turns towards you. "TOO STRONG, FRIEND-RIVAL."',
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'examining',
            text: '"I know what you cleared. I felt it." Hua Tong cups the damaged root in both hands. "I slept through the night. I opened ground I had given up for lost. Disciple, help me lower him to the water."',
          },
          { kind: 'speech', character: zhiwuName, text: `"CAN YOU ADVANCE?"` },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'worried',
            text: 'Hua Tong\'s thumbs stop moving over the root. "With that one still there? No."',
          },
          { kind: 'speech', character: zhiwuName, pose: 'stern', text: `"THEN I MUST GROW STRONGER."` },
          {
            kind: 'text',
            text: 'You lower him onto the edge of the channel together. Cool water runs over your fingers as you ease his roots into it, carrying loose flakes of bark downstream. He keeps a root hooked around your wrist while Hua Tong picks grit from a split. Each tug brings a small twitch against your skin.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Hold his root steady. "Was the last one responsible for these?"',
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    pose: 'worried',
                    text: '"ITS SHELL CLOSED ON MY LEAVES." Zhiwu lifts one of the broken stalks beside your hand. "ZHIWU PULLED FREE. THE LEAVES STAYED BETWEEN THE PLATES."',
                  },
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    pose: 'worried',
                    text: '"GREW MORE. WENT BACK." He lowers the stalk into the water. "THREE TIMES. LAST TIME, I HAD JUST ENOUGH LEFT TO REACH THE WAY HOME."',
                  },
                ],
              },
              {
                text: '"Rest your weight on me. When you are ready, we can work on beating it together."',
                children: [
                  {
                    kind: 'speech',
                    character: zhiwuName,
                    pose: 'stern',
                    text: '"I AM READY NOW." His root pulls against your wrist. "I KNOW HOW IT FIGHTS. ZHIWU WILL SHOW YOU HOW IT MOVED."',
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'worried',
            text: '"Another attempt can wait until these roots have healed."',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'worried',
            text: `"WILL YOU DISCUSS IT? OR WILL YOU KEEP SAYING THAT UNTIL I STOP ASKING?"`,
          },
          {
            kind: 'speech',
            character: huaTongName,
            pose: 'thoughtful',
            text: 'Hua Tong sits back on their heels. For a while you hear only water running over the roots in your hands. "Ask me tomorrow," they say. "I will tell you what I can feel of it. We will begin there."',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            text: 'Zhiwu loosens his grip on your wrist. "TOMORROW. GOOD."',
          },
          {
            kind: 'text',
            text: 'A folded leaf catches against your shoulder as Zhiwu works it loose from his back. You take its ridged stem, feeling the smooth new growth beneath the sap on your palms. It opens across the channel with a deep rustle. Smaller leaves spread along its edges, and a cool draught lifts your wet sleeve as the whole thing rises against your hand.',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            pose: 'offering',
            text: '"YOURS. ZHIWU GREW IT WHILE RESTING." He nudges the stem further into your grip. "TRY FEEDING IT QI. THE LITTLE LEAVES OPEN AROUND YOU. THEY KEPT ME SHELTERED WHILE I MENDED."',
          },
          {
            kind: 'speech',
            character: zhiwuName,
            text: '"YOU CAN GO FURTHER ON THIS ONE." Zhiwu settles his roots back into the water. "TAKE ME TOO, NEXT TIME. I STILL HAVE MUCH TO LEARN."',
          },
          { kind: 'addItem', item: { name: firmamentZhiwuLeaf.name }, amount: '1' },
          { kind: 'flag', flag: huaTongRemainingIncursions, value: '1', global: true },
          { kind: 'flag', flag: zhiwuReturnedFromInnerWorld, value: 'month', global: true },
          { kind: 'updateCharacterDefinition', character: zhiwuName },
          { kind: 'analytics', type: 'progression', eventName: 'wanderingHerb4Complete' },
          { kind: 'clearCharacter' },
        ],
      },
    },
  ],
  rewards: [],
};

export const wanderingHerb4Trigger: TriggeredEvent = {
  name: 'wanderingHerb4Introduction',
  trigger: `realm >= pillarCreation && ${wanderingHerbCoreComplete} > 0 && month >= ${wanderingHerbCoreComplete} + 24 && ${zhiwuIncursionQuestStarted} == 0`,
  screens: ['location'],
  locations: [herbGardenName],
  event: {
    location: herbGardenName,
    steps: [
      { kind: 'setMultiCharacter', left: [zhiwuName], right: [] },
      {
        kind: 'text',
        text: 'Zhiwu meets you at the edge of the Spirit Fields. He steps into your path, then looks back between the rows of herbs. When you stop beside him, a root closes around your sleeve.',
      },
      {
        kind: 'speech',
        character: zhiwuName,
        text: '"FRIEND-RIVAL. COME WITH ME." He starts down the path, keeping hold of you. "CREATOR KEEPS SENDING ZHIWU AWAY. SAYS TO TRAIN. THEN SAYS TO REST. ANYTHING TO MAKE ME LEAVE."',
      },
      {
        kind: 'text',
        text: 'He leads you past the plots beside the main path and turns between two beds of tall herbs. Leaves brush your shoulders, releasing a sharp, peppery scent. You are used to Hua Tong appearing at your side before you can look for them. Here, you have to turn sideways to follow Zhiwu through the overgrown path.',
      },
      {
        kind: 'speech',
        character: zhiwuName,
        pose: 'worried',
        text: 'Zhiwu stops where the path narrows. "YOU SAW WHAT CREATOR DID FOR ME AT THE TOMB. PERHAPS THEY WILL LISTEN TO YOU." He releases your sleeve. "ZHIWU HAS TRIED."',
      },
      {
        kind: 'text',
        text: 'Beyond the herbs, Hua Tong stands at a low workbench, pouring water into a clay vessel. Humid heat rises from the seed beds around them. Their eyes lift to yours before you step out onto the paving, and the stream of water stops.',
      },
      { kind: 'setMultiCharacter', left: [zhiwuName], right: [huaTongName] },
      {
        kind: 'speech',
        character: huaTongName,
        pose: 'smiling',
        text: '"You have brought a guest, Zhiwu. How considerate." Hua Tong sets down the jug with a small smile. "But there is very little here to interest you, disciple. Take him out for a while. He has spent quite enough time at my elbow today."',
      },
      {
        kind: 'speech',
        character: zhiwuName,
        text: '"NO." Zhiwu stays beside you at the edge of the paving. "WE CAME TO SPEAK TO YOU."',
      },
      {
        kind: 'speech',
        character: huaTongName,
        pose: 'thoughtful',
        text: 'Hua Tong looks from Zhiwu to you. "Then come here, disciple. Mind the seedlings." They wait for you to pick your way between the trays to the bench.',
      },
      {
        kind: 'text',
        text: 'Hua Tong lifts the vessel to move it aside. Clay knocks against the bench with a hollow clack, and you catch its rim before it tips. Water slops over your fingers. For a moment their hand trembles beneath yours. By the time you look up, Hua Tong is watching you with the same small smile.',
      },
      {
        kind: 'speech',
        character: zhiwuName,
        pose: 'worried',
        text: '"AGAIN." Zhiwu wedges a root beneath the vessel while you set it down. "THAT HAPPENED YESTERDAY. CREATOR SAID REST WOULD HELP."',
      },
      {
        kind: 'speech',
        character: huaTongName,
        pose: 'smiling',
        text: '"And yet these beds insist on needing water." Hua Tong pulls their hand from beneath yours and tucks it into a sleeve. "Thank you, disciple. You can let go now."',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Set the vessel safely on the bench. "How long has this been happening?"',
            children: [
              {
                kind: 'speech',
                character: huaTongName,
                text: '"Long enough for Zhiwu to decide I need supervision." Hua Tong reaches across you for a pruning knife, then rests their hand beside it. "A little spilled water hardly warrants such attention."',
              },
            ],
          },
          {
            text: '"Is this why you keep sending him away?"',
            children: [
              {
                kind: 'speech',
                character: huaTongName,
                text: 'Hua Tong looks past you at Zhiwu. "He has cultivation of his own to attend to. I would rather he did that than stand here watching my hands."',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: zhiwuName,
        pose: 'stern',
        text: '"ZHIWU DID TRAIN. CAME BACK. YOU WERE STILL HERE, HOLDING THE BENCH." His root settles beside your wet hand. "TELL US WHAT IS WRONG. THEN I CAN STOP WATCHING."',
      },
      {
        kind: 'speech',
        character: huaTongName,
        pose: 'thoughtful',
        text: 'Hua Tong leaves the knife where it lies. "You helped bring him home, disciple. And now he has brought you to me." Their eyes stay on yours. "Stay, then. I would rather he heard this with you here."',
      },
      {
        kind: 'speech',
        character: huaTongName,
        pose: 'worried',
        text: '"There are incursions within my inner world. I pushed too far preparing for World Shaping, and the Firmament breached it in several places. Holding them back has become... tiring." Hua Tong uncovers their hand and lays it flat on the bench. "To clear them, the life I created would have to go inside. It would have to fight them."',
      },
      { kind: 'speech', character: zhiwuName, pose: 'startled', text: '"ZHIWU?"' },
      {
        kind: 'speech',
        character: huaTongName,
        text: '"Yes. Your soul is bound to mine. You can go where this disciple cannot." Hua Tong reaches towards him. "But you would be facing those things inside me, and I could lose you there."',
      },
      {
        kind: 'speech',
        character: zhiwuName,
        pose: 'startled',
        text: 'Zhiwu draws back, his leaves scraping dryly against one another. "YOU SAID YOU MADE ME TO TEND THE GARDEN."',
      },
      {
        kind: 'speech',
        character: huaTongName,
        text: '"That was what you wanted to do when you first woke. You used to follow me from bed to bed. I thought there would be time to explain the rest."',
      },
      { kind: 'speech', character: zhiwuName, pose: 'stern', text: `"I GREW. YOU KEPT QUIET."` },
      {
        kind: 'speech',
        character: huaTongName,
        pose: 'worried',
        text: '"I watched your core nearly tear you apart." Hua Tong\'s voice cuts across the rattle of his leaves. "I waited a year outside that tomb. Then you came home and began building a pillar of your own. Was I to put you straight back into danger?"',
      },
      {
        kind: 'text',
        text: 'A root tightens around the vessel beside your wrist. Clay grates beneath it, and a little water seeps through a crack onto the bench. You put your palm against the root. It stays rigid beneath your hand.',
      },
      {
        kind: 'speech',
        character: zhiwuName,
        pose: 'worried',
        text: '"BEFORE ZHIWU WOKE. BEFORE THE GARDEN. WAS THIS WHAT YOU WANTED ME FOR?"',
      },
      { kind: 'speech', character: huaTongName, text: `"Yes."` },
      { kind: 'speech', character: zhiwuName, text: `"AND NOW?"` },
      {
        kind: 'speech',
        character: huaTongName,
        pose: 'smiling',
        text: '"Now I wish you would stop gripping that pot before you cut yourself." His root loosens beneath your hand, and Hua Tong slides a folded cloth beneath the crack. "I wanted to advance, Zhiwu. I still do. But I have sat here imagining what I would pull out of my soul if I sent you in too soon. I can bear another year at this realm."',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: '"He has been watching you get worse. Keeping quiet has hurt him too."',
            children: [
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'smiling',
                text: '"ZHIWU WATERED THE BEDS. KEPT EVERYONE AWAY WHILE YOU RESTED. YOU COULD HAVE TOLD ME THEN."',
              },
            ],
          },
          {
            text: 'Sit on the edge of the paving beside Zhiwu. "You can take your time. I can stay."',
            children: [
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'bowing',
                text: 'Zhiwu lowers himself beside your knee, close enough for a leaf to catch against your sleeve. "YOU MADE ME. ZHIWU REMEMBERS WHO HELD THE FIRST LEAVES OPEN. THIS IS MUCH TO HEAR."',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: zhiwuName,
        text: '"THEN HELP ZHIWU GET READY." He draws his root away from the cracked vessel. "YOU KNOW WHAT IS IN THERE. TELL ME WHAT I NEED TO LEARN."',
      },
      {
        kind: 'speech',
        character: huaTongName,
        text: '"For a start, how to explore a world you know nothing about. Where you can draw qi safely. When to press on, and when to turn back." Hua Tong looks towards you. "The Heavenly Sword Sect sends expeditions into other worlds. Would you take him with you?"',
      },
      {
        kind: 'speech',
        character: huaTongName,
        pose: 'worried',
        text: '"Zhiwu, I am asking you to do this before you enter my world. Test your cultivation out there. Grow stronger, with someone beside you who can help when you reach your limits." Hua Tong rests their uncovered hand beside his root. "I can describe the incursions to you. I cannot give you that experience."',
      },
      {
        kind: 'speech',
        character: zhiwuName,
        pose: 'worried',
        text: '"AND WHEN I COME BACK? WILL WE PREPARE, OR WILL YOU FIND SOMEWHERE ELSE TO SEND ME?"',
      },
      {
        kind: 'speech',
        character: huaTongName,
        text: '"We will prepare. Bring me what you learned, and I will show you where you would have to go."',
      },
      {
        kind: 'speech',
        character: zhiwuName,
        pose: 'offering',
        text: 'Zhiwu turns to you. "YOU HEARD THAT, FRIEND-RIVAL. REMEMBER IT." He holds out a root. "WILL YOU TAKE ME?"',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Come with me, Zhiwu. We will find out together."`,
            children: [
              {
                kind: 'speech',
                character: zhiwuName,
                pose: 'smiling',
                text: '"GOOD. IF YOU NEED PILLS FOR THE JOURNEY, ZHIWU WILL HELP AT YOUR CAULDRON." His root curls around your hand. "AND WE WILL TRAIN ON THE WAY. I WANT TO COME BACK READY."',
              },
            ],
          },
        ],
      },
      { kind: 'flag', flag: zhiwuIncursionQuestStarted, value: '1', global: true },
      { kind: 'progressRelationship', character: zhiwuName },
      { kind: 'updateCharacterDefinition', character: zhiwuName },
      { kind: 'quest', quest: wanderingHerb4Quest.name },
      { kind: 'clearCharacter' },
    ],
  },
};
