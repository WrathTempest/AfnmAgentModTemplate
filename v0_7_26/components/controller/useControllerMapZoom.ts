import type { RefObject } from 'react';
import type { ReactFlowInstance } from 'reactflow';
import { useControllerActions } from './useControllerActions';
import { t } from '../../util/translation';

export function useControllerMapZoom(
  element: RefObject<HTMLElement | null>,
  getFlow: () => ReactFlowInstance<object, object> | null | undefined,
  minZoom: number,
  maxZoom: number,
) {
  useControllerActions(element, {
    scrollLabel: t('Zoom'),
    alternate: {
      label: t('Reset view'),
      run: () => {
        void getFlow()?.fitView({ duration: 0 });
      },
    },
    analog: ({ scrollY, elapsed }) => {
      const flow = getFlow();
      if (!flow || !scrollY) return false;
      const viewport = flow.getViewport();
      const zoom = Math.max(
        minZoom,
        Math.min(maxZoom, viewport.zoom * Math.exp(-scrollY * elapsed * 0.0015)),
      );
      const bounds = element.current?.getBoundingClientRect();
      const focused = element.current
        ?.querySelector<HTMLElement>('[data-controller-focus="true"]')
        ?.getBoundingClientRect();
      if (bounds && focused) {
        const x = focused.x + focused.width / 2 - bounds.x;
        const y = focused.y + focused.height / 2 - bounds.y;
        const scale = zoom / viewport.zoom;
        void flow.setViewport(
          { x: x - (x - viewport.x) * scale, y: y - (y - viewport.y) * scale, zoom },
          { duration: 0 },
        );
      } else void flow.zoomTo(zoom, { duration: 0 });
      return true;
    },
  });
}
