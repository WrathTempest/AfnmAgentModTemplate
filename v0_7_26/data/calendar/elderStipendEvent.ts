import { CalendarEvent } from '../../types/calendar';
import { EventStep } from '../../types/event';
import { Realm } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { sixthElderName } from '../characters/characterNames';
import { sixthElderUnlocked } from '../characters/sixthElder';
import { sixthMountainName } from '../locations/locationNames';

const elderStipend = (realm: Realm): string => `${getNumericReward(5000, realm, 'Late')}`;

const steps: EventStep[] = [
  {
    kind: 'speech',
    character: sixthElderName,
    pose: 'offering',
    text: `Gu Wanshu marks a slip and slides it across the desk to you. "Your year's favour."`,
  },
  {
    kind: 'flag',
    flag: sixthElderUnlocked,
    value: '1',
    global: true,
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: 'realm > 6',
        children: [{ kind: 'favour', amount: elderStipend('worldShaping') }],
      },
      {
        condition: 'realm > 5',
        children: [{ kind: 'favour', amount: elderStipend('lifeFlourishing') }],
      },
      {
        condition: '1',
        children: [{ kind: 'favour', amount: elderStipend('pillarCreation') }],
      },
    ],
  },
  {
    kind: 'speech',
    character: sixthElderName,
    text: `"Spend it as your seat needs. Come back at next year's distribution for more."`,
  },
];

export const elderStipendEvent: CalendarEvent = {
  name: 'Elder Favour Stipend',
  condition: 'realm >= lifeFlourishing',
  year: 1066,
  month: 6,
  event: {
    location: sixthMountainName,
    steps,
  },
  recurrenceYears: 1,
};
