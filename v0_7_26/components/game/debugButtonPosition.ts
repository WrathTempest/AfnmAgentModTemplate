export const combatFeedbackButtonLayout = { right: 16, bottom: 16, width: 40, height: 40 };
const combatButtonStep = combatFeedbackButtonLayout.height + 8;

export function getCombatVisibilityButtonLayout(hideBugReportButton: boolean) {
  return {
    ...combatFeedbackButtonLayout,
    bottom: combatFeedbackButtonLayout.bottom + (hideBugReportButton ? 0 : combatButtonStep),
  };
}

export function getDebugButtonPosition(isCombat: boolean, hideBugReportButton: boolean) {
  if (isCombat) {
    const visibility = getCombatVisibilityButtonLayout(hideBugReportButton);
    return { ...visibility, bottom: visibility.bottom + combatButtonStep };
  }
  return { top: hideBugReportButton ? 16 : 64, left: 16 };
}
