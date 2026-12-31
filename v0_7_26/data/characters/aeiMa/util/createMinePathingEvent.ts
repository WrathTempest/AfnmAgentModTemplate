import { CharacterEncounter } from '../../../../types/character';
import { Realm, RealmProgress } from '../../../../types/realm';
import { getNumericReward } from '../../../../util/getNumericReward';
import { flare } from '../../../items/flares/flares';
import { spiritOreMineName } from '../../../locations/locationNames';
import { minePathingMonsters } from '../../../monsters/mine/mineMonsters';
import { aeiMaName, aeiMaAidFlag } from '../aeiMaFlags';

export const createMinePathingEvent = (
  realm: Realm,
  progress: RealmProgress,
): CharacterEncounter => ({
  id: 'aeiMaMinePathing',
  condition: 'hp > maxhp*0.6',
  event: [
    {
      kind: 'text',
      text: 'You are wandering through the mine, to the entrance to your own tunnels, when a voice from your side catches your attention.',
    },
    {
      kind: 'speech',
      character: aeiMaName,
      text: `"{forename}, just the person. I could do with a hand, if you've some time to spare."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Sorry, I'm busy"`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"Ah, that's a shame. Some other time then."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Sure, how can I help?"`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'serious',
              text: `"I've been working my way deeper into the mine, but I've encountered an especially long tunnel that I'm struggling to fight through alone. Would you mind lending me a hand? I can provide the flares, with some extra for your effort. What do you say?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Maybe some other time"`,
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'shrugging',
                      text: `"Ah, that's a shame. See you around."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"I'm in"`,
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      text: `"Excellent! Well, here's your flares."`,
                    },
                    {
                      kind: 'addItem',
                      item: { name: flare.name },
                      amount: '' + getNumericReward(5, realm, progress),
                    },
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'pointing',
                      text: `"Now then, let's head down there and fight!"`,
                    },
                    {
                      kind: 'combat',
                      enemies: minePathingMonsters[realm].map((e) => ({
                        ...e,
                        realmProgress: progress,
                      })),
                      numEnemies: 4,
                      victory: [
                        {
                          kind: 'text',
                          text: 'Finally, the last of the shadow beasts dissipate, and you arrive at the destination.',
                        },
                        {
                          kind: 'speech',
                          character: aeiMaName,
                          pose: 'laughing',
                          text: `"Yes! You have no idea how long I've been battering myself against this particular path. Thank you, {forename}. I owe you."`,
                        },
                        {
                          kind: 'approval',
                          character: aeiMaName,
                          amount: '1',
                        },
                        {
                          kind: 'flag',
                          flag: aeiMaAidFlag,
                          value: `${aeiMaAidFlag} + 1`,
                          global: true,
                        },
                        {
                          kind: 'speech',
                          character: aeiMaName,
                          text: `"Now, I'll get to mining out all this stuff. Pi Lip owes me a craft, after all. See you around!"`,
                        },
                      ],
                      defeat: [
                        {
                          kind: 'text',
                          text: 'You fall beneath the assault of shadows, only barely being saved by Aei Ma fending them off and dragging you back to the surface.',
                        },
                        {
                          kind: 'speech',
                          character: aeiMaName,
                          pose: 'stern',
                          text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
                        },
                        {
                          kind: 'exit',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  cooldown: { min: 2, max: 4 },
  locations: [spiritOreMineName],
});
