import { ManualItem } from '../../../types';
import { sanguineAmplification } from '../../techniques/blood/manual/6/sanguineAmplification';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { congeal } from '../../techniques/blood/1/congeal';
import { crimsonAmplification } from '../../techniques/blood/6/crimsonAmplification';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { corruptedRepulsion } from '../../techniques/blood/4/corruptedRepulsion';
import { bloodFont } from '../../techniques/blood/4/bloodFont';
import { profaneBarrage } from '../../techniques/blood/1/profaneBarrage';
import { profaneVitality } from '../../techniques/blood/2/profaneVitality';
import { profaneResonance } from '../../techniques/blood/3/profaneResonance';
import { visceralFury } from '../../techniques/blood/6/visceralFury';
import { bleedingMark } from '../../techniques/blood/2/bleedingMark';
import { profaneEnhancement } from '../../techniques/blood/6/profaneEnhancement';
import { profaneExchange } from '../../techniques/blood/3/profaneExchange';
import { profaneStability } from '../../techniques/blood/5/profaneStability';
import { lifebloodNova } from '../../techniques/blood/6/lifebloodNova';
import { echoingTorrent } from '../../techniques/blood/5/echoingTorrent';
import { bloodyWave } from '../../techniques/blood/5/bloodyWave';

export const floodPulseCirculationManual: ManualItem = {
  name: 'Flood Pulse Circulation',
  icon: sanguineAmplification.icon,
  realm: 'lifeFlourishing',
  kind: 'manual',
  highlightTechnique: sanguineAmplification.name,
  style: {
    name: 'Flood Pulse Circulation',
    stances: [
      {
        name: 'Prime the Channel',
        stance: [
          clottedBarrier.name,
          congeal.name,
          clottedBarrier.name,
          congeal.name,
          sanguineAmplification.name,
          congeal.name,
          crimsonAmplification.name,
          consumeCorruption.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Fill the Reservoir',
        stance: [
          corruptedRepulsion.name,
          bloodFont.name,
          congeal.name,
          profaneBarrage.name,
          profaneVitality.name,
          congeal.name,
          profaneResonance.name,
          congeal.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Steady the Bank',
        stance: [
          corruptedRepulsion.name,
          congeal.name,
          visceralFury.name,
          bleedingMark.name,
          congeal.name,
          profaneEnhancement.name,
          profaneExchange.name,
          profaneStability.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Open the Sluice',
        stance: [
          corruptedRepulsion.name,
          congeal.name,
          bloodFont.name,
          lifebloodNova.name,
          congeal.name,
          lifebloodNova.name,
          lifebloodNova.name,
          echoingTorrent.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Drive the Current',
        stance: [
          corruptedRepulsion.name,
          congeal.name,
          visceralFury.name,
          lifebloodNova.name,
          congeal.name,
          lifebloodNova.name,
          lifebloodNova.name,
          echoingTorrent.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Release the Flood',
        stance: [
          corruptedRepulsion.name,
          congeal.name,
          lifebloodNova.name,
          congeal.name,
          lifebloodNova.name,
          lifebloodNova.name,
          echoingTorrent.name,
          bloodyWave.name,
        ],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "Even among the followers of Ru Gong there are few who have ever seen this style performed twice. Its opening form draws so heavily upon the cultivator's own blood that an opponent might reasonably believe the fight already won. Indeed, many have died attempting precisely this much of the art. A master comes prepared for that instant of weakness. By the time his enemy has crossed the distance, the first wave of blood qi is upon him, with the whole force of the remaining forms still to come.",
  stacks: 1,
  rarity: 'qitouched',
};
