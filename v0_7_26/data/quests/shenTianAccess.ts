import { Quest } from '../../types';
import { shenHendaCityName, shenTianCourtName } from '../locations/locationNames';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { shenTianCourtAccessMonth, shenTianCourtUnlocked } from './questFlags';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { getNumericReward } from '../../util/getNumericReward';
import { genericOldMan5 } from '../characters/genericOldMan5';
import { shenTianAccessToken } from '../items/tokens/shenTianAccessToken';
import { flag } from '../../util/flag';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { courtOfficial } from '../characters/courtOfficial';
import { getPartyUpFlag } from '../../util/getPartyUpFlag';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import { jiaohuaLinName } from '../characters/jiaohuaLin/jiaohuaLinFlags';
import { formatNumber } from '../../util/formatNumber';
import { tr } from '../../util/translation';

const tokenCost = getNumericReward(30000, 'pillarCreation', 'Late');

export const shenTianAccess: Quest = {
  name: 'The Heavenly Court',
  description:
    'Access to the Shen Tian Court is strictly controlled. You must prove yourself worthy to the noble houses or pay a hefty fee to gain entry.',
  category: 'main',
  steps: [
    // step 1
    {
      kind: 'event',
      hint: 'Acquire an access token in Shen Henda City, either through purchase or by presenting someone to vouch for you.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'text',
            text: "Following the old man's advice, you make your way to the eastern quarter of Shen Henda City. There, amid towering pagodas and bustling markets, you spot a structure unlike the others, a solitary jade platform ringed with formation arrays, extending impossibly high into the sky until it disappears into the clouds above.",
          },
          {
            kind: 'text',
            text: 'As you approach, you notice a gathering of cultivators standing before a checkpoint. Two stern-faced guards in gleaming armour stand at attention, their weapons radiating spiritual energy so potent that it creates a slight distortion in the air around them.',
          },
          {
            kind: 'speech',
            character: shenHendaGuard.name,
            pose: 'shouting',
            text: `"Halt! The Shen Tian Court is not a destination for common cultivators. Only those with an official noble house invitation or a Access Token may proceed further."`,
          },
          {
            kind: 'text',
            text: 'Behind the guards, you see a well-dressed merchant sitting at an ornate desk. Several cultivators approach him, exchanging heavy pouches of spirit stones for small jade tokens that shimmer with ethereal light.',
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
                    text: 'The merchant behind the counter looks up as you approach, frowning against the sun. Then his eyes go wide as they land on the figure by your side, and he scrambles up before dropping into a deep bow.',
                  },
                  {
                    kind: 'speech',
                    character: genericOldMan5.name,
                    pose: 'worried',
                    text: `"My lady Gian! I-I did not expect to see you here! How may I serve you?"`,
                  },
                  {
                    kind: 'speech',
                    character: lingxiGianName,
                    pose: 'stern',
                    text: `"My friend here is a guest of House Gian. Provide them a token and allow them to pass."`,
                  },
                  {
                    kind: 'text',
                    text: 'The merchant nods vigorously, his face pale.',
                  },
                  {
                    kind: 'speech',
                    character: genericOldMan5.name,
                    pose: 'smiling',
                    text: `"Of course, my lady! I will ensure they are treated with the utmost respect."`,
                  },
                  {
                    kind: 'text',
                    text: 'He quickly retrieves a token and hands it to you with a deep bow.',
                  },
                  {
                    kind: 'addItem',
                    item: {
                      name: shenTianAccessToken.name,
                    },
                    amount: '1',
                  },
                  {
                    kind: 'speech',
                    character: genericOldMan5.name,
                    pose: 'smiling',
                    text: `"Have a safe journey, and may your ascent be swift."`,
                  },
                ],
              },
              {
                text: `Ask ${jiaohuaLinName} to vouch for you.`,
                showCondition: `${getPartyUpFlag(jiaohuaLinName)}`,
                children: [
                  {
                    kind: 'text',
                    text: 'The merchant behind the counter looks up as you approach, frowning against the sun. Then his eyes go wide as they land on the figure by your side, and he scrambles up before dropping into a deep bow.',
                  },
                  {
                    kind: 'speech',
                    character: genericOldMan5.name,
                    pose: 'worried',
                    text: `"Princess Lin! I-I did not expect to see you here! How may I serve you?"`,
                  },
                  {
                    kind: 'speech',
                    character: jiaohuaLinName,
                    pose: 'stern',
                    text: `"My friend here is a guest of House Lin. Provide them a token and allow them to pass."`,
                  },
                  {
                    kind: 'text',
                    text: 'The merchant nods vigorously, his face pale.',
                  },
                  {
                    kind: 'speech',
                    character: genericOldMan5.name,
                    pose: 'smiling',
                    text: `"Of course, my lady! I will ensure they are treated with the utmost respect."`,
                  },
                  {
                    kind: 'text',
                    text: 'He quickly retrieves a token and hands it to you with a deep bow.',
                  },
                  {
                    kind: 'addItem',
                    item: {
                      name: shenTianAccessToken.name,
                    },
                    amount: '1',
                  },
                  {
                    kind: 'speech',
                    character: genericOldMan5.name,
                    pose: 'smiling',
                    text: `"Have a safe journey, and may your ascent be swift."`,
                  },
                ],
              },
              {
                text: 'Ask about purchasing a token',
                children: [
                  {
                    kind: 'speech',
                    character: genericOldMan5.name,
                    pose: 'smiling',
                    text: tr(
                      'Interested in ascending to paradise, are you? An Access Token grants passage to the Shen Tian Court above. The current price is {tokenCost} spirit stones. Steep, yes, but a trivial sum compared to the wonders that await you above.',
                      { tokenCost: tokenCost },
                    ),
                  },
                  {
                    kind: 'choice',
                    choices: [
                      {
                        text: tr('Purchase a token ({tokenCost} spirit stones)', {
                          tokenCost: formatNumber(tokenCost),
                        }),
                        condition: {
                          kind: 'money',
                          amount: tokenCost,
                        },
                        children: [
                          {
                            kind: 'money',
                            amount: '-' + tokenCost,
                          },
                          {
                            kind: 'text',
                            text: "You hand over the hefty sum of spirit stones. The merchant examines them carefully before placing a gleaming jade token in your palm. It's warm to the touch and pulses with energy that resonates with your own qi.",
                          },
                          {
                            kind: 'speech',
                            character: genericOldMan5.name,
                            pose: 'offering',
                            text: `"This token will activate the ascension platform. Present it to the guards when you are ready to ascend. And a word of advice, the noble houses prefer visitors who understand the value of discretion and deference."`,
                          },
                          {
                            kind: 'addItem',
                            item: {
                              name: shenTianAccessToken.name,
                            },
                            amount: '1',
                          },
                          {
                            kind: 'speech',
                            character: genericOldMan5.name,
                            pose: 'smiling',
                            text: `"Have a safe journey, and may your ascent be swift."`,
                          },
                        ],
                      },
                      {
                        text: 'Inquire if there are other ways to gain access',
                        children: [
                          {
                            kind: 'speech',
                            character: genericOldMan5.name,
                            text: `"The only alternatives would be to earn the favor of one of the three noble houses, Gian, Jinshu, or Lin. They occasionally extend invitations to particularly promising cultivators. But that path often takes years of building relationships and providing... valuable services."`,
                          },
                          {
                            kind: 'exit',
                          },
                        ],
                      },
                      {
                        text: 'Leave for now',
                        children: [
                          {
                            kind: 'text',
                            text: 'You decide to postpone this decision. The Celestial Ascension Platform will still be here when you return.',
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
                text: 'Observe other cultivators',
                children: [
                  {
                    kind: 'text',
                    text: 'You stand aside and watch as cultivators from various backgrounds approach the platform. Most are turned away by the guards, unable to meet the steep requirements for ascension.',
                  },
                  {
                    kind: 'text',
                    text: 'A cultivator in rich silk robes approaches, showing a jade medallion bearing the insignia of House Lin. The guards bow deeply and immediately clear a path.',
                  },
                  {
                    kind: 'setMultiCharacter',
                    left: [genericFemaleCultivator.name],
                    right: [genericMaleCultivator.name],
                  },
                  {
                    kind: 'speech',
                    character: genericFemaleCultivator.name,
                    text: `"Did you see that? House Lin sponsorship. No wonder the guards practically fell over themselves."`,
                  },
                  {
                    kind: 'speech',
                    character: genericMaleCultivator.name,
                    text: `"I've been saving for three years to afford a token. Just two thousand more spirit stones to go."`,
                  },
                  {
                    kind: 'speech',
                    character: genericFemaleCultivator.name,
                    pose: 'smug',
                    text: `"Good luck. Without a powerful backer, the only way up is wealth. The noble houses prefer to keep the rabble out."`,
                  },
                ],
              },
              {
                text: 'Leave',
                children: [
                  {
                    kind: 'text',
                    text: 'You decide this is not the right time to pursue access to the Shen Tian Court and turn away from the platform.',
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
      completionCondition: flag(shenTianAccessToken.name),
    },
    {
      kind: 'event',
      hint: 'Use your access token to ascend to Shen Tian Court.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'text',
            text: 'You return to the Celestial Ascension Platform, token in hand. The same stern guards stand at attention, eyeing visitors with practised scrutiny.',
          },
          {
            kind: 'speech',
            character: shenHendaGuard.name,
            pose: 'examining',
            text: `"Present your credentials for ascension."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Show your Access Token',
                children: [
                  {
                    kind: 'text',
                    text: 'The guard takes your token, examining it carefully before nodding with approval. He steps aside and gestures toward the jade platform.',
                  },
                  {
                    kind: 'speech',
                    character: shenHendaGuard.name,
                    text: `"You may proceed. Stand in the center of the formation and remain still. The ascension process can be... unsettling for first-time visitors."`,
                  },
                  {
                    kind: 'clearCharacter',
                  },
                  {
                    kind: 'text',
                    text: 'You step onto the platform as instructed. Immediately, the jade beneath your feet begins to glow with an inner light. Formation symbols etched into its surface illuminate one by one in a complex pattern that spirals outward from where you stand.',
                  },
                  {
                    kind: 'text',
                    text: 'A low hum fills the air as the qi around you begins to vibrate. The sensation builds until your entire body tingles with energy. Then, without warning, you feel yourself becoming lighter, as if your very essence is being drawn upward.',
                  },
                  {
                    kind: 'text',
                    text: 'The world around you blurs. Shen Henda City shrinks beneath your feet as you ascend at breathtaking speed, enveloped in a column of shimmering light. Wind rushes past your ears, carrying distant sounds of the city below that gradually fade into silence.',
                  },
                  {
                    kind: 'text',
                    text: 'You pass through layers of cloud, each denser and more suffused with qi than the last. The air grows noticeably richer, each breath filling your lungs with energy that makes your meridians hum with pleasure.',
                  },
                  {
                    kind: 'text',
                    text: 'Then, suddenly, you break through the final layer of mist and gasp at the vision before you.',
                  },
                  {
                    kind: 'flag',
                    flag: shenTianCourtUnlocked,
                    value: '1',
                    global: true,
                  },
                  {
                    kind: 'flag',
                    flag: shenTianCourtAccessMonth,
                    value: 'month',
                    global: true,
                  },
                  {
                    kind: 'location',
                    location: shenTianCourtName,
                    updatePlayerLocation: true,
                  },
                  {
                    kind: 'unlockLocation',
                    location: shenTianCourtName,
                  },
                  {
                    kind: 'text',
                    text: 'Shen Tian Court stretches out in all its glory, a breathtaking collection of floating islands connected by rainbow bridges that shimmer with protective formations. Massive jade pavilions and crystalline towers rise majestically from the islands, their architecture defying mortal limitations with impossible curves and hovering elements.',
                  },
                  {
                    kind: 'text',
                    text: 'The qi here is so dense it manifests as a luminous mist that swirls around your feet, each breath filling you with vitality. Cultivators in opulent robes move with unhurried grace between buildings that would be considered treasures anywhere else in the realm.',
                  },
                  {
                    kind: 'text',
                    text: 'As your ascension platform gently docks at a receiving area, you notice that even the "lowliest" servants here move with the dignified bearing of core formation cultivators.',
                  },
                  {
                    kind: 'speech',
                    character: courtOfficial.name,
                    pose: 'bowing',
                    text: `"Welcome to Shen Tian Court, honoured guest. Your token grants you access to the public areas of the court for the duration of your stay. Private residences, sect compounds, and noble house estates remain restricted unless you receive specific invitations."`,
                  },
                  {
                    kind: 'text',
                    text: 'The official hands you a small jade slip containing a basic map of the accessible areas.',
                  },
                  {
                    kind: 'speech',
                    character: courtOfficial.name,
                    text: `"The Upper City Archives are open to visitors of sufficient cultivation, though you will not have access to the restricted texts. The Jade Market offers goods rarely seen below, though intuition is required to select the stones of value. And should you wish to honour the progenitors, you can find the Grand Temple to the north. Please, enjoy your stay."`,
                  },
                ],
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};
