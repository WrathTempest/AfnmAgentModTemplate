import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Beam } from './Beam';

// Performance regression guard.
//
// Each beam's geometry (left/top/rotation/length/width/colour) varies
// continuously as the grid is edited. When that geometry is fed through MUI's
// `sx` prop, emotion mints a brand new hashed CSS class for nearly every beam
// and never releases the old ones. Over a building session the injected
// stylesheet grows without bound and every style recalculation slows down,
// which is the "laggy over time when lots of beams are visible" report.
//
// The fix is to render the per-beam geometry via the plain `style` prop, which
// produces zero emotion classes. The observable signature is that the geometry
// values appear as inline styles in the rendered markup, rather than being
// hashed away into a generated class name.
describe('Beam', () => {
  it('renders per-beam geometry as inline styles, not emotion classes', () => {
    const markup = renderToStaticMarkup(
      createElement(Beam, {
        startScreen: { x: 12345, y: 67890 },
        endScreen: { x: 12545, y: 67890 },
        power: 5,
        isConnected: true,
        cellStride: 50,
      }),
    );

    // The distinctive start coordinates must reach the DOM through an inline
    // `style=` attribute. With `sx`, they are baked into a generated
    // `<style data-emotion>` block and a hashed class instead, which is the
    // unbounded-growth path. Matching `style="...left:12345px"` is true only
    // when the geometry is rendered inline.
    expect(markup).toMatch(/style="[^"]*left:12345px/);
    expect(markup).toMatch(/style="[^"]*top:67890px/);
  });

  it('does not generate a per-geometry emotion class for beam position', () => {
    const render = (x: number) =>
      renderToStaticMarkup(
        createElement(Beam, {
          startScreen: { x, y: 0 },
          endScreen: { x: x + 200, y: 0 },
          power: 5,
          isConnected: true,
          cellStride: 50,
        }),
      );

    const emotionClasses = (markup: string) =>
      new Set((markup.match(/css-[a-z0-9]+/g) ?? []).filter((c) => !c.includes('Mui')));

    // Two beams at different positions must not mint different emotion classes
    // for their geometry. If they do, every distinct beam grows the injected
    // stylesheet without bound.
    const a = emotionClasses(render(100));
    const b = emotionClasses(render(900));
    expect([...b].filter((c) => !a.has(c))).toEqual([]);
  });
});
