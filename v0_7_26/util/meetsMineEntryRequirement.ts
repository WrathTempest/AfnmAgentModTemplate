import type { MineChamber } from '../types/mine';
import type { PerMineState } from '../types/reduxState';
import { evalExp } from './evalExpNoFloor';

export function meetsMineEntryRequirement(
  target: { key: string; chamber: MineChamber | undefined },
  mine: PerMineState,
  flags: Record<string, number>,
): boolean {
  const requirement = target.chamber?.entryRequirement;
  if (!requirement) return true;
  if ('condition' in requirement) return Boolean(evalExp(requirement.condition, flags));

  const [tileKey] = target.key.split(' ');
  const tile = mine.tiles[tileKey];
  if (!tile?.vaultId) return false;
  return requirement.requiredVaultNodes.every((id) => {
    const node = tile.chambers.find((point) => point.chamber.vaultNodeId === id);
    return node !== undefined && mine.reached.includes(`${tileKey} ${node.x},${node.y}`);
  });
}
