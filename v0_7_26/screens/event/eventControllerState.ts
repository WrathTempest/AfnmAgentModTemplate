import type { HistoryItem } from '../../types/reduxState';

/** Rewards belong to the displayed message group, never an earlier choice or page. */
export function getCurrentEventRewards(
  history: readonly HistoryItem[],
  choice: boolean,
): HistoryItem[] {
  const latest = history.at(-1);
  if (!latest || choice) return [];
  const current =
    latest.messageGroupId === undefined
      ? [latest]
      : history.filter((entry) => entry.messageGroupId === latest.messageGroupId);
  return current.filter((entry) =>
    Boolean(
      entry.items?.length ||
      entry.buff ||
      entry.destiny ||
      entry.technique ||
      entry.craftingTechnique ||
      entry.manual ||
      entry.recipe ||
      entry.auctionAbility ||
      entry.quest ||
      entry.money !== undefined ||
      entry.favour !== undefined ||
      entry.qi !== undefined ||
      entry.reputation ||
      entry.approval,
    ),
  );
}
