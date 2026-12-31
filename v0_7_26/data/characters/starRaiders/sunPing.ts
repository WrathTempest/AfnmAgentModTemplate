import { wardingStroke } from '../../battleArts/enlightenment/shelterScript/wardingStroke';
import { releaseSanctuary } from '../../battleArts/enlightenment/shelterScript/specials/releaseSanctuary';
import { guardingBreath } from '../../battleArts/none/utility/guardingBreath';
import { sanctuaryScripture } from '../../battleArts/enlightenment/finisher/sanctuaryScripture';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { getVitalityMultiplier } from '../../../util/battleLengthToTTK';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1girl, solo, female focus, adult woman, athletic female, dark brown hair, bob cut, side-swept bangs, brown eyes, warm skin tone, confident smile, wide-brimmed helmet, horned helmet, ivory helmet, gold filigree, large circular forehead emblem, vermilion robe, ivory lining, gold shoulder armor, short mantle, high collar, crossed bodice, wide red sash, round gold buckle, gold forearm guards, ivory bell sleeves, long split skirt, gold embroidered hem, armored boots, holding hooked weapon, crescent blade, ring pommel, gold tassel, hand on hip, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider12.png';
import aggressiveImage from '../../../assets/npc/starRaider12-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider12Portrait.png';

export const sunPing: Character = {
  battleLoadout: {
    martial: wardingStroke,
    special: releaseSanctuary,
    utility: guardingBreath,
    finisher: sanctuaryScripture,
    lifesaving: lastBreath,
  },
  name: 'Star Raider 12',
  displayName: 'Sun Ping',
  gender: 'female',
  image,
  aggressiveImage: { image: aggressiveImage, scale: 1 },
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
          kind: 'barrier',
          amount: {
            value: Math.floor(
              getExpectedPlayerPower('pillarCreation', 'Late') *
                getVitalityMultiplier('pillarCreation', 'Late') *
                0.075,
            ),
            stat: undefined,
          },
        },
      ],
      onRoundStartEffects: [],
      canStack: false,
      stats: undefined,
      stacks: 1,
    },
    cooldown: 0,
    dissolveParty: [],
  },
};
