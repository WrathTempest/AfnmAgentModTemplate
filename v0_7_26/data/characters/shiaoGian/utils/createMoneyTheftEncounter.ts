import { CharacterEncounter } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';
import { getNumericReward } from '../../../../util/getNumericReward';
import { Realm, RealmProgress } from '../../../../types/realm';
import { createBeatenBranch } from './createBeatenBranch';
import { shiaoGianName } from '../shiaoGianFlags';
import { piLipName } from '../../piLip/piLipFlags';
import { aeiMaName } from '../../aeiMa/aeiMaFlags';
import { ziLiangName } from '../../ziLiang/ziLiangFlags';
import { getPartyUpFlag } from '../../../../util/getPartyUpFlag';

export const createMoneyTheftEncounter = (
  realm: Realm,
  realmProgress: RealmProgress,
): CharacterEncounter => ({
  id: 'shiaoGianBully',
  cooldown: { min: 2, max: 5 },
  condition: `money > ${getNumericReward(2000, realm, realmProgress)}`,
  event: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${getPartyUpFlag(piLipName)} == 1`,
          children: [
            {
              kind: 'text',
              text: "You're walking shoulder to shoulder with Pi Lip when a sneering voice comes from behind you.",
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
              text: `"Well, look who it is. Pockets full of spirit stones and a friend to hide behind. Hand them over before I take them myself."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'startled',
              text: `"You can't be serious, right? A noble like you has to resort to turning pockets while away from their family?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"How dare you assume? This is simply to lay the groundwork for respect and reverance in our country bumpkin here."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'stern',
              text: `"Right, the great Gian, forced to extort for a couple thousand spirit stones. I didn't realize it was so bad. Look, in the future you can just ask, you don't have to act so pitifully. Let's go {forename}."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"Y-y-you, make a fool of ME? You will regret this!" Shiao Gian turns and rushes away.`,
            },
            {
              kind: 'setCharacter',
              character: piLipName,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'laughing',
              text: `Laughing dryly, Pi Lip glances back at you. "I think I'm starting to get what makes him tick"`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          condition: `${getPartyUpFlag(aeiMaName)} == 1`,
          children: [
            {
              kind: 'text',
              text: "You're lightly sparring with Aei Ma when a sneering voice comes from behind you.",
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
              text: `"Well, look who it is. Pockets full of spirit stones and Aei Ma here to laugh at me. Hand them over."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'laughing',
              text: `Aei Ma's mouth is hung in shock, before she starts laughing. "I never thought I'd see a noble act as a common thug, this must be an elaborate prank, surely?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `"Do you have a problem with me instilling reverance in new disciples? I don't need {his/her} money, it's the principle."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'laughing',
              text: `Holding back more laughter with her hand, Aei Ma barely manages to speak. "N-no, I just can't.... i-imagine how <b>robbing</b> the new disciples isn't for <i>your</i> benefit." Unable to persist, she breaks control and starts laughing loudly.`,
            },
            {
              kind: 'text',
              text: `Shiao Gian's rage is clearly reaching a breaking point before he turns and points at you.`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"You'll learn your place sooner or later, just wait till you don't have someone to cower behind." He swishes his robe in a tight turn, and flies away.`,
            },
            {
              kind: 'setCharacter',
              character: aeiMaName,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'laughing',
              text: `Still laughing, Aei Ma wipes a tear from her eye. "A noble like him, resorting to this for extra cash, hilarious." Aei Ma takes a deep breath before continuing. "I'm sorry for losing composure like that {forename}, let's get back to what we were doing."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          condition: `${getPartyUpFlag(ziLiangName)} == 1`,
          children: [
            {
              kind: 'text',
              text: "You're discussing cultivation with Zi Liang when a sneering voice comes from behind you.",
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
              text: `"Well, look who it is. Pockets full of spirit stones and Zi Liang here to mouth off. Hand them over."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'worried',
              text: `"Is he demanding money from you? Do you have debts with him {forename}? The only time I've heard cliched lines like this was when I had to help a caravan company when a loan shark came knocking."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"Don't compare me to a common loan shark. A disciple with that much coin can afford to share. Don't make me ask twice."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'startled',
              text: `"You're seriously trying to unashamedly steal spirit stones, in broad daylight? Aren't you supposed to be some high and mighty noble? Are nobles supposed to be that poor?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `Shiao Gian's face darkens and he finally turns to Zi Liang. "Say another word filth, you're encroaching a line you can't ever hope to come back from crossing."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'shrugging',
              text: `"Then we'll just leave, there's no need to continue feeding into this farce. Otherwise we can just fight, what {forename} and I were discussing can be tested right now."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `"Then scram." Turning to stare daggers at you, Shiao Gian continues. "You're lucky today. But this won't be the last of this."`,
            },
            {
              kind: 'exit',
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
      text: `"Well, look who it is. Pockets full of spirit stones. Hand them over before I decide to take them myself."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Hand over the stones.',
          condition: {
            kind: 'money',
            amount: getNumericReward(1000, realm, realmProgress),
          },
          children: [
            {
              kind: 'text',
              text: 'With a heavy heart, you hand over a portion of your stones, knowing avoiding a fight is a small price to pay.',
            },
            {
              kind: 'money',
              amount: `-${getNumericReward(1000, realm, realmProgress)}`,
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
              text: `"Good. You know when to stop making this difficult. Now get out of my sight."`,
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
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"You think you can refuse me, worm? Fine. I, ${shiaoGianName}, will beat the answer out of you."`,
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
                  kind: 'money',
                  amount: `-${getNumericReward(1500, realm, realmProgress)}`,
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
