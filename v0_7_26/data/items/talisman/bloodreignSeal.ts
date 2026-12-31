import { TalismanItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { bloodCorruption, bloodReinforcement } from '../../techniques/blood/blood';
import { flag } from '../../../util/flag';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/BloodreignSeal.png';

const makePerfectedBuff = (name: string, baseAmount: number): Buff => ({
  name,
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `At the start of each round gain {roundStart.[0].amount} of <name>Blood Reinforcement</name>, plus an additional {roundStart.[1].amount} per <num>10</num> stacks of <name>Blood Corruption</name>.`,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: baseAmount,
        stat: undefined,
        upgradeKey: 'reinforcement',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: 2,
        stat: undefined,
        // Stripped for tooltip rendering by default so the displayed amount is
        // the per-10-Blood-Corruption value promised by the surrounding text,
        // rather than the runtime product with the player's BC stacks (which
        // is zero outside combat). Without this the harmony augmentation is
        // hidden (issue #7663).
        eqn: `floor(${flag(bloodCorruption.name)} / 10)`,
        upgradeKey: 'bonusReinforcement',
      },
    },
  ],
  stacks: 1,
});

const perfectedDescription =
  "It is said that in the days of Ru Gong's ascension, the arts of inscription and formation were primitive at best. Talismans, artefacts, even inscribed armour did not exist. The best one could hope for was a few crude seals that could enhance a barrier or provide some restorative energies. Yet, despite such limitations, Ru Gong wielded the blood arts with such mastery he broke the primordial beasts that ruled the dying world of his time. A master of corruption, it was said he pushed it to such heights that reality twisted around him, his foes falling simply from such overwhelming presence.";

export const bloodreignSeal: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff('Bloodreign Seal', 4),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodreign Seal',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const bloodreignSealPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff('Bloodreign Seal+', 5),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodreign Seal+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const bloodreignSealS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makePerfectedBuff('Bloodreign Seal S', 6),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Bloodreign Seal S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatStep('reinforcement', 'Blood Reinforcement', 4, {
        step: 1,
        tooltip:
          'Increase <name>Blood Reinforcement</name> gained each round by <num>{change}</num>',
      }),
    alchemical: harmonyStatStep('bonusReinforcement', 'Blood Reinforcement', 8, {
        step: 1,
        tooltip:
          'Increase <name>Blood Reinforcement</name> gained per <num>10</num> <name>Blood Corruption</name> by <num>{change}</num>',
      }),
  },
};
