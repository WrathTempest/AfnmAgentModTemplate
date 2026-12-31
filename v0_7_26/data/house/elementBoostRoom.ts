import { HotTub } from '@mui/icons-material';
import { elementToName, techniqueElements } from '../../types/element';
import { BuffRoom } from '../../types/house';
import { realmToTier, realms } from '../../types/realm';
import { tr } from '../../util/translation';
import { fruitIIIMap } from '../items/fruit/fruits';
import { getScaledStat } from '../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../types/stat';
import { getNumericReward } from '../../util/getNumericReward';

export const elementBoostRooms: BuffRoom[] = realms.flatMap((realm) =>
  techniqueElements
    .filter((e) => e !== 'none')
    .map((element): BuffRoom => ({
      kind: 'buff',
      buffs: [
        {
          name: `${elementToName[element]} Infused (${realmToTier[realm]})`,
          displayName: tr(`${elementToName[element]} Infused (${realmToTier[realm]})`),
          icon: fruitIIIMap[element].icon,
          canStack: true,
          stats: {
            [`${element}Boost`]: {
              value: 5,
              scalesWithRoomEffectiveness: true,
              stat: undefined,
            },
            power: {
              value: Math.floor(getScaledStat(realm, 'Late', expectedPowerPerMuscle) * 0.05),
              scalesWithRoomEffectiveness: true,
              stat: undefined,
            },
          },
          stacks: 2,
          stacksAreDays: true,
        },
      ],
      moneyCost: getNumericReward(50, realm, 'Early'),
      name: `${elementToName[element]}-Infusion Bath (${realmToTier[realm]})`,
      displayName: tr(`${elementToName[element]}-Infusion Bath (${realmToTier[realm]})`),
      description: tr(
        `A bath infused with the essence of distilled ${elementToName[element]} spirit fruit juices. An extended dip within allows those aspected energies to penetrate deep into the muscles of the occupant, allowing them to draw out the true potential of techniques of the {elementToName_element_} arts.`,
        { elementToName_element_: elementToName[element] },
      ),
      icon: HotTub,
      realm: realm,
      rarity: 'resplendent',
      buildMonths: 6,
    })),
);
