// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  BattleUnitDefinition,
  BattleUnitResult,
} from '../../types/battle';
import { previewBattleUnit } from '../../battle/preview';
import { emptyStatistics } from '../../battle/rules';
import { BattleReportUnitIcon } from './BattleReportUnitIcon';
vi.mock('../../data/characters/characters', () => ({
  characterMap: { named: {} },
}));
vi.mock('../../util/getCharacterVisuals', () => ({
  getCharacterVisuals: () => ({ portrait: 'portrait.png' }),
}));
vi.mock('./battlePortraitImages', () => ({
  getBattlePortraitImage: (source: string) =>
    source === 'body.png' ? 'full-character.png' : source,
}));
afterEach(cleanup);
function fixture(name: string, image: string, rosterUnitId?: string) {
  const definition: BattleUnitDefinition = {
    name,
    image: { idle: image },
    realm: 'qiCondensation',
    primarySchool: 'fist',
    arts: {
      martial: {
        name: 'wait',
        icon: '',
        school: 'fist',
        role: 'striker',
        type: 'martial',
        castTime: 1,
        cooldown: 0,
        effects: [],
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
        },
      },
    },
  };
  const actor = previewBattleUnit(
    1,
    definition,
    'ally',
    { x: 0, y: 0 },
    rosterUnitId,
  );
  const unit: BattleUnitResult = {
    unitId: 1,
    rosterUnitId,
    name,
    side: 'ally',
    survived: true,
    statistics: emptyStatistics(),
  };
  return { actor, unit };
}
describe('battle report portrait framing', () => {
  it('uses the battle panel character crop and the full-resolution portrait sheet', () => {
    const { container } = render(
      <BattleReportUnitIcon
        {...fixture('cultivator', 'body.png', 'disciple')}
      />,
    );
    const image = container.querySelector('img');
    expect(image?.getAttribute('src')).toBe('full-character.png');
    expect(image?.style.width).toBe('200%');
    expect(image?.style.left).toBe('-50%');
    expect(image?.style.top).toBe('-2.5%');
  });
  it('uses authored character portraits without applying the full-body crop again', () => {
    const { container } = render(
      <BattleReportUnitIcon {...fixture('named', 'body.png', 'disciple')} />,
    );
    const image = container.querySelector('img');
    expect(image?.getAttribute('src')).toBe('portrait.png');
    expect(image?.style.width).toBe('100%');
    expect(image?.style.objectFit).toBe('cover');
  });
  it('keeps summons contained and overlays a skull on greyed-out fallen units', () => {
    const props = fixture('beetle', 'beetle.png');
    const { container } = render(
      <BattleReportUnitIcon
        actor={props.actor}
        unit={{ ...props.unit, survived: false }}
      />,
    );
    const image = container.querySelector('img');
    expect(image?.style.objectFit).toBe('contain');
    expect(image?.style.filter).toContain('grayscale(1)');
    expect(container.querySelector('svg')).toBeTruthy();
    expect(container.textContent).toBe('');
  });
});
