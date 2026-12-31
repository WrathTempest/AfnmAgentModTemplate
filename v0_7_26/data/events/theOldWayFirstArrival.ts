import { GameEvent, TriggeredEvent } from '../../types';
import { jadeSerpentInnerDiscipleName } from '../characters/jadeSerpent/jadeSerpentInnerDisciple';
import { jadeSerpentSectName, patrolRoadName } from '../locations/locationNames';
import { wuCuihuaName, yanMuName } from '../characters/characterNames';
import { theOldWayQuest } from '../quests/theOldWay/theOldWayQuest';
import { firstJadeSerpentArrival, theOldWayStarted } from '../quests/questFlags';

const theOldWayFirstArrivalEvent: GameEvent = {
  location: jadeSerpentSectName,
  steps: [
    {
      kind: 'text',
      text: `The sect courtyard runs hot with voices. Cultivators stand packed shoulder to shoulder in front of a low platform at the far end, easily two hundred of them, most in the travel-stained colours of outside sects and free cultivators. The Jade Serpent's own disciples in dark green hold a loose cordon along the edges, hands resting on the hilts of sheathed weapons. Behind the platform the great hall rises in three tiers of green-glazed roof, jade lanterns hanging at the eaves on a slow swing in the afternoon air.`,
    },
    {
      kind: 'text',
      text: `You take a place at the back of the crowd as an inner disciple steps up to the centre of the platform with a notice scroll open in both hands. The murmur drops as the reading begins.`,
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      pose: 'shouting',
      text: `"By order of Sect Leader ${wuCuihuaName}, the elder ${yanMuName} is cast from the Jade Serpent for the practice of demonic cultivation against the disciples of this sect. His name is struck from the rolls. His chamber is sealed. His seat is broken. He is to be treated as an enemy of the sect on first sight."`,
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      pose: 'pointing',
      text: `"A public contract is opened on his head. Proof of his death, brought to this gate, will be paid in spirit stones and Serpent Tokens at the rate fitting an elder of this sect. The trail begins at the ${patrolRoadName}, that is his last known sighting. Any cultivator strong enough to take the contract may sign at the foot of the platform."`,
    },
    {
      kind: 'text',
      text: `The reader lowers the scroll. Some of the outside cultivators turn and walk back toward the gate. Others stay where they are and talk in low voices to whoever stands beside them. A handful step forward toward a clerk who has set out a roll of paper and an inkstone at the foot of the platform.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Step forward and sign for the contract.`,
          children: [
            {
              kind: 'text',
              text: `You take your place in the short line at the clerk's table. The two ahead of you give their names quietly, take a copy of the contract terms on a strip of pale paper, and step away to one side. When you reach the front you give your name and your sect or affiliation, and the clerk writes it with eyes fixed on the page. He hands you your own strip of contract terms and slides the roll forward for the next cultivator in line.`,
            },
            {
              kind: 'quest',
              quest: theOldWayQuest.name,
            },
            {
              kind: 'flag',
              flag: theOldWayStarted,
              value: '1',
              global: true,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `The crowd is thinning as you step away from the clerk's table. The reader has been working down the short line of cultivators who signed, exchanging a few quiet words with each in turn. When the cultivator ahead of you finishes and takes their leave, he turns toward you.`,
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      pose: 'shouting',
      text: `"Outside cultivator. A moment of your time. Every signer gets a briefing with the contract. Ask what you need to ask, and I will answer where I am permitted."`,
    },
    {
      kind: 'label',
      label: 'questions',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Is there anything in the forest I should be ready for?"`,
          showCondition: 'hazardAsked == 0',
          children: [
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              text: `"The Jade Bloom. You will see it in the trees an hour off the road, jade veins running up through the bark, jade crusting at the base of every trunk. Breathing the Bloom for an hour leaves permanent saturation in your channels. Buy two Bloomward Flares from the market before you walk the road. Light one if you sit down to rest under the trees. Each flare buys you an hour of clean breathing."`,
            },
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              pose: 'pointing',
              text: `"Beyond that, just beware of wandering too deep into the forest. It's easy to lose your way, and the deeper you go the more dangerous it gets. The jaderend stalkers and bloom-touched reavers are the least of it. The bloom... it has changed it all. Though, if you are going to hunt Yan Mu I'm sure you can take care of yourself."`,
            },
            {
              kind: 'flag',
              flag: 'hazardAsked',
              value: '1',
              global: false,
            },
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              text: `"Anything else?"`,
            },
            {
              kind: 'gotoLabel',
              label: 'questions',
            },
          ],
        },
        {
          text: `"What can you tell me about Yan Mu himself?"`,
          showCondition: 'yanMuAsked == 0',
          children: [
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              text: `"An elder of the sect. Pillar Creation Late when I was admitted, broken through to Life Flourishing a year and a half ago. He came up through the patrols and held the western perimeter for forty years, then earned his elder post once his cultivation had steadied. I hear he was once considered a prodigy, solidly on track to become sect leader one day."`,
            },
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              pose: 'shrugging',
              text: `"What happened to him since, I do not know. All that matters is the sect leader has declared him dead, and it is ours, and your, job to ensure the sect leader spoke true. If you need to know anything further about him, ask the bounty office when you bring his body back."`,
            },
            {
              kind: 'flag',
              flag: 'yanMuAsked',
              value: '1',
              global: false,
            },
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              text: `"Anything else?"`,
            },
            {
              kind: 'gotoLabel',
              label: 'questions',
            },
          ],
        },
        {
          text: `"What can you tell me about the ${patrolRoadName}?"`,
          showCondition: 'perimeterAsked == 0',
          children: [
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              pose: 'pointing',
              text: `"The ${patrolRoadName} runs the western edge of the forest from this gate from the edge of the Lu Yu Shan range down to the plains to the south. Yan Mu once was the head of the patrols for many years. He knows the trail and its surroundings like the back of his hand. But, that was where he was last seen, so that is where the hunt must begin."`,
            },
            {
              kind: 'flag',
              flag: 'perimeterAsked',
              value: '1',
              global: false,
            },
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              text: `"Is there anything else?"`,
            },
            {
              kind: 'gotoLabel',
              label: 'questions',
            },
          ],
        },
        {
          text: `"What does the sect offer outside cultivators?"`,
          showCondition: 'facilitiesAsked == 0',
          children: [
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              pose: 'pointing',
              text: `"The request board provides patrol and clearing contracts. The market is up the inner stair, paid in Serpent Tokens which the board pays out in. Bloomward Flares are in stock for those walking deep in the forest, and I would advise you to keep two on your person at all times. It does not pay to encourage the bloom to take root."`,
            },
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              text: `"The Cleansing Chamber opens to outside cultivators once the sect considers you to be of value. A friend. Bring back contracts cleanly and soon enough you will find yourself an honourary member."`,
            },
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              pose: 'shrugging',
              text: `"Beyond that, well. Prove yourself to be of value and you will find out more."`,
            },
            {
              kind: 'flag',
              flag: 'facilitiesAsked',
              value: '1',
              global: false,
            },
            {
              kind: 'speech',
              character: jadeSerpentInnerDiscipleName,
              text: `"Is there anything else?"`,
            },
            {
              kind: 'gotoLabel',
              label: 'questions',
            },
          ],
        },
        {
          text: `"Nothing for now. I should get moving."`,
          children: [],
        },
      ],
    },
    {
      kind: 'flag',
      flag: firstJadeSerpentArrival,
      value: '1',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'theOldWayFirstArrival',
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      text: `"Good. Walk light on the patrol road and keep your weapons close. Yan Mu is dangerous. Bring his body back to this gate, and the sect will be in your debt."`,
    },
  ],
};

export const theOldWayFirstArrivalTrigger: TriggeredEvent = {
  event: theOldWayFirstArrivalEvent,
  name: 'theOldWayFirstArrivalEvent',
  trigger: `1`,
  screens: ['location'],
  locations: [jadeSerpentSectName],
};
