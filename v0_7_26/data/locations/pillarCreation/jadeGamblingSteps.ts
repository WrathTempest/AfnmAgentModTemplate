import { getGlobalLanguage, tr } from '../../../util/translation';
import { EventStep, Realm, Translatable } from '../../../types';
import {
  monthlyJadeGamblingFlag,
  jadeGamblingParticipatedFlag,
} from '../../../data/flags/locationFlags';
import { pavilionHost } from '../../characters/pavilionHost';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { celestialJadePavillion } from './celestialJadePavillion';

const higherRoomSteps = (
  roomRealm: Realm,
  realmDisplayName: string,
  sincerityCost: number,
  vouch: Translatable,
): EventStep[] => [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `realm >= ${roomRealm}`,
        children: [
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `The attendant looks you up and down for a moment, then bows. "Honoured cultivator. The <rlm>${realmDisplayName}</rlm> chamber is open to you. Please, this way."`,
          },
        ],
      },
      {
        condition: `${getPartyUpFlag(lingxiGianName)}`,
        children: [
          {
            kind: 'speech',
            character: lingxiGianName,
            pose: 'stern',
            text: vouch,
          },
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `The attendant bows. "Of course, my lady. Please, this way."`,
          },
        ],
      },
      {
        condition: `${getPartyUpFlag(jiaohuaLinName)}`,
        children: [
          {
            kind: 'speech',
            character: jiaohuaLinName,
            pose: 'serious',
            text: vouch,
          },
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `The attendant bows. "Of course, my lady. Please, this way."`,
          },
        ],
      },
      {
        condition: `contentRealmOverride >= ${roomRealm}`,
        children: [
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `The attendant glances at the register on her lectern, then back at you, and bows. "Honoured cultivator. Your name is already on our list. The <rlm>${realmDisplayName}</rlm> chamber is open to you. Please, this way."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: pavilionHost.name,
            text: `The attendant steps into your path, one hand raised. "Honoured cultivator, the <rlm>${realmDisplayName}</rlm> chamber is set aside for cultivators of that standing. We will seat guests of a lower realm, but the pavilion must ask for a further showing of sincerity before we do."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: tr('Pay {cost} spirit stones to show your sincerity', {
                  cost: sincerityCost.toLocaleString(getGlobalLanguage()),
                }),
                condition: { kind: 'money', amount: sincerityCost },
                children: [
                  { kind: 'money', amount: `-${sincerityCost}` },
                  {
                    kind: 'speech',
                    character: pavilionHost.name,
                    pose: 'bowing',
                    text: `The attendant accepts the stones with both hands and bows. "Your sincerity is noted, honoured cultivator. Please, this way."`,
                  },
                ],
              },
              {
                text: `Decline, and choose a different chamber`,
                children: [
                  {
                    kind: 'speech',
                    character: pavilionHost.name,
                    pose: 'bowing',
                    text: `The attendant inclines her head and steps aside. "Of course. Please, take your time."`,
                  },
                  { kind: 'gotoLabel', label: 'roomChoice' },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  { kind: 'stoneCutting', realm: roomRealm },
];

export const jadeGamblingSteps: EventStep[] = [
  {
    kind: 'location',
    location: celestialJadePavillion.name,
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${monthlyJadeGamblingFlag} == month`,
        children: [
          {
            kind: 'text',
            text: 'As you approach the ornate entrance of the Celestial Jade Pavilion, an elegantly dressed attendant steps forward with a respectful bow.',
          },
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `"Esteemed cultivator, if you are looking to participate in the Celestial Jade Appraisal I must inform you that the event has already concluded for this month. However, we would be delighted to welcome you next month when we present a new selection of exquisite jades. Please, do consider joining us then."`,
          },
          {
            kind: 'exit',
          },
        ],
      },
      {
        condition: `realm < pillarCreation && contentRealmOverride >= pillarCreation`,
        children: [
          {
            kind: 'text',
            text: 'As you approach the ornate entrance of the Celestial Jade Pavilion, an elegantly dressed attendant steps forward with a respectful bow.',
          },
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `She glances at the register on her lectern, then back at you, and bows a second time. "Honoured cultivator. A notice reached us from the inner archives of the Court before our gates opened. Your name is in the senior ledger." She steps aside. "The Celestial Jade Pavilion welcomes you. Please, this way."`,
          },
        ],
      },
      {
        condition: `realm < pillarCreation`,
        children: [
          {
            kind: 'text',
            text: 'As you approach the ornate entrance of the Celestial Jade Pavilion, an elegantly dressed attendant steps forward with a respectful bow.',
          },
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `"Honoured cultivator, the Celestial Jade Pavilion welcomes you. I must however inform you that our establishment prides ourselves on the exclusive nature of our events. Participation requires some measure of that, either financial backing, political backing, or a showing of cultivation base."`,
          },
          {
            kind: 'speech',
            character: pavilionHost.name,
            text: `She looks you up and down for a moment. "With that in mind, I must ask you to prove your backing with a... financial donation. If you are unable to do so, I am afraid I must ask you to leave."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Ask ${lingxiGianName} to vouch for you.`,
                showCondition: `${getPartyUpFlag(lingxiGianName)}`,
                children: [
                  {
                    kind: 'text',
                    text: "The attendant's eyes widen as they recognize the figure beside you, and they quickly bow deeply, their demeanour shifting from dismissive to respectful.",
                  },
                  {
                    kind: 'speech',
                    character: pavilionHost.name,
                    pose: 'startled',
                    text: `"My lady Gian! I-I did not expect to see you here! How may I serve you?"`,
                  },
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'stern',
                    text: `"My friend here is a guest of House Gian. We will be participating this month, let us pass."`,
                  },
                  {
                    kind: 'text',
                    text: 'The attendant nods vigorously, her face pale.',
                  },
                  {
                    kind: 'speech',
                    character: pavilionHost.name,
                    pose: 'bowing',
                    text: `"Of course, my lady! Please, enter the pavilion and enjoy the event."`,
                  },
                ],
              },
              {
                text: `Ask ${jiaohuaLinName} to vouch for you.`,
                showCondition: `${getPartyUpFlag(jiaohuaLinName)}`,
                children: [
                  {
                    kind: 'text',
                    text: "The attendant's eyes widen as they recognize the figure beside you, and they quickly bow deeply, their demeanour shifting from dismissive to respectful.",
                  },
                  {
                    kind: 'speech',
                    character: pavilionHost.name,
                    pose: 'startled',
                    text: `"My lady Lin! I-I did not expect to see you here! How may I serve you?"`,
                  },
                  {
                    kind: 'speech',
                    character: jiaohuaLinName,
                    pose: 'serious',
                    text: `"My friend here is a guest of House Lin. We will be participating this month, let us pass."`,
                  },
                  {
                    kind: 'text',
                    text: 'The attendant nods vigorously, her face pale.',
                  },
                  {
                    kind: 'speech',
                    character: pavilionHost.name,
                    pose: 'bowing',
                    text: `"Of course, my lady! Please, enter the pavilion and enjoy the event."`,
                  },
                ],
              },
              {
                text: 'Pay 100,000 spirit stones to participate',
                condition: {
                  kind: 'money',
                  amount: 100000,
                },
                children: [
                  {
                    kind: 'money',
                    amount: '-100000',
                  },
                  {
                    kind: 'speech',
                    character: pavilionHost.name,
                    pose: 'startled',
                    text: `The attendant looks surprised as you produce the stones, before dipping into a deep bow. "Honoured cultivator, your generosity is noted. Please, enter the pavilion and enjoy the event."`,
                  },
                ],
              },
              {
                text: 'Decline to participate',
                children: [
                  {
                    kind: 'text',
                    text: 'You decide that the entry fee is too steep for now and turn away from the pavilion.',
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
        condition: '1',
        children: [
          {
            kind: 'text',
            text: 'As you approach the ornate entrance of the Celestial Jade Pavilion, an elegantly dressed attendant steps forward with a respectful bow.',
          },
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `"Honoured cultivator, the Celestial Jade Pavilion welcomes you. You will be pleased to know that this month we have a truly wondrous selection of jades. I hope you enjoy it."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'text',
    text: 'You move through to the center of the pavilion where a large table is set up, covered in various pieces of jade, each more exquisite than the last. The air is thick with anticipation as cultivators gather around, their eyes gleaming with the prospect of acquiring rare treasures.',
  },
  {
    kind: 'speech',
    character: pavilionHost.name,
    pose: 'bowing',
    text: `"Welcome, esteemed guests. Today, we have a selection of the finest extracts from the mines of the great Jade Forest. Each piece has been carefully selected for its resonance, but we have not cut them to reveal what lies within."`,
  },
  {
    kind: 'speech',
    character: pavilionHost.name,
    text: `"The pavilion has set aside a chamber for each tier of cultivation. Choose the room that calls to you, and we shall reveal the stones together. May the heavens guide your choice and may luck smile upon you all."`,
  },
  {
    kind: 'label',
    label: 'roomChoice',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Sit in the Pillar Creation chamber',
        children: [
          {
            kind: 'speech',
            character: pavilionHost.name,
            pose: 'bowing',
            text: `The attendant bows. "Of course. Please follow me to the Pillar Creation chamber."`,
          },
          { kind: 'stoneCutting', realm: 'pillarCreation' },
        ],
      },
      {
        text: 'Sit in the Life Flourishing chamber',
        children: higherRoomSteps(
          'lifeFlourishing',
          'Life Flourishing',
          200000,
          tr(
            '"My friend will be sitting in the <rlm>Life Flourishing</rlm> chamber this month. See to it."',
          ),
        ),
      },
      // {
      //   text: 'Sit in the World Shaping chamber',
      //   children: higherRoomSteps('worldShaping', 'World Shaping', 2000000),
      // },
      // {
      //   text: 'Sit in the Inner Genesis chamber',
      //   children: higherRoomSteps('innerGenesis', 'Inner Genesis', 8000000),
      // },
      // {
      //   text: 'Sit in the Soul Ascension chamber',
      //   children: higherRoomSteps('soulAscension', 'Soul Ascension', 30000000),
      // },
    ],
  },
  {
    kind: 'speech',
    character: pavilionHost.name,
    pose: 'bowing',
    text: `"We thank all participants for joining us in this month's Celestial Jade Appraisal. May your insights continue to sharpen, and we look forward to presenting new treasures in our next gathering."`,
  },
  {
    kind: 'text',
    text: "The attendants begin preparing the pavilion for the next event as cultivators gradually disperse, some already discussing strategies for next month's selection.",
  },
  {
    kind: 'flag',
    flag: monthlyJadeGamblingFlag,
    value: 'month',
    global: true,
  },
  {
    kind: 'flag',
    flag: jadeGamblingParticipatedFlag,
    value: `${jadeGamblingParticipatedFlag} + 1`,
    global: true,
  },
];
