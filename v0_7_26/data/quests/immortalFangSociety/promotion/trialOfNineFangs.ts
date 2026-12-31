import { Quest } from '../../../../types';
import { immortalFangSecretary } from '../../../characters/immortalFangSecretary';
import { immortalFangSocietyName, shenHendaCityName } from '../../../locations/locationNames';

const trialOfNineFangsComplete = 'trialOfNineFangsComplete';

export const trialOfNineFangs: Quest = {
  name: 'Trial of Nine Fangs',
  description:
    'If you wish to enter the Immortal Fang Society you must first pass the Trial of Nine Fangs.',
  category: 'guild',
  guild: immortalFangSocietyName,
  steps: [
    {
      kind: 'event',
      hint: 'Attempt the Trial of Nine Fangs in the Immortal Fang Society of Shen Henda City.',
      completionCondition: trialOfNineFangsComplete,
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: immortalFangSocietyName,
          },
          {
            kind: 'text',
            text: 'You enter the grand halls of the Immortal Fang Society, your path wandering to the trial gates at the far end of the complex. As you enter the final room, a young woman waves you over to where she is sat behind a large desk, a scroll in her hand.',
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'smiling',
            text: `"That bemused, lost look. The First Fang got to you, didn't he?" She chuckles, rolling up the scroll and tapping it against the desk. "You know, you don't have to join if you don't want to, no matter what he might have said."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"In that case, I'll leave."`,
                children: [
                  {
                    kind: 'speech',
                    character: immortalFangSecretary.name,
                    text: `"Ha! fair enough. Take care out there, alright?" She waves you off, turning back to her work.`,
                  },
                  {
                    kind: 'exit',
                  },
                ],
              },
              {
                text: `"I'm here to take the trial."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'stern',
            text: `"Do you even know what we do here?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Fight beasts and protect the world."`,
                children: [
                  {
                    kind: 'speech',
                    character: immortalFangSecretary.name,
                    text: `"In the most reductive sense, yes." She leans back in her chair.`,
                  },
                ],
              },
              {
                text: `"Acquire glory and power."`,
                children: [
                  {
                    kind: 'speech',
                    character: immortalFangSecretary.name,
                    text: `"That might be a side effect, but it isn't our <i>goal</i>." She leans back in her chair.`,
                  },
                ],
              },
              {
                text: `"I don't know."`,
                children: [
                  {
                    kind: 'speech',
                    character: immortalFangSecretary.name,
                    pose: 'smiling',
                    text: `"An honest answer. That's rare." She leans back in her chair.`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'smiling',
            text: `"Long ago, when the world was young, the founder of our society, Bai Yueying, the first First Fang, stood against the beasts ravaging the world. Single-handedly she slew the Nine-Headed Serpent of Mount Xian, a beast that had ascended to the seventh realm of cultivation."`,
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'pointing',
            text: `"Note, I say <i>ascended</i>, not born to such power. The beasts we face are not natural, it is those that seek to break through their boundaries and rise through the realms. We are the shield that stands between them and the world."`,
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            text: `"Bai Yueying realized the need for a specialized group to handle such threats, armed with the very best in weaponry we can produce. That is us, the Immortal Fang Society. What we do is dangerous, deadly, and often thankless. But it is necessary."`,
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'smiling',
            text: `"With that in mind, do you still wish to join?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"No, I don't think so."`,
                children: [
                  {
                    kind: 'speech',
                    character: immortalFangSecretary.name,
                    pose: 'smiling',
                    text: `"A wise answer. I wish you luck in your future endeavours." She waves you off, turning back to her work.`,
                  },
                  {
                    kind: 'exit',
                  },
                ],
              },
              {
                text: `"Yes, I do."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            text: `"Alright, alright. In that case I'll need your name for the records." She unfurls the scroll, before handing you a brush already dipped in ink. The moment you sign, she rolls the scroll back up and tucks it under her arm, gesturing to the door behind her.`,
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'pointing',
            text: `"So, the trial. The beasts we fight are powerful, and they will only grow in their power as they overcome challenges and consume the bodies of cultivators. And that leads me to our first tenet, the one you must always keep in mind at all times."`,
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'stern',
            text: `She turns and focuses her gaze on you. "<b>Stay Alive</b>". That is the first and most important rule of the Immortal Fang Society. If you die, you are doing nothing but feeding those that would burn this world to the ground. With that in mind, the Trial is simple. Stand nine rounds against me, and you will have passed."`,
          },
          {
            kind: 'fightCharacter',
            character: immortalFangSecretary.name,
            victory: [
              {
                kind: 'speech',
                character: immortalFangSecretary.name,
                pose: 'smiling',
                text: `"A most impressive showing. You fight like that, and no beast will be able to fell you." She stands, brushing herself off. "Welcome to the Immortal Fang Society, Fang Initiate."`,
              },
              {
                kind: 'advanceGuildRank',
                guild: immortalFangSocietyName,
              },
              {
                kind: 'speech',
                character: immortalFangSecretary.name,
                text: `"Now you can visit our store, and get yourself kitted out with the very best our researchers have developed over the centuries. Once you are ready, take on the tasks we have available, and show the world what you are made of. Good luck out there, and remember, <b>Stay Alive</b>."`,
              },
              {
                kind: 'flag',
                flag: trialOfNineFangsComplete,
                value: '1',
                global: true,
              },
            ],
            defeat: [
              {
                kind: 'speech',
                character: immortalFangSecretary.name,
                text: `"Ah shame, I think you aren't quite ready to be one of us. But that's alright, not everyone is cut out for the life of a Fang." She waves you off, turning back to her work.`,
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};
