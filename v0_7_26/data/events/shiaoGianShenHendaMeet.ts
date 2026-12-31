import { getCompanionCombatVfx } from '../../util/getCompanionCombatVfx';
import { GameEvent, TriggeredEvent } from '../../types/event';
import { getNumericReward } from '../../util/getNumericReward';
import { gianGuard } from '../characters/gianGuard';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { shiaoGian } from '../characters/shiaoGian/shiaoGian';
import { shiaoGianGoToShenHenda, shiaoGianName } from '../characters/shiaoGian/shiaoGianFlags';
import { shenHendaArrivalMonth, shenHendaShiaoGianConflictMonth } from '../flags/monthFlags';
import { skyfallBow } from '../items/artefacts/skyfallBow';
import { cloudTalismanII } from '../items/talisman/cloudTalisman';
import { flag } from '../../util/flag';
import { fadingClouds } from '../items/mount/fadingCloud';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../locations/locationNames';

const equippedCloudCondition = fadingClouds
  .map((cloud) => `equipped_${flag(cloud.name)}`)
  .join(' || ');

const shiaoGianShenHendaMeet: GameEvent = {
  recapMetric: 'shiaoGianHarassment',
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: 'As you walk through the bustling streets of Shen Henda City, a sneering voice calls out from behind. Turning, you see Shiao Gian, his haughty expression filled with malice as he stalks towards you.',
    },
    {
      kind: 'flag',
      flag: shenHendaShiaoGianConflictMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'shiaoGianShenHendaEncounter',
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
              text: '"Ah, the sect has sent an elder to walk among the noble Houses. Does that title make you feel important here? It will not protect you."',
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
              text: '"Ah, the sect\'s senior disciple. Did you come to see how little your badge matters beside noble blood? Here, the Houses rule."',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: `(${equippedCloudCondition}) && mount >= qiCondensation`,
                  children: [
                    {
                      kind: 'speech',
                      character: shiaoGianName,
                      pose: 'startled',
                      text: `Shiao stops a few paces away, staring at your cloud. "Where did you get that? You parade it through Shen Henda as though you were a Gian. Your sect badge bought you some protection in the mountains. Here, the Houses rule."`,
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
                      text: '"Ah, if it isn\'t the weakling who dares to tread on the same ground as the noble Houses. Tell me, how does it feel to be so unimportant compared to those of true noble blood? You may have been able to stand tall back in the sect, but here the Houses rule. Here, you are nothing."',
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
              text: '"Leaving so soon? I haven\'t even shown you the gifts my family bestowed upon me. Meet my new guard!"',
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
              text: '"Ha! You think you\'re so strong! You won\'t be able to keep that expression when you see what my family, have bestowed upon me. Meet my new guard!"',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'From the crowd emerges a burly cultivator, adorned in Gian family insignia. His arms look like they could snap a tree in half, and his eyes are fixed on you with a look of derision.',
    },
    { kind: 'setMultiCharacter', left: [gianGuard.name], right: [shiaoGianName] },
    {
      kind: 'speech',
      character: gianGuard.name,
      pose: 'bowing',
      text: `"Young master, how can this one be of service?"`,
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
    { kind: 'clearCharacter' },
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
                  value: 0.3,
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
          pose: 'worried',
          text: '"How... how could this happen? You\'re just a commoner, a nobody!" His voice trembles with anger and humiliation. "You- You- I won\'t forget this!" He shouts, before turning and fleeing.',
        },
        {
          kind: 'text',
          text: "Chasing him down at the center of his family's power would likely prove fatal, so you turn to gather up the fallen loot.",
        },
        {
          kind: 'addItem',
          item: { name: cloudTalismanII.name },
          amount: '1',
        },
        {
          kind: 'addItem',
          item: { name: skyfallBow.name },
          amount: '1',
        },
        {
          kind: 'money',
          amount: '' + getNumericReward(2500, 'qiCondensation', 'Middle'),
        },
        {
          kind: 'text',
          text: 'With everything of value collected, you leave the fallen man and the site of the conflict behind.',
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
          text: '"Haha! Pathetic! You thought you could challenge me? A mere commoner like you will never measure up to the greatness of the noble bloodlines. Know your place, insignificant worm."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Struggle to stand',
              children: [],
            },
          ],
        },
        {
          kind: 'text',
          text: 'Despite your injuries, you manage to get back on your feet, facing Shiao Gian with determination burning in your eyes.',
        },
        { kind: 'setMultiCharacter', left: [shiaoGianName], right: [shenHendaGuard.name] },
        {
          kind: 'speech',
          character: shiaoGianName,
          pose: 'stern',
          text: '"What\'s this? Trying to defy the natural order, are you? You are nothing but a temporary annoyance to me, a mere blot on the fabric of greatness. Prepare to-"',
        },
        {
          kind: 'speech',
          character: shenHendaGuard.name,
          pose: 'shouting',
          text: `"Break it up, break it up!" A voice shouts, before a squad of city guards barrel around the corner. The lead guard pauses as he takes in Shiao Gian's regalia, sigil and all, before stepping between you. "Master Gian, you know the city laws. Laws that your family themselves helped put into place. Duels must be sanctioned, and limited to designated areas. I will be forced to report this infraction to your Patriarch."`,
        },
        {
          kind: 'speech',
          character: shiaoGianName,
          pose: 'afraid',
          text: 'An expression of horror flashes over Shiao Gian\'s face. "I... uh... Don\'t think there will be any need for that. I will take my leave." Turning, he hurries away.',
        },
        { kind: 'setCharacter', character: shenHendaGuard.name },
        {
          kind: 'speech',
          character: shenHendaGuard.name,
          pose: 'stern',
          text: `"You'd best get yourself cleaned up, and then stay out of the way of the Houses." The guard says without facing you. "Otherwise, you'll end up dead." With that, the guards also move away, leaving you alone.`,
        },
        { kind: 'clearCharacter' },
      ],
    },
  ],
};

export const shiaoGianShenHendaMeetTrigger: TriggeredEvent = {
  event: shiaoGianShenHendaMeet,
  name: 'shiaoGianShenHendaMeet',
  trigger: `${shiaoGianGoToShenHenda} == 1 && (month-${shenHendaArrivalMonth}) > 3 && hp > maxhp*0.5`,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName],
  triggerChance: 0.5,
};
