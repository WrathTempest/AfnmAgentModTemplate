import { TalismanItem, Buff } from '../../../types';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/talisman/goldmarrowCharm.png';

const description =
  'A charm strung from beads of goldwalker marrow, each one a knot of gold hardened around a fleck of shadow. They click against one another with a sound like ore settling deep in the rock.';

// The marrow is a starving beast. Whenever the wearer's own corruption wounds
// them, it lunges and tears the same wound into the enemy. The corrupt-damage
// trigger fires once per 1% of max health lost, so the deeper the Shadow Sickness
// bleed runs, the more gold-fanged strikes land on the foe. The strikes scale off
// power so they stay relevant, while their number rides the depth of the build's
// self-corruption. The Shadow Sickness the charm carries is the fuel.
const makeHunger = (perStrike: number): Buff => ({
  name: 'Goldmarrow Hunger',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'When you take <name>Corrupt Damage</name>, deal {triggered.damage.amount} damage per <num>1%</num> of max health lost.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage-corrupt',
      effects: [
        {
          kind: 'damage',
          amount: { value: perStrike, stat: 'power', eqn: 'damagePercent' },
        },
      ],
    },
  ],
  stacks: 1,
});

const makeCharm = (
  rarity: 'empowered' | 'resplendent' | 'incandescent',
  perStrike: number,
): Omit<TalismanItem, 'name'> => ({
  kind: 'talisman',
  buffs: [
    {
      buff: shadowSickness,
      buffStacks: {
        value: 7,
        stat: undefined,
      },
    },
    {
      buff: makeHunger(perStrike),
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  description,
  icon,
  stacks: 1,
  rarity,
  realm: 'lifeFlourishing',
});

// Names must be static literals: the translation extractor cannot resolve a
// `${variant}` template, so a templated name ships untranslated.
export const goldmarrowCharmR3: TalismanItem = {
  ...makeCharm('empowered', 0.015),
  name: 'Goldmarrow Charm (Gleaming)',
};
export const goldmarrowCharmR4: TalismanItem = {
  ...makeCharm('resplendent', 0.02),
  name: 'Goldmarrow Charm (Radiant)',
};
export const goldmarrowCharmR5: TalismanItem = {
  ...makeCharm('incandescent', 0.025),
  name: 'Goldmarrow Charm (Molten)',
};

export const goldmarrowCharms = [goldmarrowCharmR3, goldmarrowCharmR4, goldmarrowCharmR5];
