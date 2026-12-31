import { CharacterEncounter } from '../../../../types/character';
import { Item } from '../../../../types/item';
import { spiritOreMineName } from '../../../locations/locationNames';
import { bloodShadowInfestedII } from '../../../monsters/mine/bloodShadowInfested';
import { blossomShadowInfestedII } from '../../../monsters/mine/blossomShadowInfested';
import { celestialShadowInfestedII } from '../../../monsters/mine/celestialShadowInfested';
import { cloudShadowInfestedII } from '../../../monsters/mine/cloudShadowInfested';
import { fistShadowInfestedII } from '../../../monsters/mine/fistShadowInfested';
import { weaponShadowInfestedII } from '../../../monsters/mine/weaponShadowInfested';
import { aeiMaName, aeiMaAidFlag } from '../aeiMaFlags';

export const createLootEvent = (loot: Item[]): CharacterEncounter => ({
  id: 'aeiMaMineLootPathing',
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
              pose: 'smiling',
              text: `"I've stumbled across what appears to be a real treasure trove, deep in the mine. The only problem is the two shadow infested guarding it. I can't take down two by myself, but with your help... We can split the loot."`,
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
                      text: `"Excellent! Well, let's head down there and fight!"`,
                    },
                    {
                      kind: 'combat',
                      enemies: [
                        bloodShadowInfestedII,
                        weaponShadowInfestedII,
                        celestialShadowInfestedII,
                        fistShadowInfestedII,
                        blossomShadowInfestedII,
                        cloudShadowInfestedII,
                      ],
                      numEnemies: 1,
                      victory: [
                        {
                          kind: 'text',
                          text: 'Finally, the shadow infested dissipates.',
                        },
                        {
                          kind: 'speech',
                          character: aeiMaName,
                          pose: 'laughing',
                          text: `"Yes! The loot is ours! Come on {forename}, let's claim our prize."`,
                        },
                        {
                          kind: 'approval',
                          character: aeiMaName,
                          amount: '1',
                        },
                        {
                          kind: 'addMultipleItem',
                          items: [...loot.map((e) => ({ item: { name: e.name }, amount: '1' }))],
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
                          pose: 'smiling',
                          text: `"Once again, thank you for your help. See you around."`,
                        },
                      ],
                      defeat: [
                        {
                          kind: 'text',
                          text: 'You fall beneath the assault of the shadow, only barely being saved by Aei Ma fending them off and dragging you back to the surface.',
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
