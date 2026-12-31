//fetch quests

import { alpha } from '../../../util/alphaBuff';
import {
  createLuYushanRangeHuntMission,
  createLuYushanRangePackQuest,
} from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { createDeliveryQuest, createFetchQuest } from '../../../util/missionHallHelpers';
import { yunHaotianName } from '../../characters/characterNames';
import { heavenlySwordDiscipleFemale } from '../../characters/heavenlySword/heavenlySwordDiscipleFemale';
import { heavenlySwordDiscipleFemale2 } from '../../characters/heavenlySword/heavenlySwordDiscipleFemale2';
import { heavenlySwordDiscipleMale } from '../../characters/heavenlySword/heavenlySwordDiscipleMale';
import { heavenlySwordDiscipleMale2 } from '../../characters/heavenlySword/heavenlySwordDiscipleMale2';
import { freeCultivatorRogueFemale2 } from '../../characters/rogueTradeHub/freeCultivatorRogueFemale2';
import { bottleneckBreakthroughPillPlusMap } from '../../items/breakthrough/bottleneck';
import { tinglingPowderJadeElixirMap } from '../../items/elixir/tinglingPowderJade';
import { marbledFur } from '../../items/material/fur';
import { marbledScale } from '../../items/material/scale';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { upgradeJadeV } from '../../items/upgradeJade';
import {
  easternLuYuShanPassName,
  heavenlySwordSectName,
  luYuShanEastUpperPassName,
  luYuShanWestUpperPassName,
  rogueTradeHubName,
  westernLuYuShanPassName,
} from '../../locations/locationNames';
import { luYuShanCenter1 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanCenter1';
import { luYuShanCenter2 } from '../../locations/pillarCreation/luYuShanLocations/luYuShanCenter2';
import { baiXiong } from '../../monsters/pillarCreation/baiXiong';
import { chenGuo } from '../../monsters/pillarCreation/chenGuo';
import { fenglai } from '../../monsters/pillarCreation/fenglai';
import { yuhou } from '../../monsters/pillarCreation/yuhou';
import { zhiQiang } from '../../monsters/pillarCreation/zhiQiang';
import { zhuhuang } from '../../monsters/pillarCreation/zhuhuang';

export const chenGuoPack = createLuYushanRangePackQuest(
  chenGuo,
  westernLuYuShanPassName,
  'The nearby beasts are getting out of hand. Go and trim the population before it starts affecting those smaller, helpless villages.',
  'The sound of hooves echo throughout the pass. Dust billows as a pack of Chen Guo appear, already thorougly enraged.',
  getNumericReward(1530, 'pillarCreation', 'Early'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const fenglaiPack = createLuYushanRangePackQuest(
  fenglai,
  easternLuYuShanPassName,
  'The nearby beasts are getting out of hand. Go and trim the population before it starts affecting those smaller, helpless villages.',
  'Defeaning bleating bounces off the walls throughout the pass. Rushing towards the source you find a pack of Fenglai resting. At your appearance, they all stand and charge at you.',
  getNumericReward(1570, 'pillarCreation', 'Early'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const fenglaiAlpha = createLuYushanRangeHuntMission(
  fenglai,
  westernLuYuShanPassName,
  `A shockingly powerful Fenglai has been reported at the ${westernLuYuShanPassName}. Relying on free cultivators is impossible, head there and exterminate it.`,
  "Rushing through the pass, you quickly reach the reported location. Resting in a natural alcove lies a Fenglai, twice the size of it's kind. Sensing your approach, it stands and paws the ground threateningly before charging headfirst at you.",
  getNumericReward(1640, 'pillarCreation', 'Early'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const chenGuoAlpha = createLuYushanRangeHuntMission(
  chenGuo,
  easternLuYuShanPassName,
  'An injured free cultivator brought back news of a rampaging Chen Guo. Based on the details, it is most likely an alpha. Take care of it.',
  'The crashing sounds of boulders falling and dirt tumbling down the mountainside are all you can hear as you rush along the pass. Finally reaching the source, you are faced with a massive Chen Guo who lets out an ear shattering bleat before charging towards you.',
  getNumericReward(1680, 'pillarCreation', 'Early'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const zhuhuangPack = createLuYushanRangePackQuest(
  zhuhuang,
  luYuShanWestUpperPassName,
  'A band of cultivators reported a pack of Zhuhuang causing issues in the pass. Go and remove the problem.',
  'You stealthily approach where the band of Zhuhuang were last spotted. As you creep forward a stone breaks free and falls forward down the hill. Right as you attempt to flee to try again later, you find yourself surrounded by the pack.',
  getNumericReward(1525, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const yuhouPack = createLuYushanRangePackQuest(
  yuhou,
  luYuShanEastUpperPassName,
  `Sect Disciples have designated an area of the ${luYuShanEastUpperPassName} as exceedingly dangerous. It appears a large number of ${yuhou.name} have gathered. Your task is to eliminate them.`,
  'You are walking through the stony pass listening to the sounds of the wind, trees swaying, and faint bird calls echoing through the pass. Suddenly, at the drop of a hat, all noises cease around you. Jolting at the revelation, you spin around and find a pack of Yuhou have appeared on the rocks surrounding you.',
  getNumericReward(1545, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const yuhouAlpha = createLuYushanRangeHuntMission(
  yuhou,
  luYuShanWestUpperPassName,
  "A wife of a free cultivator we've had dealings with came recently, begging to borrow our hand for vengeance. It appears the man encountered a Yuhou and fought to bring it home for resources, only to discover it was far stronger than typically. He made it back critically injured carrying the news just before passing. Find and execute the beast.",
  'You leap up to pass over some boulders and land in a small clearing. Taking two steps forward, you pause before jumping up suddenly. Right as you move a blur flashes below you striking the point you were just at. You float down and eye up a massive Yuhou glaring up at you.',
  getNumericReward(1635, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const zhuhuangAlpha = createLuYushanRangeHuntMission(
  zhuhuang,
  luYuShanEastUpperPassName,
  "An elder brought back news from the Lu Yushan Range, an Alpha Zhuhuang has appeared. While it isn't aggressively expanding it's territory, it has attacked anything that comes near and has become a nuisance for any sort of travel. Go and take care of it.",
  "Arriving at the cusp of the zone of control described by the elder, you pace back and forth a bit before rushing in. The moment you step in the beast's cry rings out and it appears before you, fury in it's eyes.",
  getNumericReward(1685, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const baiXiongPack = createLuYushanRangePackQuest(
  baiXiong,
  luYuShanCenter1.name,
  'The local Bai Xiong have grown to a degree beyond acceptable levels. Furthermore, a flock of them has been spotted harassing our disciples out for training. Head there and clear the area.',
  "Your arrival sets off the beasts. A flock of Bai Xiong take to the skies whipping up a frenzied wind as these circle you like you're their prey.",
  getNumericReward(1515, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const zhiQiangPack = createLuYushanRangePackQuest(
  zhiQiang,
  luYuShanCenter2.name,
  "We've received news of a hollow of Zhi Qiang in the Lu Yushan Range. By themselves they aren't too much of a threat, but with them amassing like this, they become a much more significant threat. Go and clear them out.",
  "You're travels in the range result in you locating the described hollow of snakes. A group of Zhi Qiang exit and bare their fangs at you before rushing forward.",
  getNumericReward(1595, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const baiXiongAlpha = createLuYushanRangeHuntMission(
  baiXiong,
  luYuShanCenter2.name,
  "We've recently lost contact with some outer disciples in the Lu Yushan Range. The last notice they sent was of them tracking a Bai Xiong. Their strength was sufficient to overcome a standard Bai Xiong, so we believe this may be an Alpha. With the duration they've been gone, they likely have already become food for the beast. Your job is to find it and kill it.",
  "After tracking the path those disciples once walked, you arrive at a cave near the peak of the local area's tallest peak. On the rocks outside there is nothing left but rust red stains. Your arrival sets off the master of the cave and giant bird flies out, crying out in anger over your trespassing.",
  getNumericReward(1695, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const zhiQiangAlpha = createLuYushanRangeHuntMission(
  zhiQiang,
  luYuShanCenter1.name,
  "A contact has comissioned the retrieval of some materials from an Alpha Zhi Qiang. We've just recently located the lair of one and need you to go take care of it.",
  "Walking through a passage filled with cave openings you wander aimlessly before hearing the sound of scales scraping on stone. You quiet down as you watch an enormous Zhi Qiang emerge from a tunnel nearby. Turns out the tunnels were burrows formed by the snake itself! The snake turns its head to focus one of it's beady eyes on you before jolting forward to attack.",
  getNumericReward(1620, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const worriedSectSister = createDeliveryQuest(
  easternLuYuShanPassName,
  `A worried disciple of the ${heavenlySwordSectName} has posted a request asking for someone to prepare some ${recuperationPillMap.pillarCreation.name} and search out a dispatched party of disciples. Much time has past since their last correspondence, so the requester grew worried. Travel to ${easternLuYuShanPassName}, find the party, and if needed, render aid.`,
  [
    {
      kind: 'text',
      text: `You begin exploring the pass by following the path the prior party messaged back. You quickly gain their trail and witness the various points of battle they undertook for training.`,
    },
    {
      kind: 'text',
      text: `With each battlefield passed you notice that there seems to be no issues. Aside from beast remnants there are no signs of the disciples struggling. They chose their fights carefully, and prepared well for each fight by the look of things.`,
    },
    {
      kind: 'text',
      text: `This assessment remained true until you come across a zone of total destruction. Not only are there the remains of beasts, but even two disciples of the team perished in the vicinity. After analyzing the battlefield you come to the conclusion that the beasts around here couldn't cause this level of devastation.`,
    },
    {
      kind: 'text',
      text: `You hasten your pace and chase along the path of ruin. Hopefully you can catch up to the remaining disciples before any more losses occur.`,
    },
    {
      kind: 'location',
      location: luYuShanEastUpperPassName,
    },
    {
      kind: 'text',
      text: `Finally you catch up and find three massive beasts surrounding a tiny cave. Based on the tracks and blood, the disciples fled through the small opening to safety. Eying up the beasts, they clearly meet the criteria of alphas. There have been no reports of alphas let alone three, its incredibly impressive they only took two losses after being ambushed while in combat.`,
    },
    {
      kind: 'text',
      text: `Stepping forward, you must first deal with these beasts, then you can render aid to the remaining disciples.`,
    },
    {
      kind: 'combat',
      enemies: [alpha(fenglai), alpha(fenglai), alpha(fenglai)],
      victory: [
        {
          kind: 'text',
          text: `You blast down the final Fenglai and can finally relax. You collect yourself and step into the cave to find out the fate of the Heavenly Sword disciples.`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: `These beasts prove too powerful and a combined effort takes you by surprise and you are forced to flee for your life.`,
        },
        {
          kind: 'exit',
        },
      ],
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale.name,
      pose: 'bowing',
      text: `"Thank you for saving us {sir/ma'am}, we thought we were going to die in this cave..."`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleFemale.name,
      pose: 'sad',
      text: `"I just wish you arrived yesterday, maybe we wouldn't have lost..." She says, before faltering into low sobs.`,
    },
    {
      kind: 'text',
      text: `You assess the state of the disciples and while many are injured, there were no further losses beyond those first two. You begin passing out the recuperation pills while explaining the task you accepted back at their sect.`,
    },
  ],
  recuperationPillMap.pillarCreation,
  15,
  [
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale.name,
      text: `"So the sect noticed and sent help, no wonder someone so capable showed up."`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleFemale2.name,
      pose: 'bowing',
      text: `"Thank you for your help. This cave has proved to be a safe enough place, and with those alpha corpses outside, it should be safe to stay here a bit longer. We'll use these pills to recover before heading back to the sect."`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleFemale2.name,
      pose: 'sad',
      text: `"I'm their leader, but I lead them to their deaths... Please, take these spirit stones. Our lives are worth more than anything I can give, but I hope you accept this paltry gift as thanks. We are in your debt."`,
    },
  ],
  getNumericReward(1975, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const breakthroughPillDelivery = createDeliveryQuest(
  rogueTradeHubName,
  `Some breakthrough pills commissioned by leaders within the ${rogueTradeHubName} have been neglected for some time. Many disciples disdain delivering the pills especially for such a pittance reward. Gather and deliver those pills in our name.`,
  [
    {
      kind: 'speech',
      character: freeCultivatorRogueFemale2.name,
      pose: 'stern',
      text: `"Oh, you aren't a Heavenly Sword disciple, how unexpected." She says, before continuing. "You've brought the breakthrough pills though? I hope you haven't called me out to waste time. There are better ways to get my attention if you were interested."`,
    },
  ],
  bottleneckBreakthroughPillPlusMap.pillarCreation,
  3,
  [
    {
      kind: 'speech',
      character: freeCultivatorRogueFemale2.name,
      pose: 'laughing',
      text: `"Ah, you were telling the truth. What a shame, you are kinda cute. Oh well, delivery acknowledged, thanks for the effort."`,
    },
  ],
  getNumericReward(800, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const luyuShanMaterialsFetch = createFetchQuest(
  'Disciple Urgent Call For Material Extraction',
  'A small party of disciples have found a bit of fortune and sent back news that they have filled their spatial rings. They requested someone come collect the resources while they stand guard before continuing their exploration.',
  luYuShanCenter1.name,
  `Explore the Central Lu Yushan Range and collect the party's haul.`,
  [
    {
      kind: 'setMultiCharacter',
      left: [heavenlySwordDiscipleMale2.name],
      right: [heavenlySwordDiscipleFemale.name],
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale2.name,
      pose: 'stern',
      text: `"A Nine Mountains disciple? You'd best leave, this is our territory, and our training zone."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I was sent by your elders."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale2.name,
      pose: 'stern',
      text: `And I'm supposed to just believe that?"`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleFemale.name,
      text: `"Senior apprentice brother, I just received word from the sect. A Nine Mountain disciple by the name of {forename} has been entrusted with our task."`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale2.name,
      text: `"How very convenient, you've saved me from quite the tense and awkward situation Junior sister." He turns back to you before saying. "Apologies, {sir/ma'am} {forename}. We are holding quite the sum of goods, so I was naturally very protective."`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale2.name,
      pose: 'bowing',
      text: `"Thank you for taking on this request, we are counting on you to bring back these treasures!"`,
    },
    { kind: 'clearCharacter' },
  ],
  heavenlySwordSectName,
  `Return to the ${heavenlySwordSectName} and drop off the resources.`,
  [
    {
      kind: 'speech',
      character: yunHaotianName,
      pose: 'smiling',
      text: `"Welcome back {forename}, did you manage to collect the resources from the party in the Lu Yushan Range?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Yes, here it is."`,
          children: [],
        },
        {
          text: `Ask about a resource reward`,
          condition: {
            kind: 'socialStatistic',
            stat: `charisma`,
            amount: 2500,
          },
          children: [
            {
              kind: 'speech',
              character: yunHaotianName,
              pose: 'laughing',
              text: `"Oh?" He starts, before laughing boisterously and continuing. "It has been a long time before someone tried to take advantage of me like this!"`,
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              text: `"The haul this time is truly tempting, I cannot blame you. Take these things, its but a fraction of what was brought in."`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: { name: upgradeJadeV.name },
                  amount: `2`,
                },
                {
                  item: { name: tinglingPowderJadeElixirMap.pillarCreation.name },
                  amount: `3`,
                },
                {
                  item: { name: marbledScale.name },
                  amount: `7`,
                },
                {
                  item: { name: marbledFur.name },
                  amount: `9`,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      pose: 'smiling',
      text: `"Excellent work, thank you for your assistance. Our hands were a bit tied, all capable disciples are out on missions currently, so this was a stroke of luck you were around. Here is your reward as well."`,
    },
  ],
  getNumericReward(1425, 'pillarCreation', 'Middle'),
  1,
  heavenlySwordSectName,
  'exalted',
);

export const heavenlySwordPillarCreationQuests = [
  luyuShanMaterialsFetch,
  breakthroughPillDelivery,
  worriedSectSister,
  zhiQiangAlpha,
  zhiQiangPack,
  baiXiongPack,
  baiXiongAlpha,
  zhuhuangAlpha,
  zhuhuangPack,
  yuhouAlpha,
  yuhouPack,
  chenGuoAlpha,
  chenGuoPack,
  fenglaiAlpha,
  fenglaiPack,
];
