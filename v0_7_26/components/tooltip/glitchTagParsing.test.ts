import { Fragment, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseTooltipLine } from './tooltipUtils';

describe('glitch tooltip tag parsing', () => {
  it('preserves ordinary tooltip tags', () => {
    const rendered = renderToStaticMarkup(
      createElement(
        Fragment,
        null,
        parseTooltipLine('Gain <name>Ancient Arrogance</name> at <num>70%</num> health.'),
      ),
    );

    expect(rendered).toContain('<span class="tooltip-name">Ancient Arrogance</span>');
    expect(rendered).toContain('<span class="tooltip-num">70%</span>');
  });

  it('renders an explicit glitch tag as its original symbols at rest', () => {
    const rendered = renderToStaticMarkup(
      createElement(Fragment, null, parseTooltipLine('<glitch>(%£*!</glitch>')),
    );

    expect(rendered).toContain('aria-label="corrupted text"');
    expect(rendered).toContain('>£</span>');
    expect(rendered).not.toContain('&lt;glitch&gt;');
  });
});
