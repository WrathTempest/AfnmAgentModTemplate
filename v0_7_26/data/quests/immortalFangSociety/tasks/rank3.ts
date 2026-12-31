import { createRealmbreakerQuest } from '../../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import {
  bonePileName,
  immortalFangSocietyName,
  jingdiRoostName,
  sinnersPitName,
  valleyOfHungrySoulsName,
} from '../../../locations/locationNames';
import { enhancedLinghunTorchbearer } from '../../../monsters/qiCondensation/linghunTorchbearer';
import { enhancedSoulHoarder } from '../../../monsters/qiCondensation/soulHoarder';
import { enhancedYingshenWindcaller } from '../../../monsters/qiCondensation/yingshenWindcaller';
import { enhancedEmpoweredGuimancer } from '../../../monsters/qiCondensation/empoweredGuimancer';
import { withFangToken } from './withFangToken';

const linghunTorchbearerRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    enhancedLinghunTorchbearer,
    sinnersPitName,
    'Black flames dance where orange once flickered. The air screams as void-fire eats through reality itself, leaving jagged tears that hurt to look at. The torchbearer stands wreathed in hungry darkness, its form shifting between states of existence. Each breath you take tastes of ash and emptiness. This thing burns cold, and it wants to share that chill with you.',
    getNumericReward(8000, 'pillarCreation', 'Late'),
    1,
    immortalFangSocietyName, 3
  ),
  5,
);

const soulHoarderRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    enhancedSoulHoarder,
    valleyOfHungrySoulsName,
    'Your reflection wavers in surfaces that should be solid. Space itself bends around the hoarder, reality folding like crumpled paper. It reaches toward you with claws that exist in multiple dimensions simultaneously, each motion leaving trailing echoes of itself. The ground beneath your feet feels uncertain, as if it might stop existing at any moment.',
    getNumericReward(8000, 'pillarCreation', 'Late'),
    1,
    immortalFangSocietyName, 3
  ),
  5,
);

const yingshenWindcallerRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    enhancedYingshenWindcaller,
    jingdiRoostName,
    'The air splits open with wet, tearing sounds. Wind howls through gaps that lead nowhere, bringing scents of places that should not exist. The windcaller perches on currents of shattered space, its wings beating storms that cut through dimensions. Each cry it makes opens fresh wounds in the world, and something hungry stirs on the other side.',
    getNumericReward(8000, 'pillarCreation', 'Late'),
    1,
    immortalFangSocietyName, 3
  ),
  5,
);

const empoweredGuimancerRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    enhancedEmpoweredGuimancer,
    bonePileName,
    'Souls scream as they are ripped apart, their essence twisted into writhing masses that orbit the creature like grotesque satellites. The guimancer floats amid broken crypts, reality bending around its form as spectral energies leak through cracks in existence. Where once it simply commanded souls, now it devours them, each consumed spirit adding to the void-touched maelstrom that surrounds its transformed being.',
    getNumericReward(8000, 'pillarCreation', 'Late'),
    1,
    immortalFangSocietyName, 3
  ),
  5,
);

export const rank3 = [
  linghunTorchbearerRealmbreakerHunt,
  soulHoarderRealmbreakerHunt,
  yingshenWindcallerRealmbreakerHunt,
  empoweredGuimancerRealmbreakerHunt,
];
