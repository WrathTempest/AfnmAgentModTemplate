import { GameEvent, TriggeredEvent } from '../../types/event';
import { realmToName, realmToTier } from '../../types';
import { tidaoFeng } from '../characters/tidaoFeng/tidaoFeng';
import { tombOfLuBuLinName } from '../locations/locationNames';
import { corruptVoidKeyIII, voidKeyIII } from '../mysticalRegion/keys/voidKey';
import { tieOfFateIComplete, tieOfFateII } from '../quests/tieOfFate';
import { mysticalRegionProgress } from '../quests/questFlags';

const earlyMysticalRegionTidaoFengMeetEvent: GameEvent = {
  location: tombOfLuBuLinName,
  steps: [
    {
      kind: 'text',
      text: `As you leave the mystical region, you find ${tidaoFeng.name} waiting beside the entrance of the chamber.`,
    },

    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'smiling',
      text: '"Ah, there you are, my talented disciple. I had heard I might find you here. Your abilities have far exceeded the expectations of your realm."',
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
      text: '"You are welcome, but your thanks are not needed. All I require is your efforts to fulfil the task I have for you. Come, walk with me." She turns sharply, gesturing to you, and leads you out of the stone chamber and into the courtyards of the tomb.',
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
      text: 'You walk on in silence for minutes more, passing through ornately carved corridors and into the wide courtyard beyond. Only then does Tidao speak again.',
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
      pose: 'pointing',
      text: `"That is a Twisted Void Key, allowing entrance into a very specific <loc>Mystical Region</loc>. If you reach its end, you will be able to acquire a particular item. A fist sized orb containing what seems to be a blazing star of energy. I want that, and you will get it for me."`,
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
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'smiling',
      text: `"You have already proven yourself capable of overcoming this challenge, so I expect you to not delay. A challenge, to be sure, but one I am sure you can overcome."`,
    },
    {
      kind: 'speech',
      character: tidaoFeng.name,
      pose: 'stern',
      text: `"But, if the Region does somehow prove too much, bring me another <itm>${voidKeyIII.name}</itm> back in the sect and I will twist it for you. I will do this again and again, as many times as is required for you to succeed."`,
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

export const earlyMysticalRegionTidaoFengMeetEventTrigger: TriggeredEvent = {
  event: earlyMysticalRegionTidaoFengMeetEvent,
  name: 'earlyMysticalRegionTidaoFengMeetEvent',
  trigger: `realm < qiCondensation && ${mysticalRegionProgress} >= qiCondensation && postQiCondensationBreakthroughEventStarted == 0`,
  screens: ['location'],
  locations: [tombOfLuBuLinName],
};
