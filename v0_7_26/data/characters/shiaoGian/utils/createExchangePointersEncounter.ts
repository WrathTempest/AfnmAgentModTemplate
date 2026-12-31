import { getVitalityMultiplier } from '../../../../util/battleLengthToTTK';
import { CharacterEncounter } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';
import { Realm, RealmProgress } from '../../../../types/realm';
import { createBeatenBranch } from './createBeatenBranch';
import { shiaoGianName } from '../shiaoGianFlags';
import { piLipName } from '../../piLip/piLipFlags';
import { aeiMaName } from '../../aeiMa/aeiMaFlags';
import { ziLiangName } from '../../ziLiang/ziLiangFlags';
import { getPartyUpFlag } from '../../../../util/getPartyUpFlag';

export const createExchangePointersEncounter = (
  realm: Realm,
  realmProgress: RealmProgress,
): CharacterEncounter => ({
  id: 'shiaoGianBully',
  condition: '1',
  cooldown: { min: 2, max: 4 },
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
              kind: 'setMultiCharacter',
              left: [piLipName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"Well, look who it is. The backwater bumpkin, unaware of how much they are embarrassing the sect with their mere presence. Such weakness cannot be tolerated, so why don't we exchange some pointers so I can show you where you are lacking." He says, his eyes shining with an aggressive arrogance.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              text: `Pi Lip flys over and lands next to you. "Sorry for the hold up. Am I interrupting something here?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `"You most certainly are, now scram. This doesn't involve you."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'angry',
              text: `"It clearly does involve me. I've got plans with {forename} here and you're throwing the schedule off. What could be so important?" Sticking his chest out, Pi Lip smirks.`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `"What a waste of time." Turning to leave Shiao Gian spits out one last insult. "Wait till you don't have your friend worm, this isn't over."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Thanks for the assist Pi Lip."`,
                  children: [
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"Wait a moment, an exchange of pointers? You're absolutely right."`,
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'startled',
                      text: `Shiao Gian whips around with a shocked expression. "You have the gall to proceed? Not only a disgrace, but a great fool as well. Excellent, let me educate you."`,
                    },
                    {
                      kind: 'fightCharacter',
                      character: shiaoGianName,
                      victory: createBeatenBranch(realm, realmProgress),
                      defeat: [
                        {
                          kind: 'setCharacter',
                          character: shiaoGianName,
                        },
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
              text: "You're chatting with Aei Ma when a sneering voice comes from behind you.",
            },
            {
              kind: 'setMultiCharacter',
              left: [aeiMaName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"Well, look who it is. The backwater bumpkin, unaware of how much they are embarrassing the sect with their mere presence. Such weakness cannot be tolerated, so why don't we exchange some pointers so I can show you where you are lacking." He says, his eyes shining with an aggressive arrogance.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'stern',
              text: `Aei Ma glowers at Shiao Gian before taking a step forward. "Weakness? {forename} has been through life and death battles with me numerous times, far better than an apathetic and spoiled scion like yourself."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"Training that hard, and still can't hold a candle to me. A simple exchange of pointers with someone like me is a grace extended, so don't interfere girl."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'angry',
              text: `"How about <i>WE</i> exchange pointers, and I can teach you what you're lacking? If you don't leave immediately I'll take that as agreement for a duel."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `Shiao Gian drops his smirk. "This isn't over. Wait until your little girlfriend isn't here to protect you."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"Don't worry about him {forename}, with time you'll catch up to a wastrel like him. That will be when you can finally retaliate."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I hope that's soon..."`,
                  children: [
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"Wait. I never said I won't fight."`,
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'startled',
                      text: `"{forename}?! What are you doing, we could've just let it be!"`,
                    },
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `Turning back to face you, Shiao Gian's lips curl into a smirk. "You heard {him/her} Aei Ma. You can't stop it this time. I don't have to swallow this rage now, you'll be the perfect sandbag, worm."`,
                    },
                    {
                      kind: 'fightCharacter',
                      character: shiaoGianName,
                      victory: createBeatenBranch(realm, realmProgress),
                      defeat: [
                        {
                          kind: 'setCharacter',
                          character: shiaoGianName,
                        },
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
              text: "You're showing Zi Liang some scenery within the sect when a sneering voice comes from behind you.",
            },
            {
              kind: 'setMultiCharacter',
              left: [ziLiangName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"Well, look who it is. The backwater bumpkin, unaware of how much they are embarrassing the sect with their mere presence and you even brought an outsider in too. Such carelessness and weakness cannot be tolerated, so why don't we exchange some pointers so I can show you where you are lacking." He says, his eyes shining with an aggressive arrogance.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'startled',
              text: `"Hold on, anyone can request a duel anywhere in the sect?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"I've seen you at the outpost, and you're definitely not a disciple. So stop asking questions and sticking your head where it doesn't belong. Let alone a noble's business, you have no say here."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `"I just figured if you were going to have a duel, you might want that elder over there to adjudicate it."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'worried',
              text: `Whipping his head around, Shiao Gian reveals a nervous expression. "What elder, I don't se-."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'laughing',
              text: `Bursting into laughter, Zi Liang grabs your shoulder to steady himself. "So it seems you <b>can't</b> fight as you please within the sect. Just leave, or I'll make a scene big enough to actually get someone in charge down here."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `Grinding his teeth, Shiao Gian turns on his heel. "I won't forget this humiliation. I'll pay this back next we meet."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"It's hard to take him seriously if he backs off that easily. Let's go {forename}."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"No, I think I'll accept his challenge."`,
                  children: [
                    {
                      kind: 'text',
                      text: `Calling out to stop Shiao Gian from leaving, he pauses before turning back to you.`,
                    },
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'angry',
                      text: `With an outlet for his rage, Shiao Gian rushes at you. "If you so badly want my revenge this quickly, I'll gladly squash you like the bug you are."`,
                    },
                    {
                      kind: 'fightCharacter',
                      character: shiaoGianName,
                      victory: createBeatenBranch(realm, realmProgress),
                      defeat: [
                        {
                          kind: 'setCharacter',
                          character: shiaoGianName,
                        },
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
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: `"Thanks Zi Liang."`,
                  children: [
                    {
                      kind: 'setCharacter',
                      character: ziLiangName,
                    },
                    {
                      kind: 'speech',
                      character: ziLiangName,
                      pose: 'laughing',
                      text: `"It only worked out because he fell for that so easily." Lightly laughing again, Zi Liang slaps your shoulder. "Now, you were going to show me the training dummies...?"`,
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
    {
      kind: 'text',
      text: "You're simply minding your own business when a sneering voice comes from behind you.",
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'smug',
      text: `"Well, look who it is. The backwater bumpkin, unaware of how much they are embarrassing the sect with their mere presence. Such weakness cannot be tolerated, so why don't we exchange some pointers so I can show you where you are lacking." He says, his eyes shining with an aggressive arrogance.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I am unworthy of your time, Senior"`,
          children: [
            { kind: 'pose', character: shiaoGianName, pose: 'stern' },
            {
              kind: 'text',
              text: `${shiaoGianName} frowns for a moment, then delivers a backhanded blow to your face that send you reeling.`,
            },
            {
              kind: 'changeHp',
              amount: `${-Math.floor(2000 * getVitalityMultiplier(realm, realmProgress))}`,
            },
            {
              kind: 'reputation',
              amount: '-2',
              name: nineMountainSectName,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `"Such cowardice is a disgrace. Leave the sect before you humiliate yourself any further."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"You're making a huge mistake"`,
          children: [
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `"Watch your tongue in front of your betters, worm."`,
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
