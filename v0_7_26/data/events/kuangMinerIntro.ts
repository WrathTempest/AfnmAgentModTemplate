import { GameEvent, TriggeredEvent } from '../../types/event';
import { getMineDepth } from '../../util/getMineDepth';
import { kuangMinerName } from '../characters/characterNames';
import { kuangMinerMet } from '../characters/kuangMiner';
import { spiritOreMineName } from '../locations/locationNames';

const kuangMinerIntro: GameEvent = {
  location: spiritOreMineName,
  steps: [
    {
      kind: 'text',
      text: 'As you emerge from the mine entrance, someone leans off a nearby rock pile.',
    },
    {
      kind: 'flag',
      flag: kuangMinerMet,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: kuangMinerName,
      pose: 'smiling',
      text: `"Fresh from the depths, are you?" The miner grins, leaning against a pile of equipment that looks far too expensive for someone at their cultivation level. "Let me guess. Found plenty of treasure, just not what you actually need."`,
    },
    {
      kind: 'speech',
      character: kuangMinerName,
      pose: 'shrugging',
      text: `"Mother taught me everything about delving. Hazards, veins, shadow signs. All of it." He shrugs. "Turned out I'm better at trading than digging. Less screaming involved."`,
    },
    {
      kind: 'speech',
      character: kuangMinerName,
      text: `"Two shards you don't want for one you do. Simple. Beats spending another month dodging yinying shadows for the right drop."`,
    },
    {
      kind: 'updateCharacterDefinition',
      character: kuangMinerName,
    },
  ],
};

export const kuangMinerIntroTrigger: TriggeredEvent = {
  event: kuangMinerIntro,
  name: 'kuangMinerIntroTrigger',
  trigger: `mineDepth >= ${getMineDepth('meridianOpening', 'Late')}`,
  screens: ['location'],
  locations: [spiritOreMineName],
};
