import { ManualItem } from '../../../types';
import { heartbloodStrike } from '../../techniques/blood/manual/2/heartbloodStrike';
import { versatileBlood } from '../../techniques/blood/2/versatileBlood';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { profaneVitality } from '../../techniques/blood/2/profaneVitality';
import { cleanseBlood } from '../../techniques/blood/1/cleanseBlood';
import { bloodBolt } from '../../techniques/blood/1/bloodBolt';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';

export const heartbloodSpearFormsManual: ManualItem = {
  name: 'Heartblood Spear Forms',
  icon: heartbloodStrike.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: heartbloodStrike.name,
  style: {
    name: 'Heartblood Spear Forms',
    stances: [
      {
        name: 'Profane Heart',
        stance: [
          versatileBlood.name,
          clottedBarrier.name,
          profaneVitality.name,
          versatileBlood.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Crimson Circulation',
        stance: [cleanseBlood.name, bloodBolt.name, bloodBolt.name, versatileBlood.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Heartblood Assault',
        stance: [
          heartbloodStrike.name,
          heartbloodStrike.name,
          heartbloodStrike.name,
          consumeCorruption.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "A prized manual of the Jade Serpent sect, derived from a single prodigious disciple's breakthrough in combat philosophy during an event that shocked the cultivation world. Surrounded by three Qi Condensation demonic cultivators while still in Meridian Opening realm, she refused to panic and instead controlled the tempo of battle. Two attackers fell before her spear, while the third she evaded entirely, fleeing back to her sect with hard-won wisdom. Her insights were studied intensely afterwards, dissected and refined until they could be taught to others seeking that same deadly versatility.",
  stacks: 1,
  rarity: 'qitouched',
};
