import { sunweavingRay } from '../../battleArts/celestial/solarCrown/sunweavingRay';
import { supernova } from '../../battleArts/celestial/solarCrown/specials/supernova';
import { cleansingBreath } from '../../battleArts/none/utility/cleansingBreath';
import { daystarAscension } from '../../battleArts/celestial/finisher/daystarAscension';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, adult man, lean male, black hair, wavy hair, medium hair, long side bangs, green eyes, olive skin, sharp features, serious expression, hood up, dark green hooded robe, high collar, black inner robe, silver shoulder armor, layered pauldrons, paired circular chest clasps, silver chains, green gemstone pendant, wide black belt, round silver buckle, long split robe panels, silver embroidery, black gloves, black boots, dual wielding, holding dagger, holding wand, large emerald crystal, faceted green gemstone, silver weapon fittings, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider9.png';
import starRaider9OfferingPose from '../../../assets/npc/starRaider9-offering.png';
import starRaider9PointingPose from '../../../assets/npc/starRaider9-pointing.png';
import starRaider9ShoutingPose from '../../../assets/npc/starRaider9-shouting.png';
import aggressiveImage from '../../../assets/npc/starRaider9-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider9Portrait.png';

export const huangQiang: Character = {
  battleLoadout: {
    martial: sunweavingRay,
    special: supernova,
    utility: cleansingBreath,
    finisher: daystarAscension,
    lifesaving: lastBreath,
  },
  name: 'Star Raider 9',
  displayName: 'Huang Qiang',
  gender: 'male',
  image,
  poses: {
    offering: starRaider9OfferingPose,
    pointing: starRaider9PointingPose,
    shouting: starRaider9ShoutingPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1.0912 },
  portrait: portraitAsset,
  allegiance: '',
  bio: '',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      condition: '1',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  followInteraction: {
    formParty: [],
    duration: 0,
    buff: {
      afterTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: Math.floor(getExpectedPlayerPower('pillarCreation', 'Late') * 1.2),
            stat: undefined,
          },
          damageType: 'disruption',
        },
      ],
      canStack: false,
      stats: undefined,
      stacks: 1,
    },
    cooldown: 0,
    dissolveParty: [],
  },
};
