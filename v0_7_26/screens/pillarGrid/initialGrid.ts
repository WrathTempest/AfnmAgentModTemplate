export const initialGrid: string[] = [];

for (let x = -2; x <= 2; x++) {
  for (let y = -2; y < 3; y++) {
    initialGrid.push(`${x}-${y}`);
  }
}
