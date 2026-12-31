import { hammerOrder } from '../../battleArts/weapon/puppetWrits/hammerOrder';
import { bastionCommand } from '../../battleArts/weapon/puppetWrits/specials/bastionCommand';
import { guardingBreath } from '../../battleArts/none/utility/guardingBreath';
import { adamantShell } from '../../battleArts/weapon/finisher/adamantShell';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { getVitalityMultiplier } from '../../../util/battleLengthToTTK';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, adult man, lean build, black hair, short tousled hair, amber eyes, tan skin, angular face, focused expression, pointed ivory hood, embossed gold forehead plate, indigo robe, ivory high-collared inner robe, asymmetrical clothes, layered bronze shoulder armor, circular chest clasps, amber pendant, diagonal sash, wide wrapped belt, metal belt ornaments, torn indigo cape, long ivory streamers, embroidered coat panels, dark trousers, armored boots, clenched fist, open hand, wind, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider11.png';
import starRaider11LaughingPose from '../../../assets/npc/starRaider11-laughing.png';
import aggressiveImage from '../../../assets/npc/starRaider11-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider11Portrait.png';

export const xuDong: Character = {
  battleLoadout: {
    martial: hammerOrder,
    special: bastionCommand,
    utility: guardingBreath,
    finisher: adamantShell,
    lifesaving: lastBreath,
  },
  name: 'Star Raider 11',
  displayName: 'Xu Dong',
  gender: 'male',
  image,
  poses: {
    laughing: starRaider11LaughingPose,
  },
  aggressiveImage: { image: aggressiveImage, scale: 1.089 },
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
      onRoundStartEffects: [
        {
          kind: 'barrier',
          amount: {
            value: Math.floor(
              getExpectedPlayerPower('pillarCreation', 'Late') *
                getVitalityMultiplier('pillarCreation', 'Late') *
                0.8,
            ),
            stat: undefined,
          },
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
