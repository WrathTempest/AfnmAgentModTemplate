import { EventStep } from '../../../types';

export const altarDiscoveryLine: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: 'realm == coreFormation',
        children: [
          {
            kind: 'text',
            text: 'As you sit upon the altar, you sense your mind falling inward, focusing on the core forming within you. At any point, you can use its energy to challenge your inner self, and compress your core even further.',
          },
        ],
      },
      {
        condition: 'realm < coreFormation',
        children: [
          {
            kind: 'text',
            text: 'As you sit upon the altar, you sense your mind falling inward, focusing on the qi within you. However you feel incomplete, and moments later your focus breaks and you open your eyes. It seems you will need to progress your cultivation to make use of this formation.',
          },
        ],
      },
      {
        condition: 'realm > coreFormation',
        children: [
          {
            kind: 'text',
            text: 'As you sit upon the altar, you sense your mind falling inward, focusing on the qi within you. Your core stirs in response, powerful and complete. But the formation on the altar is worthless to someone of your power, so you open your eyes and stand.',
          },
        ],
      },
    ],
  },
];
