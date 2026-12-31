import { LocationEvent } from '../../types/location';
import { shenHendaGuard } from '../characters/shenHendaGuard';
import { shenHendaCityName } from '../locations/locationNames';

//corrupt guard forces you to pay a toll
export const mausoleumCorruptGuard: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Entering the gates of the city you're stopped by a guard.`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'shouting',
      text: `Hold it right there! Entering the city has a toll currently, so make your offering to the city and you can enter."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"A toll? Since when?"`,
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'stern',
              text: `"Since I said so, you question the order I uphold here? Pay up, or you can scram!"`,
            },
          ],
        },
        {
          text: `"I didn't realize, here it is."`,
          condition: {
            kind: 'money',
            amount: 25000,
          },
          children: [
            {
              kind: 'money',
              amount: `-25000,`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'shrugging',
              text: `"Very well, move on."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Pay the toll.`,
          condition: {
            kind: 'money',
            amount: 25000,
          },
          children: [
            {
              kind: 'money',
              amount: `-25000`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'angry',
              text: `"If you were going to pay, why waste my time. Move on."`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: `-1`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"I'm not paying, this is obviously a greedy scam!"`,
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'pointing',
              text: `"If you're not going to pay, then scram! Otherwise, I'll call the other guards to force you out!"`,
            },
            {
              kind: 'text',
              text: `You notice nearby watchmen glance over with a menacing glare.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'stern',
              text: `You catch the guard muttering under his breath as you walk away. "Cheap fool, can't even afford this little amount..."`,
            },
            {
              kind: 'text',
              text: `Rebuffed by the guard, you pass some time some distance away, waiting for the guards to rotate their shifts and allow you another chance for entry.`,
            },
            {
              kind: 'passTime',
              days: `2`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
  rarity: 'incandescent',
  condition: '0',
};
