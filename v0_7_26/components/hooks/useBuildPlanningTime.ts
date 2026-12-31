import { useEffect } from 'react';
import { addMetric, startMetricClock } from '../../util/playerMetrics';

type PlanningView = 'stances' | 'techniques';

// Opening the player panel from a disciple's stance editor leaves the underlying
// editor mounted. Attribute each interval to the topmost visible planning view.
const openViews: { view: PlanningView }[] = [];
let stopClock: (() => void) | undefined;

function timeTopView() {
  stopClock?.();
  const top = openViews.at(-1);
  stopClock =
    top &&
    startMetricClock((ms, at) => {
      addMetric('theorycraftingMs', ms, at);
      if (top.view === 'stances') addMetric('stanceMenuMs', ms, at);
    });
}

export function useBuildPlanningTime(view: PlanningView | undefined) {
  useEffect(() => {
    if (!view) return;
    const current = { view };
    openViews.push(current);
    timeTopView();
    return () => {
      openViews.splice(openViews.indexOf(current), 1);
      timeTopView();
    };
  }, [view]);
}
