import { TalkCharacterInteraction } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';
import { Realm, RealmProgress } from '../../../../types/realm';
import { createBeatenBranch } from './createBeatenBranch';
import { shiaoGianName } from '../shiaoGianFlags';

export const createAttackEncounter = (
  realm: Realm,
  realmProgress: RealmProgress,
): TalkCharacterInteraction => ({
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `As you approach ${shiaoGianName}, he looks up at you with a sneer.`,
    },
    {
      kind: 'rankReactiveDialogue',
      playerBelow: [
        {
          kind: 'speech',
          character: shiaoGianName,
          pose: 'smug',
          text: `"Well, look who it is. The backwater bumpkin, unaware of how much they are embarrassing the sect with their mere presence. What do you want? If you've come to demand respect, find someone your own size. I have no patience for a junior who mistakes noise for authority."`,
        },
      ],
      playerEqual: [
        {
          kind: 'speech',
          character: shiaoGianName,
          pose: 'smug',
          text: `"Well, look who it is. A disciple who thinks matching my rank makes us equals. What do you want? The badge only makes this conversation longer, not more important. Say your piece before I decide you are wasting my time."`,
        },
      ],
      playerAbove: [
        {
          kind: 'speech',
          character: shiaoGianName,
          pose: 'smug',
          text: `"So the sect's newest favourite has come looking for me. What do you want? If this is about my place in the sect, keep the lecture short. Your promotion may impress the elders, but it does not give you leave to order me around."`,
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Nothing. You approached me."`,
          children: [
            {
              kind: 'text',
              text: `${shiaoGianName} frowns for a moment, then spits at your feet.`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: '"Then stop wasting my time. If you have nothing to say, get out of my sight."',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"It's time for you to learn some respect!"`,
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'sectRankRelation == -1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'angry',
                      text: `His eyes flash with fury. "Watch your tongue in front of your betters, worm!"`,
                    },
                  ],
                },
                {
                  condition: 'sectRankRelation == 0',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'stern',
                      text: `His eyes narrow. "Watch your tongue. You are challenging me, not someone you can order around."`,
                    },
                  ],
                },
                {
                  condition: 'sectRankRelation == 1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'stern',
                      text: `His eyes narrow. "Is that what your promotion taught you? Pick a fight, then hide behind your rank?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [],
                },
              ],
            },
            {
              kind: 'markDidEncounter',
              character: shiaoGianName,
            },
            {
              kind: 'fightCharacter',
              character: shiaoGianName,
              victory: createBeatenBranch(realm, realmProgress),
              defeat: [
                {
                  kind: 'text',
                  text: `You fall before ${shiaoGianName}, and he saunters over to stand above you, glowering fiercely.`,
                },
                {
                  kind: 'speech',
                  character: shiaoGianName,
                  pose: 'stern',
                  text: '"You are a disgrace. Leave the sect before you humiliate yourself any further."',
                },
                {
                  kind: 'reputation',
                  amount: '-1',
                  name: nineMountainSectName,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
});
