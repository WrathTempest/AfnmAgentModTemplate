import React, {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useContext,
  useState,
} from 'react';
import { Tabs, TabsProps } from '@mui/material';
import { createPortal } from 'react-dom';
import { useTabScrolling } from '../hooks/useTabScrolling';
import { ControllerContext } from '../controller/ControllerContext';
import { ControllerGlyph } from '../controller/ControllerGlyph';
import type { ControllerTabButtons } from '../../types/controller';

interface ScrollableTabsProps extends TabsProps {
  /** Use triggers for a category row below the screen's main bumper tabs. */
  controllerButtons?: ControllerTabButtons;
}

export const ScrollableTabs: React.FC<ScrollableTabsProps> = ({
  controllerButtons = 'bumpers',
  ...props
}) => {
  const tabsRef = useTabScrolling();
  const { active } = useContext(ControllerContext);
  const [tabsRoot, setTabsRoot] = useState<HTMLDivElement | null>(null);
  const setRef = useCallback(
    (element: HTMLDivElement | null) => {
      tabsRef.current = element;
      setTabsRoot(element);
    },
    [tabsRef],
  );

  // Keep the same Tabs root in both input modes. An extra flex wrapper grows in
  // column layouts and moves the tab strip and content when controller mode starts.
  return (
    <>
      <Tabs
        ref={setRef}
        {...props}
        className={[active ? 'controller-tabs' : '', props.className].filter(Boolean).join(' ')}
        data-controller-tabs
        data-controller-tab-buttons={controllerButtons}
        onMouseDown={(event) => {
          if (active) event.preventDefault();
          props.onMouseDown?.(event);
        }}
        scrollButtons={active ? false : props.scrollButtons}
      >
        {Children.map(props.children, (child) =>
          active && isValidElement<{ tabIndex?: number }>(child)
            ? cloneElement(child, { tabIndex: -1 })
            : child,
        )}
      </Tabs>
      {active &&
        tabsRoot &&
        createPortal(
          <>
            <span className="controller-tab-prompt controller-tab-prompt-start" aria-hidden="true">
              <ControllerGlyph
                button={controllerButtons === 'triggers' ? 'leftTrigger' : 'previous'}
              />
            </span>
            <span className="controller-tab-prompt controller-tab-prompt-end" aria-hidden="true">
              <ControllerGlyph
                button={controllerButtons === 'triggers' ? 'rightTrigger' : 'next'}
              />
            </span>
          </>,
          tabsRoot,
        )}
    </>
  );
};
