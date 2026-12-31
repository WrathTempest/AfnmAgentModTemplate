import { Checkroom, Soap } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { getClothingCharisma } from '../../util/getClothingCharisma';
import { getClothingDefense } from '../../util/entityUtils';

import icon from '../../assets/house/moisturized.png';
import caifengIcon from '../../assets/item/clothing/caifengRobe.png';

export const charismaRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Moisturized (${realmToTier[realm]})`,
      displayName: `Moisturized (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {},
      charismaScalesWithRoomEffectiveness: true,
      charisma: getClothingCharisma(realm, 0.2),
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(10, realm, 'Early'),
  name: `Moisturizing Lotions (${realmToTier[realm]})`,
  description:
    'Along the walls of this room hang a number of shelves, each lined with rows of small, fragrant containers. A combination of these can be mixed together to form an energized salve, that when applied to the skin of a cultivator can revitalize it, enhancing them with an attractive inner glow.',
  realm: realm,
  rarity: 'qitouched',
  icon: Soap,
  buildMonths: 3,
}));

export const charismaRoomMap: Record<Realm, BuffRoom> = charismaRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);

type GrandCaifengDressingChamberRealm =
  'qiCondensation' | 'coreFormation' | 'pillarCreation' | 'lifeFlourishing';

const createGrandCaifengDressingChamber = (realm: GrandCaifengDressingChamberRealm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Caifeng Presentation (${realmToTier[realm]})`,
      icon: caifengIcon,
      canStack: true,
      stats: {
        defense: {
          value: getClothingDefense(realm, 0.1),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      charismaScalesWithRoomEffectiveness: true,
      charisma: getClothingCharisma(realm, 0.5),
      stacks: 3,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(15, realm, 'Early'),
  name: `Grand Caifeng Dressing Chamber (${realmToTier[realm]})`,
  description:
    'Silk-lined wardrobes fill this chamber, each outfit stored beside matching sashes, jewellery, and reinforced underlayers. A three-panel spirit mirror shows you every loose hem and exposed seam before you leave.',
  realm,
  rarity: 'resplendent',
  icon: Checkroom,
  buildMonths: 5,
  valueTier: 3,
});

export const grandCaifengDressingChamberMap: Record<GrandCaifengDressingChamberRealm, BuffRoom> = {
  qiCondensation: createGrandCaifengDressingChamber('qiCondensation'),
  coreFormation: createGrandCaifengDressingChamber('coreFormation'),
  pillarCreation: createGrandCaifengDressingChamber('pillarCreation'),
  lifeFlourishing: createGrandCaifengDressingChamber('lifeFlourishing'),
};

export const grandCaifengDressingChambers: BuffRoom[] = Object.values(
  grandCaifengDressingChamberMap,
);
