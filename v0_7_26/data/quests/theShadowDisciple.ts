import { Quest } from '../../types/quest';
import { forewomanKuangName } from '../characters/characterNames';
import { flare } from '../items/flares/flares';
import { gnawingShadowTalisman } from '../items/talisman/gnawingShadowTalisman';
import { spiritOreMineName } from '../locations/locationNames';
import { yinyingMine } from '../locations/sect/yinyingMine';
import { minePathingMonsters } from '../monsters/mine/mineMonsters';
import { shadowDisciple } from '../monsters/mine/shadowDisciple';

const pathCleared = 'theShadowDisciplePathCleared';
const discipleKilled = 'theShadowDiscipleDiscipleKilled';

export const theShadowDisciple: Quest = {
  name: 'The Shadow Disciple',
  description:
    'A disciple has been consumed by the shadows of the mine, filling one of the tunnels with gnawing darkness. Forewoman Kuang has tasked you to enter that darkness, and kill the source.',
  category: 'side',
  failureCondition: discipleKilled,
  steps: [
    {
      kind: 'collect',
      item: flare.name,
      hint: 'Gather 15 Yinying Flares to attempt the path ({held} held).',
      amount: 15,
    },
    {
      kind: 'event',
      hint: 'Clear the shadows from the path.',
      completionCondition: pathCleared,
      event: {
        location: spiritOreMineName,
        steps: [
          {
            kind: 'text',
            text: 'You approach the shadow-shrouded tunnel entrance, stepping right up to the swirling wall of blackness held back by the formation arc. Any step further will require many Yinying Flares to dissipate the hungry darkness ahead, and a fearsome battle will surely follow.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Step into the shadow',
                condition: {
                  kind: 'item',
                  item: { name: flare.name },
                  amount: 15,
                },
                children: [
                  {
                    kind: 'text',
                    text: 'Steeling your resolve, you step into the blackness, igniting a flare as you do so.',
                  },
                  {
                    kind: 'location',
                    location: yinyingMine.name,
                  },
                  {
                    kind: 'removeItem',
                    item: { name: flare.name },
                    amount: '15',
                  },
                  {
                    kind: 'text',
                    text: 'Time seems to flow strangely as you walk deeper and deeper, warping and twisting along with the shapes swirling at the edge of your vision. You leave flares studded into the wall as you go, lighting your way back to the surface. Then, a movement at the edge of your vision springs you into a defensive stance. It seems the shadow has finally decided to fight back.',
                  },
                  {
                    kind: 'combat',
                    enemies: minePathingMonsters.meridianOpening.map((e) => ({
                      ...e,
                      realmProgress: 'Late',
                    })),
                    numEnemies: 6,
                    victory: [
                      {
                        kind: 'text',
                        text: 'Finally you arrive at the entrance to a cavern, the last monster dissipating into nothingness beside you. The shadows are strong here, so thick you almost feel you should be able to stand on them. Here, surely, is the disciple and the source of the unusually dense shadow.',
                      },
                      {
                        kind: 'flag',
                        flag: pathCleared,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'text',
                        text: 'Now, the only task left is to kill them.',
                      },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: 'The continual onslaught of shadows proves too much, and you flee back towards the surface. Behind you, the flares flash brightly before a moment before the chasing shadows consume them, wiping out your progress until you stumble across the formation arc and collapse down in safety.',
                      },
                      {
                        kind: 'exit',
                      },
                    ],
                  },
                ],
              },
              {
                text: 'Leave',
                children: [
                  {
                    kind: 'text',
                    text: 'You decide not to risk the shadows just yet.',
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
    },
    {
      kind: 'collect',
      item: flare.name,
      hint: 'Gather 15 Yinying Flares to attempt the cavern ({held} held).',
      amount: 15,
    },
    {
      kind: 'event',
      hint: 'Kill the shadow-infested disciple.',
      completionCondition: discipleKilled,
      event: {
        location: spiritOreMineName,
        steps: [
          {
            kind: 'text',
            text: 'You approach the entrance to the shadow-filled cavern, peering cautiously within. Nothing is visible through the black haze, but the source of the unusual darkness is surely somewhere within, if you can reveal them.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Step into the shadow',
                condition: {
                  kind: 'item',
                  item: { name: flare.name },
                  amount: 15,
                },
                children: [
                  {
                    kind: 'text',
                    text: 'Steeling your resolve, you step into the blackness.',
                  },
                  {
                    kind: 'location',
                    location: yinyingMine.name,
                  },
                  {
                    kind: 'removeItem',
                    item: { name: flare.name },
                    amount: '15',
                  },
                  {
                    kind: 'text',
                    text: 'Flare by blazing flare, you push the darkness back. Then, between one moment and the next, there is a figure before you. Well, what remains of one anyway.',
                  },
                  {
                    kind: 'text',
                    text: 'Most of what was evidently once a disciple of the sect is now swirling smoke, a shadowy imprint of its former self. The head is the most coherent remaining part, as is a strange talisman it wears around its neck.',
                  },
                  {
                    kind: 'text',
                    text: 'Before you can analyze it any further, however, it strikes.',
                  },
                  {
                    kind: 'combat',
                    enemies: [shadowDisciple],
                    victory: [
                      {
                        kind: 'location',
                        location: spiritOreMineName,
                      },
                      {
                        kind: 'text',
                        text: "With a reverberating screech, the shadows blast apart, the talisman it wore around its neck clattering to the ground. Immediately, the darkness around you thins, fading away to the more natural gloom that you'd expect in a cavern like this.",
                      },
                      {
                        kind: 'text',
                        text: 'Bending down, you scoop up the fallen talisman, then turn and head back up towards the surface.',
                      },
                      {
                        kind: 'addItem',
                        item: { name: gnawingShadowTalisman.name, hiddenPotential: 2 },
                        amount: '1',
                      },
                      {
                        kind: 'flag',
                        flag: discipleKilled,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'analytics',
                        type: 'progression',
                        eventName: 'shadowDiscipleComplete',
                      },
                      {
                        kind: 'text',
                        text: 'Forewoman Kuang is waiting for you as you emerge.',
                      },
                      {
                        kind: 'speech',
                        character: forewomanKuangName,
                        pose: 'smiling',
                        text: `"Well done, I knew you had it in you." She says, clapping you on the shoulder painfully.`,
                      },
                      {
                        kind: 'choice',
                        choices: [
                          {
                            text: `"I found this talisman"`,
                            children: [
                              {
                                kind: 'speech',
                                character: forewomanKuangName,
                                text: `"Show it to me." She grunts, before peering at it closely, turning it over and over in her hands. "Shadow infested, but not dangerously so. You can keep it, if you want. Just don't wear it too long or you'll turn into one of the same. I trust your judgement, however."`,
                              },
                            ],
                          },
                          {
                            text: `"Thank you"`,
                            children: [],
                          },
                        ],
                      },
                      {
                        kind: 'speech',
                        character: forewomanKuangName,
                        pose: 'smiling',
                        text: `"Now go, take a break. Rest up. You've earned it."`,
                      },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: "The barrage of searing shadow-blood sends you fleeing for your life, barely escaping out of the cavern. The moment you step over the threshold, however, the attacks cease, blackness swirling back in their place to snuff out the light of the flares you'd left behind.",
                      },
                      {
                        kind: 'exit',
                      },
                    ],
                  },
                ],
              },
              {
                text: 'Leave',
                children: [
                  {
                    kind: 'text',
                    text: 'You decide not to risk the shadows just yet.',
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
    },
  ],
  rewards: [],
};
