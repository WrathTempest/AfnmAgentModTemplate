import { GameEvent, TriggeredEvent } from '../../types/event';
import { gianGuard } from '../characters/gianGuard';
import { shiaoGianName } from '../characters/shiaoGian/shiaoGianFlags';
import { shenHendaShiaoGianConflictMonth } from '../flags/monthFlags';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../locations/locationNames';
import { shiaoGianCFEventMonth, shiaoGianShenHendaHarrassmentMonth } from '../quests/questFlags';
import { flag } from '../../util/flag';
import { fadingClouds } from '../items/mount/fadingCloud';

const equippedCloudCondition = fadingClouds
  .map((cloud) => `equipped_${flag(cloud.name)}`)
  .join(' || ');

const shiaoGianShenHendaCoreFormation: GameEvent = {
  recapMetric: 'shiaoGianHarassment',
  location: shenHendaCityStreetName,
  steps: [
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
          condition: `(${equippedCloudCondition}) && mount >= qiCondensation`,
          children: [
            {
              kind: 'speech',
              character: shiaoGianName,
              pose: 'stern',
              text: `Shiao Gian steps into your path, his gaze moving over the cloud beside you. "Parading that thing through our city? Get it off the street. I have servants with a better claim to ride it." The guard looks from your cloud to you.`,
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
          text: `"How many times do we need to do this, Shiao? Haven't you had enough?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'worried',
      text: `"How dare you speak to me like that, I..." The words die on his lips as he takes in your cultivation level. "Again? How have you advanced <i>AGAIN</i>!? D-deal with {him/her}, guard!" He shouts, waving a hand.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [gianGuard.name],
      right: [shiaoGianName],
    },
    {
      kind: 'speech',
      character: gianGuard.name,
      pose: 'worried',
      text: `"Young master, they're <i>Core Formation</i>. I don't think I can..."`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'angry',
      text: '"You dare defy me too!? Why am I surrounded by incompetence!?" His eyes are wild, his face red, spittle flying from his mouth as he screams. "I am a Gian! A GIAN! You will OBEY ME!"',
    },
    {
      kind: 'speech',
      character: gianGuard.name,
      pose: 'stern',
      text: `"Young master, my instructions are clear. Protect you, and ensure your safety. Starting conflicts with those of a higher realm would be failing that duty. Your father would punish me severely if I were to fail in that."`,
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'shouting',
      text: '"Fine. Fine!" He says, spinning back to you and gesturing with one hand. "Y-you. Just get out! I don\'t want to see you here again. You hear me? Get out!"',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Make me."`,
          children: [],
        },
        {
          text: `"Maybe if you spent more time training and less being a dick, you'd match me."`,
          children: [],
        },
        {
          text: `Ignore him.`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: shiaoGianName,
      pose: 'angry',
      text: `"H-how dare... d-dare you! I'll-" The rest of his tirade is lost as the guard quickly pulls him away, the young noble's face a mask of fury and humiliation.`,
    },
    {
      kind: 'flag',
      flag: shiaoGianCFEventMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: 'Quickly, the pair disappear back into the crowd, leaving you alone.',
    },
  ],
};

export const shiaoGianShenHendaCoreFormationTrigger: TriggeredEvent = {
  event: shiaoGianShenHendaCoreFormation,
  name: 'shiaoGianShenHendaCoreFormation',
  trigger: `${shenHendaShiaoGianConflictMonth} != 0 && (month-${shenHendaShiaoGianConflictMonth}) > 7 && hp > maxhp*0.5 && realm == coreFormation`,
  screens: ['location'],
  locations: [shenHendaCityName, mausoleumGateName],
};
