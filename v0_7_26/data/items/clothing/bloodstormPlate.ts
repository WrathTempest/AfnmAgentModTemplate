import { ClothingItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { bloodCorruption } from '../../techniques/blood/blood';
import { aspectType } from '../../techniques/cloud/cloud';
import { flag } from '../../../util/flag';

import icon from '../../../assets/item/clothing/BloodstormPlate.png';

const makePerfectedBuff = (name: string, cloudBoostPerCorruption: number): Buff => ({
  name,
  icon,
  canStack: false,
  statsTooltip: `
  Cloud Boost: {cloudBoost} per stack of <name>${bloodCorruption.name}</name> to a maximum of <num>300%</num>.
  <br/>
  Blood Boost: {bloodBoost} per stack of any <name>${aspectType}</name> to a maximum of <num>300%</num>.`,
  stats: {
    cloudBoost: {
      value: cloudBoostPerCorruption,
      stat: undefined,
      scaling: bloodCorruption.name,
      // Tag the per-corruption cloudBoost so a sublime harmony (currently
      // Inscribed Patterns) can scale the secondary effect, not just the item's
      // primary stats_cloudBoost. Mirrors Thunderous Bloodmist Plate S's
      // upgradeKey on its buff cloudBoost, which was added for the same
      // reason (#7851).
      upgradeKey: 'stormBoost',
      max: {
        value: 300,
        stat: undefined,
        cantUpgrade: true,
      },
    },
    bloodBoost: {
      value: 1,
      stat: undefined,
      eqn: `${flag(aspectType)}`,
      // Same as cloudBoost above: tag the per-Storm-Aspect bloodBoost so a
      // sublime harmony (currently Alchemical Arts) can scale the secondary
      // effect rather than only the primary stats_bloodBoost.
      upgradeKey: 'stormBlood',
      max: {
        value: 300,
        stat: undefined,
        cantUpgrade: true,
      },
    },
  },
  stacks: 1,
});

const perfectedDescription =
  'Blood is always the most dangerous of schools to infuse with the powers of another. When using your own body as the cruciple to forge your strength, even the slighest mistep can cause your death. It is said in the days of the Gian empire, the powerful house sought any means to expand their power in the abscence of their empress. What they did to their captives in an attempt to fuse their new arts with those of the old is truly unspeakable.';

export const bloodstormPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.3),
    cloudBoost: 10,
    bloodBoost: 10,
    critmultiplier: 60,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Bloodstorm Plate', 5),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodstorm Plate',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const bloodstormPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.4),
    cloudBoost: 15,
    bloodBoost: 15,
    critmultiplier: 60,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Bloodstorm Plate+', 7),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodstorm Plate+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const bloodstormPlateS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.6),
    cloudBoost: 20,
    bloodBoost: 20,
    critmultiplier: 60,
  },
  buffs: [
    {
      buff: makePerfectedBuff('Bloodstorm Plate S', 10),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodstorm Plate S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    // Inscribed Patterns scales the buff's per-corruption cloudBoost
    // (stormBoost), the secondary effect listed in the buff tooltip. Same
    // role Thunderous Bloodmist Plate S gives Inscribed Patterns on its buff
    // cloudBoost (#7851).
    inscription: harmonyStatUpgrade('stormBoost', 'Cloud Boost', {
        tooltip:
          'Increase the <name>Cloud Boost</name> gained per <name>Blood Corruption</name> by <num>{change}%</num>',
      }),
    // Forge Works scales the item's primary stats_cloudBoost, complementing
    // Inscribed Patterns above so cloud-boost harmonies reach both the
    // primary stat and the secondary buff effect.
    forge: harmonyStatUpgrade('stats_cloudBoost', 'Cloud Boost'),
    // Alchemical Arts scales the buff's per-Storm-Aspect bloodBoost
    // (stormBlood), the second half of the secondary effect, mirroring the
    // Thunderous Bloodmist Plate S pattern.
    alchemical: harmonyStatUpgrade('stormBlood', 'Blood Boost', {
        tooltip:
          'Increase the <name>Blood Boost</name> gained per <name>Storm Aspect</name> by <num>{change}%</num>',
      }),
    // Eccentric Decree scales the item's primary stats_bloodBoost, giving
    // blood-boost harmonies the same primary/secondary split as cloud-boost
    // above. This also stops the fallback resolver from clustering every
    // borrowed harmony on the single blood-boost entry (#7851).
    eccentricDecree: harmonyStatUpgrade('stats_bloodBoost', 'Blood Boost'),
  },
};
