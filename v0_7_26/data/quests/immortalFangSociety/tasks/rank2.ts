import { createRealmbreakerQuest } from '../../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import { altarRuin4 } from '../../../locations/coreFormation/altarRuin4';
import { shugouChasm } from '../../../locations/coreFormation/shugouChasm';
import {
  gaoyuPlateauName,
  immortalFangSocietyName,
  starDrapedPeakName,
} from '../../../locations/locationNames';
import { feathzuiRealmBreaker } from '../../../monsters/meridianOpening/feathzui';
import { fuyunRealmbreaker } from '../../../monsters/meridianOpening/fuyun';
import { houluRealmBreaker } from '../../../monsters/meridianOpening/houlu';
import { quijianRealmbreaker } from '../../../monsters/meridianOpening/quijian';
import { withFangToken } from './withFangToken';

const feathzuiRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    feathzuiRealmBreaker,
    gaoyuPlateauName,
    'The wind roars as a massive form slams down from the sky, the Feathzui Realmbreaker landing with a deafening crash. Its wings are massive, each beat sending gales of wind and debris flying in all directions. A stench of ozone fills the air as it turns its gaze on you, its eyes glowing with an otherworldly light. This battle will be rough, you can feel it.',
    getNumericReward(5000, 'coreFormation', 'Late'),
    1,
    immortalFangSocietyName, 2
  ),
  3,
);

const houluRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    houluRealmBreaker,
    altarRuin4.name,
    'Heat. That is the first thing you notice as you approach the Houlu Realmbreaker. The air shimmers with the blaze of its body, the ground beneath it cracked and blackened from the sheer intensity of its presence. It turns to face you, its eyes glowing with an inner fire that seems to burn with the heat of a thousand suns. This is a creature of pure destruction, and it must be stopped before it can cause any more harm.',
    getNumericReward(5000, 'coreFormation', 'Late'),
    1,
    immortalFangSocietyName, 2
  ),
  3,
);

const fuyunRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    fuyunRealmbreaker,
    shugouChasm.name,
    'A sudden shadow blocks out the sun. Looking up, you see a great floating mass descending towards you, shards of rock breaking off the main body to spear down and dash against the ground. Yet, despite its amorphous surface, you can feel its gaze upon you. You have been seen, and only one of you are leaving this place alive.',
    getNumericReward(5000, 'coreFormation', 'Late'),
    1,
    immortalFangSocietyName, 2
  ),
  3,
);

const quijianRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    quijianRealmbreaker,
    starDrapedPeakName,
    'A melodic humming, almost like some heavenly choir, precedes the arrival of a vast glowing orb. It seems to be made of the very fabric of the heavens, stars swirling deep within its depths. Beautiful. Mesmerizing. And deadly. Whatever this monstrosity is, it is coming for you.',
    getNumericReward(5000, 'coreFormation', 'Late'),
    1,
    immortalFangSocietyName, 2
  ),
  3,
);

export const rank2 = [
  feathzuiRealmbreakerHunt,
  houluRealmbreakerHunt,
  fuyunRealmbreakerHunt,
  quijianRealmbreakerHunt,
];
