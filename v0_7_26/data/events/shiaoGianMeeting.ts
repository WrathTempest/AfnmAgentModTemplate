import { fallenNobleBackground } from '../childBackgrounds';
import { GameEvent, TriggeredEvent } from '../../types/event';
import { shiaoGian } from '../characters/shiaoGian/shiaoGian';
import { shiaoGianUnlocked } from '../characters/shiaoGian/shiaoGianFlags';
import { nineMountainSectName } from '../locations/locationNames';
import { tutorialCompleteMonth } from '../quests/questFlags';
import { backgroundFlag, flag } from '../../util/flag';
import { fadingClouds } from '../items/mount/fadingCloud';

const equippedCloudCondition = fadingClouds
  .map((cloud) => `equipped_${flag(cloud.name)}`)
  .join(' || ');

const shiaoGianMeeting: GameEvent = {
  recapMetric: 'shiaoGianHarassment',
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: 'As you enter the sect, a sneering voice calls from one side.',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `(${equippedCloudCondition}) && mount >= qiCondensation`,
          children: [
            {
              kind: 'speech',
              character: shiaoGian.name,
              pose: 'smug',
              text: `You turn towards the voice and find a young man flanked by two others. His gaze travels over your cloud before settling on you. "Who let you ride that into the sect? A mount like that belongs beneath a Gian. Lu says the Elder dragged you in from some village."`,
            },
          ],
        },
        {
          condition: equippedCloudCondition,
          children: [
            {
              kind: 'speech',
              character: shiaoGian.name,
              pose: 'smug',
              text: `You turn towards the voice and find a young man flanked by two others, looking down at your cloud. "Well, well. The bumpkin even brought a scrap of cloud to ride. Lu says the Elder dragged you here. Did you think that made you one of us?"`,
            },
          ],
        },
        {
          condition: backgroundFlag(fallenNobleBackground.name),
          children: [
            {
              kind: 'speech',
              character: shiaoGian.name,
              pose: 'smug',
              text: `You turn towards the voice and find a young man flanked by two others. "Well, well. Your house falls apart and you crawl into our sect. I suppose the Fifth Elder took pity on you. Lu says you'll be an embarrassment."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: shiaoGian.name,
              pose: 'smug',
              text: `"Well well well, look who it is. A backwater bumpkin has crawled into the sect." You turn to find a young man, flanked by two others, an arrogant smirk on his face.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"You got a problem?"`,
          children: [
            {
              kind: 'speech',
              character: shiaoGian.name,
              pose: 'stern',
              text: `The smirk drops from his face. "You'd best watch your tongue in front of your betters, or you may just lose it".`,
            },
          ],
        },
        {
          text: `"Who are you?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: shiaoGian.name,
      pose: 'smug',
      text: `"I am ${shiaoGian.name} and my brother has told me about you, and the embarrassment you'll be to the sect. I will not let that happen, so I hope you take the initiative and leave before I need to take action. You do not belong here, don't make a fool of yourself."`,
    },
    {
      kind: 'flag',
      flag: shiaoGianUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'shiaoGianMeeting',
    },
    {
      kind: 'markDidEncounter',
      character: shiaoGian.name,
    },
    {
      kind: 'text',
      text: 'With a final sneer in your direction, he turns and strides off, the two lackeys following along behind him.',
    },
  ],
};

export const shiaoGianMeetingTrigger: TriggeredEvent = {
  event: shiaoGianMeeting,
  name: 'shiaoGianMeeting',
  trigger: `(month - ${tutorialCompleteMonth}) >= 2`,
  screens: ['location'],
  locations: [nineMountainSectName],
};
