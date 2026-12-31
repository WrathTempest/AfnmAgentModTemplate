import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { EquipmentSetSection } from './EquipmentSetSection';
import { mountainWardensSetBonus } from '../../data/items/sets/mountainWardensRegalia';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';

const equipped = vi.hoisted(() => ({
  player: {
    clothing: { name: "Mountain Warden's Robe" },
    talismans: [{ name: "Mountain Warden's Seal" }, { name: "Mountain Warden's Seal" }],
    artefacts: [],
  },
}));
vi.mock('react-redux', () => ({ useSelector: () => equipped.player }));

const renderSection = (set = mountainWardensSetBonus) =>
  renderToStaticMarkup(<EquipmentSetSection set={set} entity={createDefaultEntity()} />).replace(
    /<[^>]+>/g,
    '',
  );

describe('equipment set section', () => {
  it('counts distinct equipped pieces and shows the three-piece reward with its effects', () => {
    const text = renderSection();
    expect(text).toContain('Mountain Warden 2 / 3:');
    expect(text).toContain('(3)');
    expect(text).toContain('10%');
    expect(text).toContain('True Damage');
    expect(text).not.toContain('(1)');
    expect(text).not.toContain('(2)');
  });
  it('renders every defined threshold in ascending order', () => {
    const text = renderSection({
      ...mountainWardensSetBonus,
      bonuses: [3, 1, 2].map((pieces) => ({
        pieces,
        buff: mountainWardensSetBonus.bonuses[0].buff,
      })),
    });
    expect(text.indexOf('(1)')).toBeLessThan(text.indexOf('(2)'));
    expect(text.indexOf('(2)')).toBeLessThan(text.indexOf('(3)'));
  });
});
