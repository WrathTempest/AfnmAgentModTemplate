import { CharacterEncounter } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';
import { Realm, RealmProgress } from '../../../../types/realm';
import { itemFlag } from '../../../../util/flag';
import { spiritCoreMap } from '../../../items/material/spiritCore';
import { createBeatenBranch } from './createBeatenBranch';
import { shiaoGianName } from '../shiaoGianFlags';
import { piLipName } from '../../piLip/piLipFlags';
import { aeiMaName } from '../../aeiMa/aeiMaFlags';
import { ziLiangName } from '../../ziLiang/ziLiangFlags';
import { getPartyUpFlag } from '../../../../util/getPartyUpFlag';

export const createCoreIITheftEncounter = (
  realm: Realm,
  realmProgress: RealmProgress,
): CharacterEncounter => ({
  id: 'shiaoGianBully',
  condition: itemFlag(spiritCoreMap.meridianOpening.name),
  cooldown: { min: 3, max: 6 },
  event: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${getPartyUpFlag(piLipName)} == 1`,
          children: [
            {
              kind: 'text',
              text: "You're simply minding your own business when a sneering voice comes from behind you.",
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"I see you haven't taken my generous advice to leave a place you don't belong. How disappointing. Well, at least you've made yourself vaguely useful acquiring a <itm>${spiritCoreMap.meridianOpening.name}</itm>. Hand it over."`,
            },
            {
              kind: 'text',
              text: `Pi Lip walks out from behind you with an awkward smile on his face.`,
            },
            {
              kind: 'setMultiCharacter',
              left: [piLipName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'stern',
              text: `"Extorting people now Shiao Gian? And something so valuable for crafters. That's unacceptable, especially when I hear of it."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `"Pi Lip? Stay out of this. I want that core, and this one was just about to hand it over. Isn't that right?"`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'stern',
              text: `"I heard it all from the beginning, you don't need to spin a tale. Does it not get old tormenting new disciples?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"I need no lecture, and certainly not from you." Turning to you, he smirks. "This isn't over, keep that core safe for me."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Let him leave.',
                  children: [
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"Wait. Let's settle this now."`,
                  children: [
                    {
                      kind: 'rankReactiveDialogue',
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'smug',
                          text: `Shiao Gian stops and turns, laughing darkly. "Your friend kept you from handing over the core. That is the only reason you still have it. Fine. I will teach you a lesson and take it myself."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'smug',
                          text: `Shiao Gian stops and turns, his smirk returning. "You want to settle this between equals? Fine. We will settle it with our fists, and I will take the core when you lose."`,
                        },
                      ],
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'worried',
                          text: `Shiao Gian stops and glances at the people watching. "You want to settle this in public, Senior? Fine. Let them watch the sect's favourite fight over one miserable core. Your title will not make me hand it back."`,
                        },
                      ],
                    },
                    {
                      kind: 'fightCharacter',
                      character: shiaoGianName,
                      victory: createBeatenBranch(realm, realmProgress),
                      defeat: [
                        {
                          kind: 'text',
                          text: `You fall before ${shiaoGianName}, and he saunters over to stand above you, smirking widely.`,
                        },
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'smug',
                          text: `"There, maybe that lesson will sink in. Now, I'll collect my teaching fee."`,
                        },
                        {
                          kind: 'removeItem',
                          item: { name: spiritCoreMap.meridianOpening.name },
                          amount: '1',
                        },
                        {
                          kind: 'reputation',
                          amount: '-1',
                          name: nineMountainSectName,
                        },
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'smug',
                          text: `"Next time, remember your place."`,
                        },
                      ],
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
        {
          condition: `${getPartyUpFlag(aeiMaName)} == 1`,
          children: [
            {
              kind: 'text',
              text: "You're simply minding your own business when a sneering voice comes from behind you.",
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"I see you haven't taken my generous advice to leave a place you don't belong. How disappointing. Well, at least you've made yourself vaguely useful acquiring a <itm>${spiritCoreMap.meridianOpening.name}</itm>. Hand it over."`,
            },
            {
              kind: 'text',
              text: `Aei Ma catches up and spots you in the confrontation with Shiao Gian.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'stern',
              text: `"You really don't quit do you? What is it this time?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"He's asked for a spirit core from me."`,
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `"That's right. {he/she} was already handing it over. Don't pretend otherwise."`,
                    },
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'serious',
                      text: `"Oh shut it, I know your ways Shiao Gian. Listen to me {forename}, you don't need to bend the knee to him, let's get out of here."`,
                    },
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'stern',
                      text: `"You'll regret interfering one of these days woman." Huffing and turning around, he begins to walk away.`,
                    },
                  ],
                },
                {
                  text: `"He's demanding I hand over a spirit core."`,
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'stern',
                      text: `"Just like I thought. You're <i>still</i> being a coward and <i>still</i> trying to force {forename} for your own twisted enjoyment. Get out of here before I show you how I enjoy beating a bully up."`,
                    },
                    {
                      kind: 'text',
                      text: `Face going pale and anger surfacing in his eyes, Shiao Gian snorts and turns to start walking away.`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Let him leave.`,
                  children: [
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"Wait, let's settle this now."`,
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `With an evil smile and a haughty laugh, Shiao Gian turns back to you. "I had thought you would just hide behind that woman, but you do have somewhat of a spine. Fine, it seems I'll still be getting my core anyway."`,
                    },
                    {
                      kind: 'fightCharacter',
                      character: shiaoGianName,
                      victory: createBeatenBranch(realm, realmProgress),
                      defeat: [
                        {
                          kind: 'text',
                          text: `You fall before ${shiaoGianName}, and he saunters over to stand above you, smirking widely.`,
                        },
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'smug',
                          text: `"There, maybe that lesson will sink in. Now, I'll collect my teaching fee."`,
                        },
                        {
                          kind: 'removeItem',
                          item: { name: spiritCoreMap.meridianOpening.name },
                          amount: '1',
                        },
                        {
                          kind: 'reputation',
                          amount: '-1',
                          name: nineMountainSectName,
                        },
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'smug',
                          text: `"Next time, remember your place."`,
                        },
                      ],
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
        {
          condition: `${getPartyUpFlag(ziLiangName)} == 1`,
          children: [
            {
              kind: 'text',
              text: "You're simply minding your own business when a sneering voice comes from behind you.",
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"I see you haven't taken my generous advice to leave a place you don't belong. How disappointing. Well, at least you've made yourself vaguely useful acquiring a <itm>${spiritCoreMap.meridianOpening.name}</itm>. Hand it over."`,
            },
            {
              kind: 'text',
              text: `Zi Liang walks to your side with an amused expression on his face.`,
            },
            {
              kind: 'setMultiCharacter',
              left: [ziLiangName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'weary',
              text: `"This guy again? Spreading the good name of the Gian I'm sure. Do they just not care what he does?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"You have gall to insult the Gian, you dirty commoner. Get out of my way and I'll grant you mercy for your last comment."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `"I'll be honest, I was jealous of the sects, but if this is normal and allowed it may have been best I never joined one."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'shrugging',
              text: `"Let's just leave, he doesn't seem the type to risk taking us both on anyway."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"A commoner... a <i>DIRTY</i> commoner like you dares say that to ME?"`,
            },
            {
              kind: 'text',
              text: `Despite the obvious rage boiling up, Shiao Gian doesn't take action.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Walk away.`,
                  children: [
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"Let's end this now."`,
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `"You have courage now that you have a helper is it? Fine then, you both deserve a lesson in respect!"`,
                    },
                    {
                      kind: 'fightCharacter',
                      character: shiaoGianName,
                      victory: createBeatenBranch(realm, realmProgress),
                      defeat: [
                        {
                          kind: 'text',
                          text: `You fall before ${shiaoGianName}, and he saunters over to stand above you, smirking widely.`,
                        },
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'smug',
                          text: `"There, maybe that lesson will sink in. Now, I'll collect my teaching fee."`,
                        },
                        {
                          kind: 'removeItem',
                          item: { name: spiritCoreMap.meridianOpening.name },
                          amount: '1',
                        },
                        {
                          kind: 'reputation',
                          amount: '-1',
                          name: nineMountainSectName,
                        },
                        {
                          kind: 'speech',
                          character: shiaoGianName,
                          pose: 'smug',
                          text: `"Next time, remember your place."`,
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
    {
      kind: 'text',
      text: "You're simply minding your own business when a sneering voice comes from behind you.",
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'stern',
      text: `"I see you haven't taken my generous advice to leave a place you don't belong. How disappointing. Well, at least you've made yourself vaguely useful acquiring a <itm>${spiritCoreMap.meridianOpening.name}</itm>. Hand it over."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Hand over the core.',
          condition: {
            kind: 'item',
            item: { name: spiritCoreMap.meridianOpening.name },
            amount: 1,
          },
          children: [
            {
              kind: 'text',
              text: `With a heavy heart, you hand over the <itm>${spiritCoreMap.meridianOpening.name}</itm>, knowing avoiding a fight is a small price to pay.`,
            },
            {
              kind: 'removeItem',
              item: { name: spiritCoreMap.meridianOpening.name },
              amount: '1',
            },
            {
              kind: 'reputation',
              amount: '-2',
              name: nineMountainSectName,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"Good, you know your place. Now, be off with you, your stench is turning my nose."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"No"`,
          children: [
            {
              kind: 'rankReactiveDialogue',
              playerBelow: [
                {
                  kind: 'speech',
                  character: shiaoGianName,
                  pose: 'angry',
                  text: `"You think a junior can refuse me to my face? Fine. I, ${shiaoGianName}, will beat the answer out of you and take the core from your hands."`,
                },
              ],
              playerEqual: [
                {
                  kind: 'speech',
                  character: shiaoGianName,
                  pose: 'angry',
                  text: `"You refuse me to my face, in front of everyone? Fine. I, ${shiaoGianName}, will teach you what that costs, then take the core when you are on the ground."`,
                },
              ],
              playerAbove: [
                {
                  kind: 'speech',
                  character: shiaoGianName,
                  pose: 'stern',
                  text: `"You have the rank to refuse me, and you want everyone to see you use it? Fine. Let them watch your title fail to protect that core. I, ${shiaoGianName}, will take it after I put you down."`,
                },
              ],
            },
            {
              kind: 'fightCharacter',
              character: shiaoGianName,
              victory: createBeatenBranch(realm, realmProgress),
              defeat: [
                {
                  kind: 'text',
                  text: `You fall before ${shiaoGianName}, and he saunters over to stand above you, smirking widely.`,
                },
                {
                  kind: 'speech',
                  character: shiaoGianName,
                  pose: 'smug',
                  text: `"There, maybe that lesson will sink in. Now, I'll collect my teaching fee."`,
                },
                {
                  kind: 'removeItem',
                  item: { name: spiritCoreMap.meridianOpening.name },
                  amount: '1',
                },
                {
                  kind: 'reputation',
                  amount: '-1',
                  name: nineMountainSectName,
                },
                {
                  kind: 'speech',
                  character: shiaoGianName,
                  pose: 'smug',
                  text: `"Next time, remember your place."`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
});
