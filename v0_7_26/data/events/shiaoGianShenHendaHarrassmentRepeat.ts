import { getCompanionCombatVfx } from '../../util/getCompanionCombatVfx';
import { GameEvent, TriggeredEvent } from '../../types/event';
import { getNumericReward } from '../../util/getNumericReward';
import { getPartyUpFlag } from '../../util/getPartyUpFlag';
import { aeiMaName } from '../characters/aeiMa/aeiMaFlags';
import { gianGuard } from '../characters/gianGuard';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import { piLipName } from '../characters/piLip/piLipFlags';
import { shiaoGian } from '../characters/shiaoGian/shiaoGian';
import { shiaoGianName } from '../characters/shiaoGian/shiaoGianFlags';
import { ziLiangName } from '../characters/ziLiang/ziLiangFlags';
import { shenHendaShiaoGianConflictMonth } from '../flags/monthFlags';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { basicCloudTalismanIII } from '../items/talisman/cloudTalisman';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../locations/locationNames';
import {
  shiaoGianShenHendaHarrassmentCounter,
  shiaoGianShenHendaHarrassmentMonth,
} from '../quests/questFlags';

const shiaoGianShenHendaHarrassmentRepeat: GameEvent = {
  recapMetric: 'shiaoGianHarassment',
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'flag',
      flag: shiaoGianShenHendaHarrassmentCounter,
      value: `${shiaoGianShenHendaHarrassmentCounter} + 1`,
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${getPartyUpFlag(lingxiGianName)} == 1`,
          children: [
            {
              kind: 'text',
              text: 'As you walk through the bustling streets of Shen Henda City, a sneering voice calls out from behind. Turning, you see Shiao Gian, his haughty expression filled with malice as he stalks towards you with his hulking bodyguard by his side.',
            },
            {
              kind: 'flag',
              flag: shiaoGianShenHendaHarrassmentMonth,
              value: 'month',
              global: true,
            },
            {
              kind: 'setMultiCharacter',
              left: [lingxiGianName],
              right: [shiaoGianName, gianGuard.name],
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'startled',
              text: '"Still dirtying the streets of this fine city with your stench, I see. Don\'t you have some dirt to play with, back where-" Suddenly, he stops, eyes widening as he sees Lingxi Gian standing beside you. "S-sister! What are you doing beside that commoner?"',
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: '"Who I spend time with is none of your concern, brother. I suggest you leave before I decide to make it my concern."',
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'startled',
              text: `"W-what. No, y-you can't be serious. With <i>{him/her}</i>!? But you're a <i>Gian</i>!"`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'stern',
              text: '"Go bother someone else. Now." Turning to the guard, Lingxi gestures to her side. "Get him out of here."',
            },
            {
              kind: 'speech',
              character: gianGuard.name,
              pose: 'worried',
              text: `"Young master, we should leave."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'shouting',
              text: `"Y-you haven't heard the end of this!" Shiao Gian shouts, before turning and fleeing from the scene, his guard following close behind.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: '"A disgrace to the family." Lingxi says with a dismissive sniff. "I suggest we continue on our way."',
            },
            {
              kind: 'clearCharacter',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          condition: `${getPartyUpFlag(piLipName)} == 1`,
          children: [
            {
              kind: 'text',
              text: 'As you walk through the bustling streets of Shen Henda City, a sneering voice calls out from behind. Turning, you see Shiao Gian, his haughty expression filled with malice as he stalks towards you with his hulking bodyguard by his side.',
            },
            {
              kind: 'flag',
              flag: shiaoGianShenHendaHarrassmentMonth,
              value: 'month',
              global: true,
            },
            {
              kind: 'setMultiCharacter',
              left: [piLipName],
              right: [shiaoGianName, gianGuard.name],
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'sectRank_coreDisciple == 1 || sectRank_elder == 1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `"Still dirtying the streets of this fine city with your stench, I see." Turning his head, he spots ${piLipName} following behind you. "Still following this fraud, Pi Lip? I expected better even from you."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `"Still dirtying the streets of this fine city with your stench, I see." Turning his head, he spots ${piLipName} following behind you. "Someone of your skill shouldn't be around someone so lowly, Pi Lip."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'stern',
              text: `"I see the rumors are true, you were called back from the sect after {forename} here levied some justice finally. You finally work up some courage again now that you're back in home turf?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"W-what. Y-y-you <b><i>DARE</i></b>? You dare say that here of all places? I'll take you to the arena right now and teach you a lesson!"`,
            },
            {
              kind: 'speech',
              character: piLipName,
              text: `"Oh you must mean your guard there will handle us, surely? You've already proven <i>you're</i> not capable enough. Just get out of here before I call the city guards over."`,
            },
            {
              kind: 'speech',
              character: gianGuard.name,
              pose: 'worried',
              text: `"Young master, we should leave."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'shouting',
              text: `"Y-you haven't heard the end of this!" Shiao Gian shouts, before turning and fleeing from the scene, his guard following close behind.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'weary',
              text: `${piLipName} sighs and turns back to you. "He's the same as always. Though I wouldn't have minded testing a few new creations on him and his guard if they pressed their luck."`,
            },
            {
              kind: 'clearCharacter',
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
              text: 'As you walk through the bustling streets of Shen Henda City, a sneering voice calls out from behind. Turning, you see Shiao Gian, his haughty expression filled with malice as he stalks towards you with his hulking bodyguard by his side.',
            },
            {
              kind: 'flag',
              flag: shiaoGianShenHendaHarrassmentMonth,
              value: 'month',
              global: true,
            },
            {
              kind: 'setMultiCharacter',
              left: [aeiMaName],
              right: [shiaoGianName],
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'sectRank_coreDisciple == 1 || sectRank_elder == 1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `"Still dirtying the streets of this fine city with your stench, I see." Turning his head he spots ${aeiMaName} following behind you. "They gave you a title and you still trail around with strays. How fitting."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `"Still dirtying the streets of this fine city with your stench, I see." Turning his head he spots ${aeiMaName} following behind you. "Ah, it wasn't just one wild dog, it was two. No wonder the smell was so pungent."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"A wild dog? That's nothing compared to a dog with its tail between its legs like you. What's got you so confident when you got thrashed before? Maybe that older fella watching us?"`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'angry',
              text: `"Y-you dare bring that up!" Shiao Gian shouts "It was all <b>LUCK</b> that {he/she} defeated me back then. However now, I don't deign to dirty my hands with filth like you two, so yes, my guard here will be the one to handle you."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'laughing',
              text: `"Wow <b>VERY</b> fierce alright. You better scram or else. I can knock some sense into you before your guard can close the distance and stop me."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'afraid',
              text: `Shiao Gian yelps and leaps back. "Y-you haven't heard the end of this!" Shiao Gian shouts, fleeing from the scene, his guard following close behind.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'stern',
              text: `"Cowards like him are supposed to be nobles? Nothing <i>noble</i> about those high pitched shrieks though."`,
            },
            {
              kind: 'clearCharacter',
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
              text: 'As you walk through the bustling streets of Shen Henda City, a sneering voice calls out from behind. Turning, you see Shiao Gian, his haughty expression filled with malice as he stalks towards you with his hulking bodyguard by his side.',
            },
            {
              kind: 'flag',
              flag: shiaoGianShenHendaHarrassmentMonth,
              value: 'month',
              global: true,
            },
            {
              kind: 'setMultiCharacter',
              left: [ziLiangName],
              right: [shiaoGianName, gianGuard.name],
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'sectRank_coreDisciple == 1 || sectRank_elder == 1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `"Still dirtying the streets of this fine city with your stench, I see." Turning his head he spots ${ziLiangName} following behind you. "Promotion has not improved your taste. You still collect failures wherever you go." Shiao Gian sneers while turning back to you. "The two of you suit each other well."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'smug',
                      text: `"Still dirtying the streets of this fine city with your stench, I see." Turning his head he spots ${ziLiangName} following behind you. "Ahh, that empty pocketed, dirt flinging nobody? You haven't been left behind yet?" Shiao Gian sneers while turning back to you. "The two of you suit each other well."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'worried',
              text: `"{forename}, this guy is still bothering you?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Unfortunately. His only good ability is showing up at the worst times."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: `"You remember me? That's good, never forget the Gian name. Now, if you don't want to get hurt, distance yourself from {him/her}."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'stern',
              text: `"I don't know what the extent of this is, but if you keep this up in the city I'll just call the guards. I'm sure the great Gian name will shine bright when their young scion is dragged home."`,
            },
            {
              kind: 'speech',
              character: gianGuard.name,
              pose: 'worried',
              text: `"Young master, we should leave."`,
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'shouting',
              text: `"Y-you haven't heard the end of this!" Shiao Gian shouts, before turning and fleeing from the scene, his guard following close behind.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'shrugging',
              text: `"All bark and no bite. Is he always like that {forename}?"`,
            },
            {
              kind: 'clearCharacter',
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
      text: 'As you walk through the bustling streets of Shen Henda City, a sneering voice calls out from behind. Turning, you see Shiao Gian, his haughty expression filled with malice as he stalks towards you with his hulking bodyguard by his side.',
    },
    {
      kind: 'flag',
      flag: shiaoGianShenHendaHarrassmentMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'sectRank_elder == 1',
          children: [
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: '"Still dirtying the streets of this fine city with your presence, I see. The sect must be desperate if it sends elders here for House Gian to laugh at." The guard beside him chuckles, a cruel smirk on his face.',
            },
          ],
        },
        {
          condition: 'sectRank_coreDisciple == 1',
          children: [
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: '"Still dirtying the streets of this fine city with your presence, I see. Come back when that senior badge can buy you a place among your betters." The guard beside him chuckles, a cruel smirk on his face.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: '"Still dirtying the streets of this fine city with your stench, I see. Don\'t you have some dirt to play with, back where you belong?" The guard beside him chuckles, a cruel smirk on his face.',
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore and continue',
          children: [
            {
              kind: 'text',
              text: "This coward isn't worth your time, so you ignore his taunts and continue walking. However, Shiao Gian steps into your path, blocking your way.",
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: '"So, the coward shows {his/her} true colours after all. Going to slink off and hide? I thought you were a cultivator, not a rat. Face my guard in the duelling arena and prove you\'re not just a commoner."',
            },
          ],
        },
        {
          text: 'Turn to confront him',
          children: [
            {
              kind: 'text',
              text: 'You will not stand for his torments again. Turning, you prepare yourself to confront him.',
            },
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'smug',
              text: '"Oh, think you\'re strong do you? If so, then face my guard and prove it in the duelling arena. This time, however, you will not be so lucky."',
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Refuse the challenge',
          children: [
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'shouting',
              text: '"You\'re worthless and will always stay worthless!" Shiao Gian shouts at your back as you walk off. "I\'m going to make sure everyone knows this!"',
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '-1',
            },
            {
              kind: 'text',
              text: 'Slowly, his voice fades into the background as you are swallowed by the crowd.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Accept the challenge',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Quickly, you make your way to the closest of the designated duelling arenas dotted throughout the city. A small crowd of onlookers stand around the raised stage, murmuring and pointing at the new challengers that have entered their midst. Shiao Gian and his guard set themselves up opposite you, the guard cracking his knuckles with a grin on his face.',
    },
    {
      kind: 'setMultiCharacter',
      left: [gianGuard.name],
      right: [shiaoGianName],
    },
    {
      kind: 'speech',
      character: gianGuard.name,
      pose: 'smiling',
      text: `"Young master, how do you want this handled?" The guard asks, his eyes never leaving you.`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'stern',
      text: '"Beat them down. I want to see that sect badge in the dirt."',
    },
    {
      kind: 'speech',
      character: gianGuard.name,
      pose: 'bowing',
      text: `"As you wish, young master."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'fightCharacter',
      character: gianGuard.name,
      spawnCondition: {
        hpMult: 1,
        buffs: [
          {
            name: 'Shiao Gian',
            vfx: getCompanionCombatVfx(shiaoGian),
            icon: shiaoGian.portrait,
            stats: undefined,
            canStack: false,
            beforeTechniqueEffects: [
              {
                kind: 'damage',
                amount: {
                  value: 0.45,
                  stat: 'power',
                },
              },
            ],
            stacks: 1,
            combatImage: {
              position: 'companion',
              image: shiaoGian.image,
            },
          },
        ],
      },
      victory: [
        {
          kind: 'text',
          text: "As the guard falls defeated at your feet, items spilling from his shattered spatial ring, Shiao Gian's eyes widen in disbelief.",
        },
        {
          kind: 'speech',
          character: shiaoGianName,
          pose: 'angry',
          text: '"How... how could this happen? You\'re just a commoner, a nobody!" His voice trembles with anger and humiliation. "You- You- I won\'t forget this!" He shouts, before turning and fleeing from the arena.',
        },
        {
          kind: 'text',
          text: "The surrounding onlookers cheer at your victory, a sound that seems to only push Shiao Gian's humiliation even higher. You watch him go, before turning to gather up the fallen loot.",
        },
        {
          kind: 'reputation',
          name: shenHendaCityName,
          amount: '1',
        },
        {
          kind: 'addItem',
          item: { name: basicCloudTalismanIII.name },
          amount: '1',
        },
        {
          kind: 'addItem',
          item: { name: condensedQiElixirMap.qiCondensation.name },
          amount: '2',
        },
        {
          kind: 'money',
          amount: '' + getNumericReward(2500, 'qiCondensation', 'Late'),
        },
        {
          kind: 'text',
          text: 'With everything of value collected, you leave the fallen guard and the arena behind.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'You fall before the combined might of the guard and Shiao Gian. As you lie on the ground, Shiao Gian steps forward, a malicious grin twisting his features.',
        },
        {
          kind: 'speech',
          character: shiaoGianName,
          pose: 'laughing',
          text: '"Haha! Pathetic! You thought you could challenge me? A mere commoner like you will never measure up to the greatness of the noble bloodlines. Know your place, insignificant worm. Now, guard, collect the rightful winnings from this scum and let us be off."',
        },
        {
          kind: 'speech',
          character: gianGuard.name,
          pose: 'bowing',
          text: `"As you wish, young master."`,
        },
        {
          kind: 'text',
          text: 'The guard steps forward and quickly snatches a sum of spirit stones from your ring, throwing you painfully back down onto the arena floor as he does so.',
        },
        {
          kind: 'money',
          amount: '-' + getNumericReward(2500, 'qiCondensation', 'Late'),
        },
        {
          kind: 'speech',
          character: shiaoGianName,
          pose: 'smug',
          text: '"You will go back to where you came from, if you know what\'s good for you. This city is not for the like of you." Shiao Gian sneers, before gesturing to his guard. "Come, we have work to do." He says, before the pair stride away.',
        },
      ],
    },
  ],
};

export const shiaoGianShenHendaHarrassmentRepeatTrigger: TriggeredEvent = {
  event: shiaoGianShenHendaHarrassmentRepeat,
  name: 'shiaoGianShenHendaHarrassmentRepeat',
  trigger: `${shenHendaShiaoGianConflictMonth} != 0 && (month-${shenHendaShiaoGianConflictMonth}) > 7 && hp > maxhp*0.5 && realm < coreFormation`,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName],
  resetMonths: {
    min: 3,
    max: 5,
  },
  triggerChance: 0.3,
  usesCooldown: true,
};
