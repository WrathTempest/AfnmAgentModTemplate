import { describe, expect, it } from 'vitest';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { formatNumber } from '../../../util/formatNumber';
import { artefactPowerMult } from '../../../util/getExpectedPlayerPower';
import { cinderCrane } from './cinderCrane';

const stokedFlameEffect = cinderCrane.techniques
  .flatMap((technique) => technique.effects)
  .find((effect) => effect.kind === 'buffSelf' && effect.buff.name === 'Stoked Flame');

if (!stokedFlameEffect || stokedFlameEffect.kind !== 'buffSelf') {
  throw new Error('Cinder Crane is missing its Stoked Flame buff.');
}

describe('Cinder Crane', () => {
  it('scales Stoked Flame damage from artefact power', () => {
    const expectedDamage = Math.floor(0.3 * 200_000 * artefactPowerMult.lifeFlourishing);
    const tooltip = getBuffTooltipString(stokedFlameEffect.buff, {
      variables: { power: 1_000, artefactpower: 200_000 },
    }).tooltip;

    expect(tooltip).toContain(
      `<span class="tooltip-num">${formatNumber(expectedDamage)}</span> damage per stack`,
    );
  });
});
