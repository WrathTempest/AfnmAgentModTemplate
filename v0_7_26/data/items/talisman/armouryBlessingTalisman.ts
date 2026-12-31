import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { expectedArtefactPowerPerMeridian, TalismanItem } from '../../../types';
import icon from '../../../assets/item/talisman/armouryBlessingTalisman.png';
import { dancingWeaponFlag, metalShard } from '../../techniques/weapon/weapon';
import { getScaledStat } from '../../../util/entityUtils';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { bladewallTalisman, bladewallTalismanPlus, bladewallTalismanS } from './bladewallTalisman';

export const armouryBlessingTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Armoury Blessing',
        icon,
        canStack: false,
        stats: {
          artefactpower: {
            stat: undefined,
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.08,
            ),
            scaling: dancingWeaponFlag,
          },
          maxbarrier: {
            stat: undefined,
            value: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.15),
            scaling: dancingWeaponFlag,
          },
          barrierMitigation: {
            stat: undefined,
            value: 0.1,
            scaling: metalShard.name,
            max: {
              value: 10,
              stat: undefined,
            },
          },
        },
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Armoury Blessing Talisman`,
  description: `A talisman made to resonate with dancing weapons. Since inception, a weapon user's weakness comes from their lack of restorative techniques in their school. This talisman was made in an attempt to empower their barriers, in hopes that by preventing damage outright, there would be no need for recovery. The talisman syncs with summoned weapons, using them as an additional force to bolster forged barriers.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const armouryBlessingTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Armoury Blessing+',
        icon,
        canStack: false,
        stats: {
          artefactpower: {
            stat: undefined,
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.12,
            ),
            scaling: dancingWeaponFlag,
          },
          maxbarrier: {
            stat: undefined,
            value: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.22),
            scaling: dancingWeaponFlag,
          },
          barrierMitigation: {
            stat: undefined,
            value: 0.15,
            scaling: metalShard.name,
            max: {
              value: 15,
              stat: undefined,
            },
          },
        },
        tooltip: '',
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Armoury Blessing Talisman+`,
  description: `A talisman made to resonate with dancing weapons. Since inception, a weapon user's weakness comes from their lack of restorative techniques in their school. This talisman was made in an attempt to empower their barriers, in hopes that by preventing damage outright, there would be no need for recovery. The talisman syncs with summoned weapons, using them as an additional force to bolster forged barriers.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const armouryBlessingTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Armoury Blessing S',
        icon,
        canStack: false,
        stats: {
          artefactpower: {
            stat: undefined,
            value: Math.floor(
              getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.15,
            ),
            scaling: dancingWeaponFlag,
            upgradeKey: 'artefactPower',
          },
          maxbarrier: {
            stat: undefined,
            value: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.31),
            scaling: dancingWeaponFlag,
            upgradeKey: 'maxbarrier',
          },
          barrierMitigation: {
            stat: undefined,
            value: 0.2,
            scaling: metalShard.name,
            upgradeKey: 'barrierMit',
            max: {
              value: 20,
              stat: undefined,
              upgradeKey: 'barrierMitMax',
            },
          },
        },
        tooltip: '',
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Armoury Blessing Talisman S`,
  description: `A talisman made to resonate with dancing weapons. Since inception, a weapon user's weakness comes from their lack of restorative techniques in their school. This talisman was made in an attempt to empower their barriers, in hopes that by preventing damage outright, there would be no need for recovery. The talisman syncs with summoned weapons, using them as an additional force to bolster forged barriers.`,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('barrierMit', 'Barrier Effectiveness', {
        tooltip:
          'Increase <name>Barrier Effectiveness</name> per <name>Metal Shard</name> by <num>{change}%</num>',
      }),
    alchemical: harmonyStatUpgrade('artefactPower', 'Artefact Power', {
        tooltip:
          'Increase <name>Artefact Power</name> per <name>Dancing Weapon</name> by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('maxbarrier', 'Max Barrier', {
        tooltip:
          'Increase <name>Max Barrier</name> per <name>Dancing Weapon</name> by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('barrierMitMax', 'Barrier Effectiveness', {
        tooltip: 'Increase maximum <name>Barrier Effectiveness</name> by <num>{change}%</num>',
      }),
  },
};

export const armouryBlessingTalismanUV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Armoury Blessing U (V)',
        icon,
        canStack: false,
        stats: {
          artefactpower: {
            stat: undefined,
            value: Math.floor(
              getScaledStat('pillarCreation', 'Late', expectedArtefactPowerPerMeridian) * 0.19,
            ),
            scaling: dancingWeaponFlag,
            upgradeKey: 'artefactPower',
          },
          maxbarrier: {
            stat: undefined,
            value: Math.floor(getFlatHealth('pillarCreation', 'Late') * 0.39),
            scaling: dancingWeaponFlag,
            upgradeKey: 'maxbarrier',
          },
          barrierMitigation: {
            stat: undefined,
            value: 0.2,
            scaling: metalShard.name,
            upgradeKey: 'barrierMit',
            max: {
              value: 20,
              stat: undefined,
              upgradeKey: 'barrierMitMax',
            },
          },
        },
        tooltip: '',
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: `Armoury Blessing Talisman U (V)`,
  description: `A talisman made to resonate with dancing weapons. Since inception, a weapon user's weakness comes from their lack of restorative techniques in their school. This talisman was made in an attempt to empower their barriers, in hopes that by preventing damage outright, there would be no need for recovery. The talisman syncs with summoned weapons, using them as an additional force to bolster forged barriers.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: armouryBlessingTalismanS,
  upgradeHarmonies: armouryBlessingTalismanS.upgradeHarmonies,
};

export const armouryBlessingTalismans = [
  armouryBlessingTalisman,
  armouryBlessingTalismanPlus,
  armouryBlessingTalismanS,
  armouryBlessingTalismanUV,
  bladewallTalisman,
  bladewallTalismanPlus,
  bladewallTalismanS,
];
