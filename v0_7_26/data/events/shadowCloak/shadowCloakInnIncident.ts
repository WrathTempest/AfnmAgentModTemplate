import { GameEvent, TriggeredEvent } from '../../../types';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';

const innIncidentEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `The Jade Lotus Inn bustles with its usual evening crowd. At one table, a group of merchant cultivators argues with the innkeeper, their voices dropped low. Their cultivation auras are suppressed to almost nothing, the mark of travelling merchants who want no notice taken of them.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'angry',
      text: `"What do you mean you can't serve us? We've stayed here for years!" He keeps his voice barely above a whisper, eyes moving to the other tables.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      text: `"I'm sorry, but the new regulations require all inns to report guest cultivation realms to the houses. Without proper travel documents..." The innkeeper wrings her hands. "The fines would ruin me."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Put your name beside theirs',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'lifeFlourishing',
          },
          children: [
            {
              kind: 'text',
              text: `You draw the guest ledger across the table. The merchants give their names and cultivation realms. The innkeeper enters each one, marking the missing travel documents in red. You take the brush and sign beneath the final entry.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'examining',
              text: `The innkeeper reads your signature twice. "If the houses question these rooms, Senior {forename}, may I show them this page?"`,
            },
            {
              kind: 'text',
              text: `You leave the brush across your name. The innkeeper lays a room key beside every red mark. When the young nobles enter, one reaches for the ledger, sees your signature, and pulls his hand back. He takes his companions and their wine upstairs.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'examining',
              text: `The merchant tests the weight of his key in his palm. "Six nights under wagon cloth. My apprentices can sleep dry tonight."`,
            },
            {
              kind: 'flag',
              flag: 'jadeLotusMerchantsWitnessed',
              value: '1',
              global: true,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '2',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Listen to nearby conversations',
          children: [
            {
              kind: 'text',
              text: `You catch fragments of hushed conversation from the tables around you.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'worried',
              text: `"First they tracked pill purchases, then technique scrolls, now where we sleep? How are we supposed to trade?"`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'worried',
              text: `"Careful. They say some customers are house informants now. That's how the Wei family lost their shop..."`,
            },
          ],
        },
        {
          text: 'Observe the innkeeper',
          condition: {
            kind: 'physicalStatistic',
            stat: 'eyes',
            amount: 14,
          },
          children: [
            {
              kind: 'text',
              text: `You notice her subtly tapping a pattern on the counter - and one of the servants responding with a similar gesture. Soon after, the merchants are hurried away, only to be guided to a room across the street. Secret lodging, perhaps?`,
            },
          ],
        },
        {
          text: "Check the inn's documentation",
          condition: {
            kind: 'socialStatistic',
            stat: 'craftskill',
            amount: 175,
          },
          children: [
            {
              kind: 'text',
              text: `Examining the guest registry, you notice clever use of cultivation recording techniques - ways to obscure guest qi levels from house inspections.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Suggest improvements to their method',
                  condition: {
                    kind: 'socialStatistic',
                    stat: 'craftskill',
                    amount: 300,
                  },
                  children: [
                    {
                      kind: 'text',
                      text: `The innkeeper accepts your advice, pressing a small pouch of spirit stones into your hands.`,
                    },
                    {
                      kind: 'money',
                      amount: '20000',
                    },
                  ],
                },
                {
                  text: 'Keep the observation to yourself',
                  children: [
                    {
                      kind: 'text',
                      text: `The technique is subtle but effective. This won't be the only inn adapting to the regulations this way.`,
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
      kind: 'flag',
      flag: 'jadeLotusMerchantsWitnessed',
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: `A new group enters, young nobles already drunk and shedding qi with no care for who notices. Conversations at nearby tables die down, and you take the opportunity to slip away.`,
    },
  ],
};

export const shadowCloakInnIncidentEncounterTrigger: TriggeredEvent = {
  event: innIncidentEncounter,
  name: 'shadowCloakInnIncidentEncounterTrigger',
  trigger: `1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
