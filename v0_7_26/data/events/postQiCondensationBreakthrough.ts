import { GameEvent, TriggeredEvent } from '../../types/event';
import { realmToName, realmToTier } from '../../types';
import { tidaoFeng } from '../characters/tidaoFeng/tidaoFeng';
import { nineMountainSectName, tombOfLuBuLinName } from '../locations/locationNames';
import { corruptVoidKeyIII, voidKeyIII } from '../mysticalRegion/keys/voidKey';
import { tieOfFateIComplete, tieOfFateII } from '../quests/tieOfFate';
import { shenHendaArrivalComplete } from '../quests/questFlags';

const postQiCondensationBreakthroughEvent: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: `As you leave the cultivation chamber, ${tidaoFeng.name} is waiting outside for you once more.`,
    },

    {
      kind: 'conditional',
      branches: [
        {
          condition: 'monthsSincePreviousBreakthrough < 30',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: '"Ah, there you are, my talented disciple. I sensed your breakthrough from afar. To reach <rlm>Qi Condensation (III)</rlm> at such speed is a feat few in the sect can match."',
            },
          ],
        },
        {
          condition: 'monthsSincePreviousBreakthrough < 60',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: '"Ah, there you are, my disciple. I sensed your breakthrough from afar. You have climbed higher than most manage in this stretch of years. Well done."',
            },
          ],
        },
        {
          condition: 'monthsSincePreviousBreakthrough < 120',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: '"Ah, there you are, my disciple. I sensed your breakthrough from afar. A dependable pace, slow enough to be sure of each step. That is no small virtue."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'smiling',
              text: '"Ah, there you are, my disciple. I sensed your breakthrough from afar. It has taken some time, but I am glad you made it here at last."',
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Thank you, Fifth Elder."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      text: '"You are welcome, but your thanks are not needed. All I require is your efforts to fulfil the task I have for you. Come, walk with me." She turns sharply, gesturing to you, and leads you down the steps back towards the sect.',
    },
    {
      kind: 'text',
      text: 'Blossoms swirl around the pair of you as walk, spiralling out from her clothing in a constant delicate wave. As you breathe in their fragrance, you feel something worming its way into your mind. Whispering to you with faint words that dance behind your eyes.',
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'thoughtful',
      text: '"Disciple, are you well?" Tidao asks, her voice snapping you from your reverie.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Your blossoms..."`,
          condition: {
            kind: 'affinity',
            element: 'blossom',
            amount: 75,
          },
          hideIfDisabled: true,
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'startled',
              text: '"Your affinity is so high already?" She says, reaching out and caressing a hand through the fragrant stream. "You certainly <i>are</i> a promising one."',
            },
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'stern',
              text: 'Turning to face you, her eyes bore into yours. Intense and beautiful and powerful. "But be careful, pushing your soul beyond the limits of your realm like that. Stronger cultivators than yourself have lost their minds, and their cultivation, to such hubris."',
            },
          ],
        },
        {
          text: `"It was nothing"`,
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              text: '"Well, then let us continue."',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'You walk on in silence for minutes more, passing between the overhanging eaves of the outer circle of sect training and storage halls, and into the wide courtyard beyond. Only then does Tidao speak again.',
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'smiling',
      text: '"You have a spark within you. A touch of the heavens. It is clear that you gained more from the moment that we met than you have admitted." She flashes a hungry look towards you, only for it to vanish so fast you almost convince yourself you imagined it.',
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'offering',
      text: '"And it is that spark, that drive, that will aid you to sever this Tie of Fate between us." With a flourish, she produces a strange object from her spatial ring, handing it to you.',
    },
    {
      kind: 'addItem',
      item: {
        name: corruptVoidKeyIII.name,
      },
      amount: '1',
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      text: `"That is a Twisted Void Key, allowing entrance into a very specific <loc>Mystical Region</loc> within the <loc>${tombOfLuBuLinName}</loc> to the west of Shen Henda City. If you reach its end, you will be able to acquire a particular item. A fist sized orb containing what seems to be a blazing star of energy. I want that, and you will get it for me."`,
    },
    {
      kind: 'flag',
      flag: tieOfFateIComplete,
      value: '1',
      global: true,
    },
    {
      kind: 'quest',
      quest: tieOfFateII.name,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Why is it so important?"`,
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'thoughtful',
              text: `"A tribulation such as what you absorbed only comes once in hundreds of years. Without its power to form a <itm>Pillar Shard</itm>, I am forced to turn to alternative sources. But you have no need to know the specifics, all you should concern yourself with is completing this task."`,
            },
          ],
        },
        {
          text: `"As you wish, Fifth Elder"`,
          children: [],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: shenHendaArrivalComplete,
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'pointing',
              text: `"I hear you've already been travelling north. Go to the west of Shen Henda city, and you will arrive at the tomb. I would advise you try some less dangerous keys first, before you attempt the realm in <i>that</i> one. It will be quite the challenge, but one I am sure you can overcome."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: tidaoFeng.name,
              pose: 'pointing',
              text: `"You will find that the gates to the Mountain View Pass are now open to you, and the northern road beyond that. When you reach Shen Henda city, travel west, and you will arrive at the tomb. I would advise you try some less dangerous keys first, before you attempt the realm in <i>that</i> one. It will be quite the challenge, but one I am sure you can overcome."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'stern',
      text: `"And if the Region does somehow prove too much, bring me another <itm>${voidKeyIII.name}</itm> here in the sect and I will twist it for you. I will do this again and again, as many times as is required for you to succeed."`,
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'pointing',
      text: `"Oh, and it should go without saying, but this task must be completed <i>before</i> you break through to <rlm>${realmToName['coreFormation']} (${realmToTier['coreFormation']})</rlm>. You will be unable to access the depths of the region once your power has crossed that threshold. The formation will simply not allow it. Not even a recipe such as I have... <i>liberated</i> from the Lin can overcome the designs of the emperor."`,
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'smiling',
      text: `"Good luck, disciple." She says with an intense smile. "I know you will not disappoint."`,
    },
    {
      kind: 'text',
      text: 'Then, blossoms explode out to envelop her, and she is gone.',
    },
  ],
};

export const postQiCondensationBreakthroughEventTrigger: TriggeredEvent = {
  event: postQiCondensationBreakthroughEvent,
  name: 'postQiCondensationBreakthroughEvent',
  trigger: 'realm == qiCondensation && earlyMysticalRegionTidaoFengMeetEventStarted == 0',
  screens: ['location'],
  locations: [nineMountainSectName],
};
