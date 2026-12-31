import { cloudTalismanI, cloudTalismanII } from '../../../items/talisman/cloudTalisman';
import {
  bladeOfFirstMountain,
  bladeOfFirstMountainPlus,
} from '../../../items/artefacts/bladeOfFirstMountain';
import { EventStep } from '../../../../types/event';
import { getNumericReward } from '../../../../util/getNumericReward';
import { Realm, RealmProgress } from '../../../../types/realm';
import { flare } from '../../../items/flares/flares';
import { spiritCoreMap } from '../../../items/material/spiritCore';

export const getRealmLoot = (realm: Realm, realmProgress: RealmProgress): EventStep[] => {
  switch (realm) {
    case 'mundane':
    case 'bodyForging':
      switch (realmProgress) {
        case 'Early':
        case 'Middle':
        case 'Late':
          return [
            {
              kind: 'addItem',
              item: { name: spiritCoreMap.bodyForging.name },
              amount: '1',
            },
            {
              kind: 'addItem',
              item: { name: cloudTalismanI.name },
              amount: '1',
            },
            {
              kind: 'addItem',
              item: { name: bladeOfFirstMountain.name },
              amount: '1',
            },
            {
              kind: 'money',
              amount: '' + getNumericReward(2500, realm, realmProgress),
            },
          ];
      }
    case 'meridianOpening':
      switch (realmProgress) {
        case 'Early':
          return [
            {
              kind: 'addItem',
              item: { name: spiritCoreMap.meridianOpening.name },
              amount: '1',
            },
            {
              kind: 'addItem',
              item: { name: cloudTalismanII.name },
              amount: '1',
            },
            {
              kind: 'addItem',
              item: { name: bladeOfFirstMountain.name },
              amount: '1',
            },
            {
              kind: 'money',
              amount: '' + getNumericReward(2500, realm, realmProgress),
            },
          ];
        case 'Middle':
          return [
            {
              kind: 'addItem',
              item: { name: flare.name },
              amount: '50',
            },
            {
              kind: 'addItem',
              item: { name: cloudTalismanII.name },
              amount: '1',
            },
            {
              kind: 'addItem',
              item: { name: bladeOfFirstMountain.name },
              amount: '1',
            },
            {
              kind: 'money',
              amount: '' + getNumericReward(2500, realm, realmProgress),
            },
          ];
        case 'Late':
          return [
            {
              kind: 'addItem',
              item: { name: spiritCoreMap.meridianOpening.name },
              amount: '1',
            },
            {
              kind: 'addItem',
              item: { name: flare.name },
              amount: '75',
            },
            {
              kind: 'addItem',
              item: { name: cloudTalismanII.name },
              amount: '1',
            },
            {
              kind: 'addItem',
              item: { name: bladeOfFirstMountainPlus.name },
              amount: '1',
            },
            {
              kind: 'money',
              amount: '' + getNumericReward(2500, realm, realmProgress),
            },
          ];
      }
    case 'qiCondensation':
    case 'coreFormation':
    case 'pillarCreation':
    case 'lifeFlourishing':
    case 'worldShaping':
    case 'innerGenesis':
    case 'soulAscension':
      return [];
  }
};
