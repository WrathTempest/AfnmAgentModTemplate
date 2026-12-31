import { createRealmbreakerQuest } from '../../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import { altarRuin3 } from '../../../locations/coreFormation/altarRuin3';
import {
  immortalFangSocietyName,
  northernWastesName,
  researchCampName,
  southernWasteEntranceName,
} from '../../../locations/locationNames';
import { dunlongRealmbreaker } from '../../../monsters/coreFormation/dunLong';
import { shasheRealmbreaker } from '../../../monsters/coreFormation/shashe';
import { xieziRealmbreaker } from '../../../monsters/coreFormation/xiezi';
import { zhiyanRealmbreaker } from '../../../monsters/coreFormation/zhiyan';
import { withFangToken } from './withFangToken';

const xieziRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    xieziRealmbreaker,
    { name: southernWasteEntranceName, displayName: northernWastesName },
    'Broken lengths of a caravan axle lie scattered across the southern entrance to the wastes. Beyond them, a Xiezi crouches in a hollow scraped from the hard earth, its shell broad enough to block the road. One claw closes around the remaining wheel and crushes the rim into splinters. Its tail arches over its back as you approach, and a drop of venom strikes the ground between your feet.',
    getNumericReward(12000, 'lifeFlourishing', 'Late'),
    1,
    immortalFangSocietyName,
    4,
  ),
  8,
);

const shasheRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    shasheRealmbreaker,
    altarRuin3.name,
    'The outer court of the Beast-Filled Ruin is scored with fresh tracks, each broad enough to take your boot without touching either edge. A Shashe lies coiled across the entrance, its scaled body covering the broken steps from wall to wall. The Realmbreaker raises its head when your shadow crosses the court. Its jaws open above you, and venom runs from both fangs onto the stone.',
    getNumericReward(12000, 'lifeFlourishing', 'Late'),
    1,
    immortalFangSocietyName,
    4,
  ),
  8,
);

const zhiyanRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    zhiyanRealmbreaker,
    altarRuin3.name,
    'Sunlight bends across the entrance to the Beast-Filled Ruin, repeating the broken arch until six identical passages stand before you. A low growl sounds from each one. The mirages collapse when the Zhiyan steps through the central arch, but its outline continues to waver against the stone. It lowers its head, and another pulse from its core makes the ruin double around you.',
    getNumericReward(12000, 'lifeFlourishing', 'Late'),
    1,
    immortalFangSocietyName,
    4,
  ),
  8,
);

const dunLongRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    dunlongRealmbreaker,
    researchCampName,
    'A furrow circles the Research Camp beyond the last row of tents, deep enough that only the tips of the outer stakes remain visible. The ground heaves beneath you as the Dun Long completes another circuit. Its head bursts through the packed sand beside the camp path, followed by a scaled body thick enough to fill the trench. The realmbreaker opens its jaws and drives towards you through a storm of grit.',
    getNumericReward(12000, 'lifeFlourishing', 'Late'),
    1,
    immortalFangSocietyName,
    4,
  ),
  8,
);

export const rank4 = [
  xieziRealmbreakerHunt,
  shasheRealmbreakerHunt,
  zhiyanRealmbreakerHunt,
  dunLongRealmbreakerHunt,
];
