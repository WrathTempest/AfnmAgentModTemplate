import { GameEvent, TriggeredEvent } from '../../../types';
import { jiaohuaLinUnlocked } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { shenHendaGuard } from '../../characters/shenHendaGuard';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { ancientFlaringPillMap } from '../../items/pills/combatPills/flaringPill';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';

const raidIntervention = 'raidIntervention';

const nobleRaidWitnessEvent: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `The sharp crack of splintering wood echoes through the street. Ahead, you see several noble house guards kicking down the door of a small alchemy shop. Inside, a middle-aged cultivator is frantically trying to hide scrolls and pills beneath the floorboards.`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'shouting',
      text: `"By order of House Lin, this establishment is to be searched for illegal cultivation materials! Stand aside!"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinUnlocked} == 1`,
          children: [
            {
              kind: 'text',
              text: `The gold crest on the guards' sashes carries the same emblem Jiaohua Lin wore at the Tomb of Lu Bu Lin, though hers was worked in bright sun-yellow thread on silk. Here it is flat-stamped into coarse cloth.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      text: `The shop owner's voice trembles. "Please, these are legitimate goods - I have all the proper licenses from last season-"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Show the street what House Lin came to seize',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'lifeFlourishing',
          },
          children: [
            {
              kind: 'text',
              text: `You take the search order from the captain and unfold it toward the street. House Lin's seal catches the light above a list of manuals marked for seizure. The captain reaches for the paper. Your eyes meet, and his hand returns to his side.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"The order is genuine, Senior." The captain draws his men out of the shop. "So is the seal."`,
            },
            {
              kind: 'text',
              text: `The shop owner lifts the hidden cases through the floorboards and carries them into the street beneath the displayed order. Customers recognize titles on the seizure list and begin passing copies from hand to hand. On the roof, the two cloaked figures put away their smoke pellets. The patrol reaches the corner carrying only its empty cart. Behind it, the last manual leaves the last case.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'examining',
              text: `The shop owner holds one manual beside its name on the order. "They brought a full patrol to bury this title." She passes it into the crowd. "Now the street knows which one they fear."`,
            },
            {
              kind: 'flag',
              flag: raidIntervention,
              value: `${raidIntervention} + 1`,
              global: true,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '3',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Watch from the shadows',
          children: [
            {
              kind: 'text',
              text: `From your hidden vantage point, you notice two cloaked figures on the rooftop above the shop, preparing some kind of intervention.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Signal the cloaked figures',
                  children: [
                    {
                      kind: 'text',
                      text: `You make a subtle gesture. The figures acknowledge you and adjust their position - their rescue will be more effective with your warning about the guard positions.`,
                    },
                    {
                      kind: 'text',
                      text: `Moments later, something falls from the rooftop and a burst of thick smoke fills the street.`,
                    },
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'shouting',
                      text: `"Argh! They're getting away! After them!" Comes a shout from within the smoke.`,
                    },
                    {
                      kind: 'text',
                      text: `A sudden gust of wind clears the obscuring vapour, but it seems the shopkeeper, and the majority of his goods, have faded with it.`,
                    },
                    {
                      kind: 'flag',
                      flag: raidIntervention,
                      value: `${raidIntervention} + 1`,
                      global: true,
                    },
                  ],
                },
                {
                  text: 'Alert the guards',
                  children: [
                    {
                      kind: 'text',
                      text: `You point out the figures to the guards.`,
                    },
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= pillarCreation',
                          children: [
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'shouting',
                              text: `"Behind! Shadow Cloak!" The closest of the guards shouts. The figures on the rooftop vanish between one breath and the next. When the guard turns and registers who he is looking at, the aggression drains from his posture. He straightens and lowers his voice. "Senior, your warning came at the right moment. Shadow Cloak rarely steps this far into the open."`,
                            },
                          ],
                        },
                        {
                          condition: 'realm >= qiCondensation',
                          children: [
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'shouting',
                              text: `"Behind! Shadow Cloak!" The closest of the guards shouts. Immediately, the figures on the rooftop vanish, leaving no trace of their presence behind. The guard turns to you with a nod. "Senior cultivator, good eyes. Shadow Cloak agents know how to disappear. We're grateful for the warning."`,
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: shenHendaGuard.name,
                              pose: 'shouting',
                              text: `"Behind! Shadow Cloak!" The closest of the guards shouts. Immediately, the figures on the rooftop vanish, leaving no trace of their presence behind. Turning to you, the guard growls, "You're lucky they didn't decide to silence you too. Thanks for the warning."`,
                            },
                          ],
                        },
                      ],
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '2',
                    },
                  ],
                },
                {
                  text: 'Continue observing',
                  children: [
                    {
                      kind: 'text',
                      text: `You stand back, waiting to see what the figure will do.`,
                    },
                    {
                      kind: 'text',
                      text: `Moments later, something falls from the rooftop and a burst of thick smoke fills the street.`,
                    },
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'shouting',
                      text: `"Argh! They're getting away! After them!" Comes a shout from within the smoke.`,
                    },
                    {
                      kind: 'text',
                      text: `A sudden gust of wind clears the obscuring vapour, but it seems the shopkeeper, and the majority of his goods, have faded with it.`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'Create a distraction',
          children: [
            {
              kind: 'text',
              text: `You channel qi into a nearby barrel of water, causing it to explode spectacularly. The guards whirl towards the sound.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              text: `"What was that? You two, investigate!"`,
            },
            {
              kind: 'text',
              text: `That moment is all the man needs, in a flash, a black-cloaked figure appears with in the room, snatching the pills from the shopkeepers hands and vanishing into the darkness once more. When the guards return, there is nothing left for them to find. A few minutes later, they leave, faces dark with frustration.`,
            },
            {
              kind: 'text',
              text: `You go to leave yourself, only to find a small pouch beside your foot. Opening it up, you find some cultivation resources within, along with a note: 'For your assistance.'`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: ancientFlaringPillMap.qiCondensation,
                  amount: '2',
                },
                {
                  item: condensedQiElixirMap.qiCondensation,
                  amount: '2',
                },
              ],
            },
            {
              kind: 'flag',
              flag: raidIntervention,
              value: `${raidIntervention} + 1`,
              global: true,
            },
          ],
        },
        {
          text: 'Offer to mediate',
          condition: {
            kind: 'reputation',
            name: shenHendaCityName,
            tier: 'honoured',
          },
          children: [
            {
              kind: 'text',
              text: `You step forward, projecting an air of authority.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `"A sect disciple? Perhaps you can help us maintain order here."`,
            },
            {
              kind: 'text',
              text: `Through careful negotiation, you manage to convince the guards to accept a fine instead of a full raid. Both sides seem relieved to avoid violence.`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '1',
            },
          ],
        },
        {
          text: 'Leave immediately',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${raidIntervention} >= 3`,
          children: [
            {
              kind: 'text',
              text: `As things quiet down, you notice a message scratched hastily into a nearby wall: 'The shadows grow deeper - the chains weaker. Your aid is noticed, friend.'`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${raidIntervention} >= 5`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'worried',
              text: `A passing woman whispers as she walks by: "The Shadow Cloak protects its own. You have proven yourself a true ally of the people."`,
            },
            {
              kind: 'addItem',
              item: condensedQiElixirMap.coreFormation,
              amount: '1',
            },
          ],
        },
      ],
    },
  ],
};

export const shadowCloakNobleRaidWitnessEventTrigger: TriggeredEvent = {
  event: nobleRaidWitnessEvent,
  name: 'shadowCloakNobleRaidWitnessEventTrigger',
  trigger: `1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
