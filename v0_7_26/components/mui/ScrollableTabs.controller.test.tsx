// @vitest-environment jsdom
import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Tab } from '@mui/material';
import { ScrollableTabs } from './ScrollableTabs';
import { ControllerContext } from '../controller/ControllerContext';

afterEach(cleanup);

describe('controller tab strips', () => {
  it.each(['scrollable', 'fullWidth'] as const)(
    'keeps the %s layout root when input mode changes and uses the configured glyphs',
    (variant) => {
      function Tabs({ active }: { active: boolean }) {
        return (
          <ControllerContext.Provider
            value={{ ...React.useContext(ControllerContext), active, family: 'playstation' }}
          >
            <ScrollableTabs controllerButtons="triggers" value="all" variant={variant}>
              <Tab value="all" label="All" />
              <Tab value="fist" label="Fist" />
            </ScrollableTabs>
          </ControllerContext.Provider>
        );
      }
      const view = render(<Tabs active={false} />);
      const root = view.container.firstElementChild;
      view.rerender(<Tabs active />);
      expect(view.container.firstElementChild).toBe(root);
      expect(root?.classList.contains('MuiTabs-root')).toBe(true);
      expect(root?.querySelectorAll('.controller-tab-prompt').length).toBe(2);
      expect(
        [...view.container.querySelectorAll('.controller-glyph')].map((glyph) =>
          glyph.getAttribute('aria-label'),
        ),
      ).toEqual(['L2', 'R2']);
      expect(view.getAllByRole('tab').every((tab) => tab.tabIndex === -1)).toBe(true);
      view.rerender(<Tabs active={false} />);
      expect(view.container.firstElementChild).toBe(root);
      expect(root?.querySelector('.controller-tab-prompt')).toBeNull();
      expect(view.getByRole('tab', { selected: true }).tabIndex).toBe(0);
    },
  );
});
