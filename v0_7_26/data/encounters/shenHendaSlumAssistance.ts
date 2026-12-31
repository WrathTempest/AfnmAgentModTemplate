//Little girl begging cultivators to help
//explains that some of the corrupt mad cultivators have found a way into the slums of the city
//assist or ignore

import { LocationEvent } from '../../types/location';
import { genericYoungGirl } from '../characters/genericYoungGirl';
import { shenHendaCityName } from '../locations/locationNames';
import {
  maddenedScavengerBlood,
  maddenedScavengerWeapon,
} from '../monsters/qiCondensation/maddenedScavenger';

export const shenHendaSlumAssistance: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Walking through the streets you notice a young girl running from cultivator to cultivator, seemingly distraught and urgent in her actions. As you approach, the cultivator she was speaking with shoves her out of the way and flies off.`,
    },
    {
      kind: 'speech',
      character: genericYoungGirl.name,
      pose: 'worried',
      text: `"Why why why... Why won't anyone help us..."`,
    },
    {
      kind: 'text',
      text: `The young girl sinks to her knees and begins crying.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Ask her what's wrong.`,
          children: [],
        },
        {
          text: `Ignore her.`,
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    { kind: 'pose', character: genericYoungGirl.name, pose: 'afraid' },
    {
      kind: 'text',
      text: `The girl jolts and barely catches falling backwards, before standing up quickly, tears still in her eyes.`,
    },
    {
      kind: 'speech',
      character: genericYoungGirl.name,
      text: `"Great {sir/ma'am}, will you help us? Please, oh please help us!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Slow down. Tell me what's wrong first."`,
          children: [
            {
              kind: 'speech',
              character: genericYoungGirl.name,
              pose: 'afraid',
              text: `"There are men and they look odd and scary. There are two of them and they entered our neighbor's courtyard and then they started screaming. My mom told me to run, so I ran to get help. Please we have to hurry!"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Hurry and lead the way!"`,
                  children: [],
                },
                {
                  text: `"Won't the city guards handle this? Why are you asking random people?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: genericYoungGirl.name,
                      pose: 'worried',
                      text: `"The guards won't help us... They hate even entering the lowest and poorest parts of the city, let alone helping residents who won't be able to give them anything."`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `"I see, then we must make haste!"`,
                          children: [],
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
          text: `"Depends on the compensation, but I'll hear you out."`,
          children: [
            {
              kind: 'speech',
              character: genericYoungGirl.name,
              pose: 'worried',
              text: `"Compensation...? W-we don't have any money, but you have to help us. There are terrible, twisted people attacking my family! Please!"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"If you can't pay me why would I help?" Turn and continue with your day.`,
                  children: [
                    {
                      kind: 'speech',
                      character: genericYoungGirl.name,
                      pose: 'afraid',
                      text: '"N-No, no way. Wait! <i>WAIT!</i>"',
                    },
                    {
                      kind: 'text',
                      text: `Stopping, you turn once more to the young girl.`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `"If there's nothing else, I'll be on my way."`,
                          children: [
                            {
                              kind: 'exit',
                            },
                          ],
                        },
                        {
                          text: `"Change your mind?"`,
                          children: [],
                        },
                      ],
                    },
                    {
                      kind: 'speech',
                      character: genericYoungGirl.name,
                      pose: 'worried',
                      text: `"Its just, can't you just take what people attacking have as payment...?"`,
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `"Fine then, lead the way."`,
                          children: [],
                        },
                        {
                          text: `"If I help, those would be mine anyway. Don't stop me again."`,
                          children: [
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
      ],
    },
    {
      kind: 'text',
      text: `Following the young girl, you make your way into the deepest parts of the slums. Close enough you can almost feel the chaotic qi of the nearby wastes.`,
    },
    {
      kind: 'speech',
      character: genericYoungGirl.name,
      pose: 'shouting',
      text: `"There! Up ahead, please save my parents!"`,
    },
    {
      kind: 'text',
      text: `You see two maddened cultivators, who have clearly been corrupted by the chaotic qi nearby. One is preparing a technique to break down the first house's door, while the other is dragging a man's corpse across the street to meet the other. You can't let these corrupted monsters continue, so you spring forward and attack.`,
    },
    {
      kind: 'combat',
      enemies: [maddenedScavengerWeapon, maddenedScavengerBlood],
      victory: [
        {
          kind: 'text',
          text: `As the two men fall to the ground, the young girl runs down the street to rush into the house. After seeing her parents safe, she rushes back to you before bowing as deep as she can.`,
        },
        {
          kind: 'speech',
          character: genericYoungGirl.name,
          pose: 'smiling',
          text: `"Thank you great {sir/ma'am}, thank you so much! You saved them, you saved them..."`,
        },
        {
          kind: 'reputation',
          name: shenHendaCityName,
          amount: '2',
        },
        {
          kind: 'text',
          text: `After making certain everyone is unharmed, you decide to leave. As you step out of their home, you can still hear the family crying with relief.`,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: `As you're battered by the crazy pair's onslaught, you fly out of the courtyard and land in the street. Taking the impact and momentum in stride, you rush away. Without looking back, you only hope the time you earned was enough for the nearby families to escape.`,
        },
      ],
    },
  ],
  rarity: 'resplendent',
  condition: 'hp > maxhp*0.5 && realm == 3',
  cooldown: { key: 'shenHendaSlumAssistanceCooldown', min: 24, max: 36 },
};
