import { DeviceItem, Realm, realms } from '../../../types';
import { realmToTier } from '../../../types/realm';
import qiInfuserIcon from '../../../assets/item/devices/qiInfuser4.png';
import qiInfuserSIcon from '../../../assets/item/devices/qiInfuser5.png';
import { deviceHarmonyUpgrade } from '../../../util/deviceHarmonyUpgrade';

export const dualInfuserDevices: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Harmonious Fountain (' + realmToTier[realm] + ')',
      description:
        'A radiant orb floats within an elaborate golden crown, suspended above a basin overflowing with liquid light. Twin currents of spiritual energy cascade outward, one hastening growth, the other enriching yields.',
      icon: qiInfuserIcon,
      stacks: 1,
      rarity: 'empowered',
      realm: realm,
      deviceEffects: [
        { type: 'yieldBoost', boostAmount: (index + 1) * 0.1 },
        { type: 'growthBoost', boostAmount: (index + 1) * 0.1 },
      ],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const dualInfuserDevicesPlus: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Harmonious Fountain+ (' + realmToTier[realm] + ')',
      description:
        'A radiant orb floats within an elaborate golden crown, suspended above a basin overflowing with liquid light. Twin currents of spiritual energy cascade outward, one hastening growth, the other enriching yields.',
      icon: qiInfuserIcon,
      stacks: 1,
      rarity: 'resplendent',
      realm: realm,
      deviceEffects: [
        { type: 'yieldBoost', boostAmount: (index + 1) * 0.12 },
        { type: 'growthBoost', boostAmount: (index + 1) * 0.12 },
      ],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const dualInfuserDevicesS: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Harmonious Fountain S (' + realmToTier[realm] + ')',
      description:
        'A radiant orb floats within an elaborate golden crown, suspended above a basin overflowing with liquid light. Twin currents of spiritual energy cascade outward, one hastening growth, the other enriching yields.',
      icon: qiInfuserSIcon,
      stacks: 1,
      rarity: 'incandescent',
      realm: realm,
      deviceEffects: [
        { type: 'yieldBoost', boostAmount: (index + 1) * 0.15 },
        { type: 'growthBoost', boostAmount: (index + 1) * 0.15 },
      ],
      upgradeHarmonies: deviceHarmonyUpgrade,
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const dualInfuserDevicess = [
  ...Object.values(dualInfuserDevices),
  ...Object.values(dualInfuserDevicesPlus),
  ...Object.values(dualInfuserDevicesS),
];
