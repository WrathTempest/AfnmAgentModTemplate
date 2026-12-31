import { FormationPuzzleCell, FormationPuzzlePlacement } from '../types/formation';
import { formationNodesByGridSymbol } from '../data/formations/formationNodes';

const ROTATION_FROM_ARROW: Record<string, number> = { '^': 0, '>': 1, v: 2, '<': 3 };

export const parseFormationLayout = (
  layout: string,
): { cells: FormationPuzzleCell[]; prePlaced: FormationPuzzlePlacement[] } => {
  const allLines = layout.split('\n');
  let start = 0;
  let end = allLines.length;
  while (start < end && allLines[start].trim() === '') start++;
  while (end > start && allLines[end - 1].trim() === '') end--;
  const lines = allLines.slice(start, end);

  const rows = lines.map((l) =>
    l
      .trim()
      .split(/\s+/)
      .filter((t) => t.length > 0),
  );
  const width = Math.max(0, ...rows.map((r) => r.length));

  const cells: FormationPuzzleCell[] = [];
  const prePlaced: FormationPuzzlePlacement[] = [];

  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < width; x++) {
      const token = row[x];
      if (token === undefined || token === '_') continue;
      cells.push({ id: `${x}-${y}`, x, y });
      if (token === '.') continue;
      const [symbol, rotationStr] = token.split(':');
      const node = formationNodesByGridSymbol[symbol];
      if (!node) throw new Error(`Unknown formation gridSymbol '${symbol}' at (${x},${y})`);
      const rotation = rotationStr !== undefined ? (ROTATION_FROM_ARROW[rotationStr] ?? 0) : 0;
      prePlaced.push({ nodeId: node.id, x, y, rotation, locked: true });
    }
  }

  return { cells, prePlaced };
};
