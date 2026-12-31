import { CharacterEncounter } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';
import { Realm, RealmProgress } from '../../../../types/realm';
import { createBeatenBranch } from './createBeatenBranch';
import { shiaoGianName } from '../shiaoGianFlags';
import { piLipName } from '../../piLip/piLipFlags';
import { aeiMaName } from '../../aeiMa/aeiMaFlags';
import { ziLiangName } from '../../ziLiang/ziLiangFlags';
import { getPartyUpFlag } from '../../../../util/getPartyUpFlag';

export const createWeakEncounter = (
  realm: Realm,
  realmProgress: RealmProgress,
): CharacterEncounter => ({
  id: 'shiaoGianBully',
  condition: 'hp < maxhp*0.5',
  cooldown: { min: 2, max: 5 },
  event: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${getPartyUpFlag(piLipName)} == 1`,
          children: [
            {
              kind: 'text',
              text: "You're back after a tough fight when a sneering voice comes from behind you.",
            },
            {
              kind: 'setMultiCharacter',
              left: [piLipName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'laughing',
              text: `"Look at the bloodied mess that just dragged themselves in. A true embarrassment to the name of the Nine Mountain Sect." ${shiaoGianName} says, the two lackeys by his side laughing loudly at his words.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'stern',
              text: `"Tempering ourselves outside the sect is a shameful act now? Who's making these rules?" Pi Lip chuckles and turns to continue walking away.`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"The disciples of the Nine Mountain Sect shouldn't be showing themselves is such a sorry state. You're an embarassment and bringing our prestige down."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'stern',
              text: `"And how and where are we expected to recover if not with a healer? Leave us be, your schemes are becoming less and less veiled."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"You're in no better condition yourself. Keep talking, and I'll make you regret dragging the sect's name through the mud."`,
            },
            {
              kind: 'text',
              text: `Shiao Gian waves at his lackeys and they turn and laugh while walking away.`,
            },
            {
              kind: 'setCharacter',
              character: piLipName,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'weary',
              text: `"Don't mind their nonsense {forename}. Let's just get ourselves patched up."`,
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
              text: "You've just completed an excursion with Aei Ma when a sneering voice comes from behind you.",
            },
            {
              kind: 'setMultiCharacter',
              left: [aeiMaName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'laughing',
              text: `"Look at the bloodied mess that just dragged themselves in. A true embarrassment to the name of the Nine Mountain Sect." ${shiaoGianName} says, the two lackeys by his side laughing loudly at his words.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'stern',
              text: `"I'd like to see <i>you</i> face down an alpha with the same fearlessness that {forename} does. If that's the shame you're referring to, I'm just as much an offender."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"Why would I bother with defeating those simpleton beasts. Even if I did, I would never show my face again if a mindless beast put me in that state."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"More like you could never show your face after showing your true colors." Aei Ma mutters.`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `"I heard that, watch your tongue. With the state you're both in, I can ensure you don't embarass the sect any further."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Is that what you think? With {forename}'s help I barely broke a sweat. Why don't I take you on, I'll beat some sense into you."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `Shiao Gian's eyes constrict tightly, and he snorts while turning. "You of all people have no place teaching me. I wouldn't dare lower myself to duel with someone so injured anyway. Be grateful I'm so generous."`,
            },
            {
              kind: 'text',
              text: `Shiao Gian and his lackeys quickly fly away, under a cacophony of random compliments spewing from their mouths towards Shiao Gian.`,
            },
            {
              kind: 'setCharacter',
              character: aeiMaName,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'stern',
              text: `"What a disgusting man. He's good at twisting the words in his favor, what a slimeball. Let's go get patched up {forename}."`,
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
              text: "You're tending to Zi Liang's and your wounds when a sneering voice comes from behind you.",
            },
            {
              kind: 'setMultiCharacter',
              left: [ziLiangName],
              right: [shiaoGianName],
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'laughing',
              text: `"Look at the bloodied mess that just dragged themselves in. A true embarrassment to the name of the Nine Mountain Sect." ${shiaoGianName} says, the two lackeys by his side laughing loudly at his words.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'weary',
              text: `"Does anyone other than this guy cause you problems? I swear every time it's just him."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"Who said you could speak in my presence? Let alone the worm you're with, someone not even a part of the sect shouldn't be speaking."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'weary',
              text: `"Can you just let us be, we're trying to patch ourselves up, and you're holding us up."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'shouting',
              text: `"Get out of my sight, and watch yourself in the future. Your actions dirty our prestige, and I won't stand for it if you keep it up." Shiao Gian leaves and his lackeys follow him off into the distance.`,
            },
            {
              kind: 'setCharacter',
              character: ziLiangName,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'startled',
              text: `"'Get out of my sight?' But he approached us? <i>AND</i> he just walks away? What a crazy showboat. Let's just go get fixed up {forename}."`,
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
      pose: 'laughing',
      text: `"Look at the bloodied mess that just dragged themselves in. A true embarrassment to the name of the Nine Mountain Sect." ${shiaoGianName} says, the two lackeys by his side laughing loudly at his words.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Turn to confront them`,
          children: [
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"Oh, the bumpkin thinks that they're tough. I, ${shiaoGianName}, will show them the error of their ways."`,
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
        {
          text: 'Ignore them and leave',
          children: [
            {
              kind: 'text',
              text: `You duck your head and hurry off, the jeers of the three following you down the path.`,
            },
            {
              kind: 'reputation',
              amount: '-2',
              name: nineMountainSectName,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
});
