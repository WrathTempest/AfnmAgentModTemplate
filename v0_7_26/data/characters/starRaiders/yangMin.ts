import { sacrificialRend } from '../../battleArts/blood/vitalReserve/sacrificialRend';
import { purgingLance } from '../../battleArts/blood/vitalReserve/specials/purgingLance';
import { fieldDressing } from '../../battleArts/none/utility/fieldDressing';
import { crimsonApotheosis } from '../../battleArts/blood/finisher/crimsonApotheosis';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, adult man, slender male, black hair, chin-length hair, side-swept bangs, amber eyes, warm skin tone, slight smile, hood up, moss green hooded robe, cream hood lining, high collar, wide sleeves, silver shoulder clasps, circular chest medallion, chain across chest, dark green sash, silver belt buckle, red rope coil at hip, long straight robe panels, cream embroidered border, black boots, holding hooked blade, long curved blade, wrapped weapon handle, pale green curling streamers, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider7.png';
import starRaider7SmilingPose from '../../../assets/npc/starRaider7-smiling.png';
import aggressiveImage from '../../../assets/npc/starRaider7-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider7Portrait.png';

export const yangMin: Character = {
  battleLoadout: {
    martial: sacrificialRend,
    special: purgingLance,
    utility: fieldDressing,
    finisher: crimsonApotheosis,
    lifesaving: lastBreath,
  },
  name: 'Star Raider 7',
  displayName: 'Yang Min',
  gender: 'male',
  image,
  poses: {
    smiling: starRaider7SmilingPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1.226 },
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
      canStack: false,
      stats: undefined,
      onRoundEffects: [
        {
          kind: 'heal',
          amount: {
            value: 1,
            stat: 'maxhp',
          },
        },
      ],
      stacks: 1,
    },
    cooldown: 0,
    dissolveParty: [],
  },
};
