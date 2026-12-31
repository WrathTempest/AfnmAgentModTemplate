import { DeviceItem, Realm, realms } from '../../../types';
import { realmToTier } from '../../../types/realm';
import qiInfuserIcon from '../../../assets/item/devices/qiInfuser.png';

export const qiInfuserDevices: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Qi Infuser (' + realmToTier[realm] + ')',
      description:
        'A radiant orb floats within an ornate golden crown, suspended above a basin that pools with liquid light. Wisps of spiritual energy drift outward, infusing nearby crops with concentrated qi that swells their yields.',
      icon: qiInfuserIcon,
      stacks: 1,
      rarity: 'empowered',
      realm: realm,
      deviceEffects: [{ type: 'yieldBoost', boostAmount: (index + 1) * 0.2 }],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);
