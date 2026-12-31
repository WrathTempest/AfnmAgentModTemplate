import { GameEvent, TriggeredEvent } from '../../types/event';
import { jadeSerpentInnerDiscipleName } from '../characters/jadeSerpent/jadeSerpentInnerDisciple';
import { tanBingyuName } from '../characters/characterNames';
import { jadeSerpentSectName, yuMaiMineName } from '../locations/locationNames';
import { jadeSerpentFriendlyAccessNotified } from '../quests/questFlags';
import { flag } from '../../util/flag';

const jadeSerpentFriendlyAccess: GameEvent = {
  location: jadeSerpentSectName,
  steps: [
    {
      kind: 'text',
      text: 'An inner disciple steps into your path at the foot of the inner stair. His gaze moves once from the clan mark on your robes to your face, and he inclines his head.',
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      text: `"Cultivator. The elder council has entered your name in the rolls of the Jade Serpent. From today, you are counted among our friends, and what was closed to you is open."`,
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      pose: 'pointing',
      text: `"The Cleansing Chamber and the Jade Cutter are open to you at any hour. The descent shaft at the ${yuMaiMineName} is no longer barred to you. Walk down to it and give your name to the steward at the gate."`,
    },
    {
      kind: 'speech',
      character: jadeSerpentInnerDiscipleName,
      text: `"Mind the bloom in that mine. It runs through the deeper shafts like a second tide. Carry a Bloomward Flare, and do not stay below for more than a season at a stretch. ${tanBingyuName} would rather see you back here whole than drag your drawn residue up her stair."`,
    },
    {
      kind: 'text',
      text: 'He steps to the side and gestures with an open hand toward the inner compound. The outer disciples at the gate watch you pass.',
    },
  ],
  onCompleteFlags: [
    {
      flag: jadeSerpentFriendlyAccessNotified,
      value: 1,
    },
  ],
};

export const jadeSerpentFriendlyAccessTrigger: TriggeredEvent = {
  event: jadeSerpentFriendlyAccess,
  name: 'jadeSerpentFriendlyAccessEvent',
  trigger: `${flag(jadeSerpentSectName)} >= friendly && ${jadeSerpentFriendlyAccessNotified} == 0`,
  screens: ['location'],
  locations: [jadeSerpentSectName],
};
