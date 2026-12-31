import { BuffEffect, Technique, TechniqueElement } from '../../../types';

import icon from '../../../assets/techniques/origin/PrismaticChain.png';

// Each school is given a distinct numeric id so the buff's internal state can
// compare the current technique's school against the previous two it tracked.
const schoolIds: { element: TechniqueElement; id: number }[] = [
  { element: 'fist', id: 1 },
  { element: 'blood', id: 2 },
  { element: 'weapon', id: 3 },
  { element: 'celestial', id: 4 },
  { element: 'cloud', id: 5 },
  { element: 'blossom', id: 6 },
  { element: 'none', id: 7 },
];

export const prismaticChain: Technique = {
  name: 'Prismatic Chain',
  icon,
  type: 'origin',
  realm: 'lifeFlourishing',
  // The chain buff has `canStack: false`, so only one instance is ever live.
  // Without this cap the stance editor's `maxInstances ?? 3` default lets the
  // player slot three copies into a single stance, wasting slots for no
  // benefit (issue #8245).
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Prismatic Chain',
        icon,
        canStack: false,
        statsTooltip: `
        Damage Boost: <num>+1%</num> per chain length.
        <br/>
        Healing Boost: <num>+1%</num> per chain length.
        <br/>
        Barrier Boost: <num>+1%</num> per chain length.
        <br/>
        Temporary Health Boost: <num>+1%</num> per chain length.`,
        stats: {
          damageBoost: {
            value: 1,
            stat: undefined,
            scaling: 'chain',
          },
          healingBoost: {
            value: 1,
            stat: undefined,
            scaling: 'chain',
          },
          barrierBoost: {
            value: 1,
            stat: undefined,
            scaling: 'chain',
          },
          temphpBoost: {
            value: 1,
            stat: undefined,
            scaling: 'chain',
          },
        },
        type: 'origin',
        initialState: {
          chain: '0',
          last: '0',
          prev: '0',
        },
        stateTooltip: 'Chain Length: <num>{chain}</num>',
        tooltip: `Each time you use a technique store its school. If you have not used a technique of that same school in the last <num>3</num> techniques, increase the chain length by <num>+1</num>. Otherwise, reset the chain to <num>0</num>.`,
        triggeredBuffEffects: [
          ...schoolIds.map(({ element, id }): { trigger: string; effects: BuffEffect[] } => ({
            trigger: 'use.' + element,
            effects: [
              {
                kind: 'setState',
                key: 'chain',
                value: {
                  value: 1,
                  stat: undefined,
                  eqn: `(${id} != last && ${id} != prev) ? (chain + 1) : 1`,
                },
              },
              {
                kind: 'setState',
                key: 'prev',
                value: {
                  value: 0,
                  stat: undefined,
                  eqn: 'last',
                },
              },
              {
                kind: 'setState',
                key: 'last',
                value: {
                  value: id,
                  stat: undefined,
                },
              },
            ],
          })),
        ],
        // The chain length is the value the player actually cares about, so
        // show it in the icon badge instead of the static `stacks: 1` (issue
        // #8257). The buff itself is canStack: false so `stacks` stays 1 and
        // the rest of the pipeline keeps working.
        iconBadgeValue: {
          value: 1,
          stat: undefined,
          eqn: 'chain',
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
