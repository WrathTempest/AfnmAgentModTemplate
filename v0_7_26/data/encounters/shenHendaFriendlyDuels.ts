//Come across friendly individual inviting cultivators to minor duels with betting prizes
//'exchange pointers with random people', earn rewards by winning off intial bet
//choose 1 victory at start, and succeed small reward, 2 or 3 at start, increasing rewards. losing gives no reward

import { LocationEvent } from '../../types/location';
import { zhouXueyun } from '../monsters/tournament/bloodIII/zhouXueyun';
import { zhangQuiangui } from '../monsters/tournament/bloodIII/zhangQiangui';
import { liuMingjie } from '../monsters/tournament/celestialIII/liuMingjie';
import { sunXiaojie } from '../monsters/tournament/weaponIII/sunXiaojie';
import { linTianzing } from '../monsters/tournament/fistIII/linTianzing';
import { chenQianlan } from '../monsters/tournament/blossomIII/chenQianlan';
import { contestHost } from '../characters/contestHost';
import { liXueyan } from '../monsters/tournament/bloodIV/liXueyan';
import { liuKuangming } from '../monsters/tournament/bloodIV/liuKuangming';
import { wangFeiyun } from '../monsters/tournament/celestialIV/wangFeiyun';
import { chenRuyi } from '../monsters/tournament/weaponIV/chenRuyi';
import { meiLingxi } from '../monsters/tournament/fistIV/meiLingxi';
import { liangYinhua } from '../monsters/tournament/blossomIV/liangYinhua';
import { liYanhua } from '../monsters/tournament/fistV/liYanhua';
import { linXiaolan } from '../monsters/tournament/weaponV/linXiaolan';
import { weiHeifeng } from '../monsters/tournament/fistV/weiHeifeng';
import { shenTianTournamentFlag } from './encounterFlags';

const friendlyDuelsCooldown = 'friendlyDuelsCooldown';

export const shenHendaFriendlyDuelsIII: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `As you traverse the streets you are approached by a broadly smiling, extravagantly dressed man.`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      text: `"Excuse me {sir/ma'am} but I've got quite the offering for you, if you would like to hear it."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm not interested."`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Tell me more."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'smug',
      text: `"We've got quite the money making opportunity here, or perhaps a method to hone yourself, depending on how you look at it. We've got some quite skilled fighters waiting for a challenger to test their mettle."`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'smug',
      text: `"There's just a few rules..." A grimy smile plasters his face and the man wrings his hands before continuing. "You bet 10,000 spirit stones and then elect how many of our members you fight in a row before starting. If you achieve victory, you get paid double your investment per fighter, whattya say?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm interested, I'll buy in."`,
          condition: {
            kind: 'money',
            amount: 10000,
          },
          children: [],
        },
        {
          text: `"No thanks, I'll pass."`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'money',
      amount: `-10000`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'smiling',
      text: `"Excellent excellent! Then how many fighters do you wish to face?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"One."',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"I see, then one fighter it is, right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you wind through the streets to a simple arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [zhouXueyun],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought, and as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `20000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  text: `"Your techniques were brilliant, please consider gracing our arena again in the future!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the meager audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
        {
          text: '"Two."',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"Two fighters then! Right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you wind through the streets to a simple arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [zhangQuiangui, liuMingjie],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought, and even two in a row! And as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `40000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  text: `"Your techniques were brilliant, so please consider gracing our arena again in the future!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the bustling audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. Two in a row is a tough attempt, so worry not over it! However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
        {
          text: '"Three"',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"Ohhh! Three fighters, an exciting contender! Right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you wind through the streets to a simple arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [sunXiaojie, linTianzing, chenQianlan],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought! To handle three back to back fights, a truly spectacular showing! And of course, as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `80000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  text: `"Your techniques were brilliant, and your courage and strength stunning, so please do consider gracing our arena again in the future!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the overwhelming audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. Three is a row is a rare occurence at our arena, so worry not over it! However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rarity: 'incandescent',
  condition: 'money > 10000 && (hp > maxhp*0.5) && realm == 3',
  cooldown: { key: friendlyDuelsCooldown, min: 24, max: 36 },
};

export const shenHendaFriendlyDuelsIV: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `As you traverse the streets you are approached by a broadly smiling, extravagantly dressed man.`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      text: `"Excuse me {sir/ma'am} but I've got quite the offering for you, if you would like to hear it."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm not interested."`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Tell me more."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'smug',
      text: `"We've got quite the money making opportunity here, or perhaps a method to hone yourself, depending on how you look at it. We've got some quite skilled fighters waiting for a challenger to test their mettle."`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'smug',
      text: `"There's just a few rules..." A grimy smile plasters his face and the man wrings his hands before continuing. "You bet 50,000 spirit stones and then elect how many of our members you fight in a row before starting. If you achieve victory, you get paid double your investment per fighter, whattya say?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm interested, I'll buy in."`,
          condition: {
            kind: 'money',
            amount: 50000,
          },
          children: [],
        },
        {
          text: `"No thanks, I'll pass."`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'money',
      amount: `-50000`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'smiling',
      text: `"Excellent excellent! Then how many fighters do you wish to face?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"One."',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"I see, then one fighter it is, right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you wind through the streets to a simple arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [liXueyan],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought, and as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `100000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  text: `"Your techniques were brilliant, please consider gracing our arena again in the future!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the meager audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
        {
          text: '"Two."',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"Two fighters then! Right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you wind through the streets to a simple arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [liuKuangming, wangFeiyun],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought, and even two in a row! And as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `200000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  text: `"Your techniques were brilliant, so please consider gracing our arena again in the future!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the bustling audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. Two in a row is a tough attempt, so worry not over it! However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
        {
          text: '"Three"',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"Ohhh! Three fighters, an exciting contender! Right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you wind through the streets to a simple arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [chenRuyi, meiLingxi, liangYinhua],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought! To handle three back to back fights, a truly spectacular showing! And of course, as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `400000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  text: `"Your techniques were brilliant, and your courage and strength stunning, so please do consider gracing our arena again in the future!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the overwhelming audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. Three is a row is a rare occurence at our arena, so worry not over it! However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rarity: 'incandescent',
  condition: 'money > 50000 && (hp > maxhp*0.5) && realm == 4',
  cooldown: { key: friendlyDuelsCooldown, min: 24, max: 36 },
};

export const shenTianFriendlyDuelsV: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `As you move between the incandescent floating islands, you are approached by a broadly smiling, extravagantly dressed man.`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'bowing',
      text: `"Excuse me {sir/ma'am} you look to be quite the fighter, so I've got quite the offer for you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm not interested."`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Tell me more."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: contestHost.name,
      text: `"Many of the scions up here are rushing around all day every day completing their noble tasks. Closing star rifts, dismantling oppressive kingdoms, you know, generally maintaining world order..."`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'smug',
      text: `"Well, they've got quite the pent up frustrations due to their responsibilities and stress, so we gather every now and then to release that all at once. But they can't just do that willy-nilly see. So a sanctioned event was created, and all the noble scions are freely invited."`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      text: `"Our job, is to go around and scout potential participants, though they don't have the free luxury as the scions do. However, before you walk away! If you so happen to defeat the noble scions, then you get paid a big sum back for your efforts! So what do you say?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm interested, I'll buy in."`,
          condition: {
            kind: 'money',
            amount: 80000,
          },
          children: [],
        },
        {
          text: `"No thanks, I'll pass."`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'money',
      amount: `-80000`,
    },
    {
      kind: 'speech',
      character: contestHost.name,
      pose: 'smiling',
      text: `"Excellent excellent! Then now, you may choose how many members you fight at once. The more you choose, the greater the payout!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"One."',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"I see, then one scion it is, right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you're lead to an ornate arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [liYanhua],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought, and as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `160000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  text: `"Your techniques were brilliant, please consider gracing our arena again in the future!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the meager audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
        {
          text: '"Two."',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"Two scions then! Right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you're lead to an ornate arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [linXiaolan, weiHeifeng],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought, and even two in a row! And as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `320000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  text: `"Your techniques were brilliant, so please consider gracing our arena again in the future!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the bustling audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. Two in a row is a tough attempt, so worry not over it! However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
        {
          text: '"Three"',
          children: [
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'shouting',
              text: `"Ohhh! Three scions, an exciting and brave contender! Right this way!"`,
            },
            {
              kind: 'text',
              text: `Following the man, you're lead to an ornate arena.`,
            },
            {
              kind: 'speech',
              character: contestHost.name,
              pose: 'smiling',
              text: `"Now, if you'll please step on stage, we can get started!"`,
            },
            {
              kind: 'combat',
              enemies: [weiHeifeng, linXiaolan, liYanhua],
              victory: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'shouting',
                  text: `"A stunning fight, contender! Beautifully fought! To handle three back to back fights, a truly spectacular showing! And of course, as promised here is your reward!"`,
                },
                {
                  kind: 'money',
                  amount: `640000`,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  condition: `${shenTianTournamentFlag} != 1`,
                  text: `"Your techniques were brilliant, and your courage and strength stunning, so it is with great honor I present you this token!"`,
                },
                {
                  kind: 'flag',
                  condition: `${shenTianTournamentFlag} != 1`,
                  flag: shenTianTournamentFlag,
                  value: '1',
                  global: true,
                },
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smiling',
                  condition: `${shenTianTournamentFlag} == 1`,
                  text: `"As expected of a member invited to the grand tournament! We do hope to see you there of course, you have a number of ardent fans awaiting you!"`,
                },
                {
                  kind: 'text',
                  text: `To the shouts and applause of the overwhelming audience, you clasp your hands and make your exit.`,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: contestHost.name,
                  pose: 'smug',
                  text: `"Ahhh, thats too bad contender! Thanks for your attempt, you really livened up the crowd. Three is a row is a rare occurence at our arena, so worry not over it! However, if you'll please, exit down that way so we may continue todays fights. Do consider participating again in the future though!"`,
                },
                {
                  kind: 'text',
                  text: `Bowing your head slightly in embarrasment, you head out of the arena.`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rarity: 'incandescent',
  condition: 'money > 80000 && (hp > maxhp*0.5) && realm == 5',
  cooldown: { key: friendlyDuelsCooldown, min: 8, max: 14 },
};
