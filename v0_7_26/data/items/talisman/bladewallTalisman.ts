import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { expectedArtefactPowerPerMeridian, TalismanItem } from '../../../types';
import icon from '../../../assets/item/talisman/BladewallTalisman.png';
import { dancingWeaponFlag, metalShard, puppetFlag } from '../../techniques/weapon/weapon';
import { Buff } from '../../../types/buff';
import { getScaledStat } from '../../../util/entityUtils';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

const makePerfectedBuff = (
  name: string,
  apValue: number,
  mbValue: number,
  mitValue: number,
  mitMax: number,
  resistancePerPuppet: number,
): Buff => ({
  name,
  icon,
  canStack: false,
  stats: {
    artefactpower: {
      stat: undefined,
      value: apValue,
      scaling: dancingWeaponFlag,
      upgradeKey: 'artefactPower',
    },
    maxbarrier: {
      stat: undefined,
      value: mbValue,
      scaling: dancingWeaponFlag,
      upgradeKey: 'maxbarrier',
    },
    barrierMitigation: {
      stat: undefined,
      value: mitValue,
      scaling: metalShard.name,
      upgradeKey: 'barrierMit',
      max: {
        value: mitMax,
        stat: undefined,
      },
    },
    dr: {
      stat: undefined,
      value: resistancePerPuppet,
      scaling: puppetFlag,
      upgradeKey: 'dr',
    },
  },
  stacks: 1,
});

const bladewallTalismanDescription = `It is through the manifestation of qi into physical form that a weapon cultivator fights. Surrounded by a dazzling display of armaments, they are the center of a whirlwind of death. This talisman furthers that connection, tying their very life to the creations they summon. It is only through shattering that armoury that an opponent can hope to wound the cultivator at its center, a feat few can achieve.`;

export const bladewallTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff(
        'Bladewall Talisman',
        Math.floor(
          getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.08,
        ),
        Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.15),
        0.1,
        10,
        5,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bladewall Talisman',
  description: bladewallTalismanDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const bladewallTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff(
        'Bladewall Talisman+',
        Math.floor(
          getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.12,
        ),
        Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.22),
        0.15,
        15,
        7,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bladewall Talisman+',
  description: bladewallTalismanDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const bladewallTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff(
        'Bladewall Talisman S',
        Math.floor(
          getScaledStat('lifeFlourishing', 'Late', expectedArtefactPowerPerMeridian) * 0.15,
        ),
        Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.31),
        0.2,
        20,
        10,
      ),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bladewall Talisman S',
  description: bladewallTalismanDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('artefactPower', 'Artefact Power', {
        tooltip:
          'Increase <name>Artefact Power</name> per <name>Dancing Weapon</name> by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('maxbarrier', 'Max Barrier', {
        tooltip:
          'Increase <name>Max Barrier</name> per <name>Dancing Weapon</name> by <num>{change}%</num>',
      }),
    alchemical: harmonyStatUpgrade('barrierMit', 'Barrier Effectiveness', {
        tooltip:
          'Increase <name>Barrier Effectiveness</name> per <name>Metal Shard</name> by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('dr', 'Damage Resistance', {
        tooltip:
          'Increase <name>Damage Resistance</name> per <name>Puppet</name> by <num>{change}%</num>',
      }),
  },
};
