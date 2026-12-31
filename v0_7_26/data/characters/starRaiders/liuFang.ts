import { meridianSealingPalm } from '../../battleArts/fist/goldenMarrow/meridianSealingPalm';
import { guardiansOath } from '../../battleArts/fist/goldenMarrow/specials/guardiansOath';
import { fieldDressing } from '../../battleArts/none/utility/fieldDressing';
import { goldenGuardian } from '../../battleArts/fist/finisher/goldenGuardian';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { getVitalityMultiplier } from '../../../util/battleLengthToTTK';
import { getExpectedPlayerPower } from '../../../util/getExpectedPlayerPower';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, adult man, slender male, silver hair, medium hair, windswept hair, long side bangs, blue eyes, beauty mark under eye, pale skin, intense expression, pointed hood, midnight blue hooded coat, high collar, ivory crossed chest straps, fitted bodice, silver shoulder armor, narrow waist, circular star belt buckle, chain belt, black gloves, wrapped forearms, flared coat, jagged coat tails, blue lining, black trousers, tall armored boots, holding dagger, broad silver dagger, ornate guard, dagger pointing down, wide stance, full body, standing, natural adult proportions, chinese clothes, xianxia, detailed clothing, rich colors, dramatic lighting, rim light, simple background, white background
import image from '../../../assets/npc/starRaider5.png';
import starRaider5PointingPose from '../../../assets/npc/starRaider5-pointing.png';
import aggressiveImage from '../../../assets/npc/starRaider5-aggressive.png';
import portraitAsset from '../../../assets/npc/starRaider5Portrait.png';

export const liuFang: Character = {
  battleLoadout: {
    martial: meridianSealingPalm,
    special: guardiansOath,
    utility: fieldDressing,
    finisher: goldenGuardian,
    lifesaving: lastBreath,
  },
  name: 'Star Raider 5',
  displayName: 'Liu Fang',
  gender: 'male',
  image,
  poses: {
    pointing: starRaider5PointingPose,
  },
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
