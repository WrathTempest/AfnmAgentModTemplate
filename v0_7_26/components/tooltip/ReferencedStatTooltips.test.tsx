// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ReferencedStatTooltips } from './ReferencedStatTooltips';

// Render auxiliary boxes inline instead of through the tooltip portal.
vi.mock('./GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

describe('referenced stat explanation deduplication', () => {
  it('omits explanations already supplied by a sibling and retains unrelated explanations', () => {
    const markup = renderToStaticMarkup(
      <ReferencedStatTooltips
        combat={[{ critchance: 10, critmultiplier: 20, overcrit: 30, damageBoost: 40 }]}
        crafting={[{ critchance: 10, critmultiplier: 20, overcrit: 30, production: 40 }]}
        excludeReferences={['Crit Chance', 'Crit Multiplier', 'Overcrit']}
      />,
    );
    expect(markup).not.toContain('>Crit Chance<');
    expect(markup).not.toContain('>Crit Multiplier<');
    expect(markup).not.toContain('>Overcrit<');
    expect(markup).toContain('>Damage Boost<');
    expect(markup).toContain('>Production<');
  });

  it('keeps one labelled explanation per context when shown on its own', () => {
    const markup = renderToStaticMarkup(
      <ReferencedStatTooltips
        combat={[{ critchance: 10, critmultiplier: 20 }, { critmultiplier: 30 }]}
        crafting={[{ critchance: 10, critmultiplier: 20 }, { critmultiplier: 30 }]}
      />,
    );
    expect(markup.match(/>Crit Chance<\/p>/g)).toHaveLength(2);
    expect(markup.match(/>Crit Multiplier<\/p>/g)).toHaveLength(2);
    expect(markup.match(/>Combat</g)).toHaveLength(2);
    expect(markup.match(/>Crafting</g)).toHaveLength(2);
  });
});
