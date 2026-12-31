import { it, expect } from 'vitest';
import { pressurizedPillMonth } from '../flags/monthFlags';
import { yufuChen } from './yufuChen';

it('reports the months remaining until Yufu Chen can provide another pressurized pill', () => {
  const interaction = yufuChen.definitions[0]?.customInteractions?.find(
    ({ name }) => name === 'Receive Pressurized Pill',
  )?.interaction;
  if (!interaction?.disableTooltipVariables) {
    throw new Error('Yufu Chen pressurized pill interaction is missing its countdown variables');
  }

  const getVariables = interaction.disableTooltipVariables;
  expect(getVariables({ month: 108, [pressurizedPillMonth]: 73 })).toEqual({ monthsRemaining: 1 });
  expect(getVariables({ month: 109, [pressurizedPillMonth]: 73 })).toEqual({ monthsRemaining: 0 });
});
