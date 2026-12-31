import Prando from 'prando';
import { expeditionDirectionPoint, ExpeditionPoint } from '../../types/expedition';

//helper function to decide which direction each walk step takes
export function getRandomCardinalDirection(rng: Prando): string {
  const direction = Object.keys(expeditionDirectionPoint);
  const randomKey = direction[rng.nextInt(0, direction.length - 1)];
  return randomKey;
}

//randomly move around coordinates based on passed starting point and how far
export function randomWalk(startPosition: ExpeditionPoint, distance: number, rng: Prando) {
  const point = new Set<ExpeditionPoint>();

  let previousPosition = startPosition;
  for (let i = 0; i <= distance; i++) {
    let chosenDirection = getRandomCardinalDirection(rng);
    let newPositionX = previousPosition.x + expeditionDirectionPoint[chosenDirection].x * 2;
    let newPoisitionY = previousPosition.y + expeditionDirectionPoint[chosenDirection].y * 2;

    previousPosition = { x: newPositionX, y: newPoisitionY };

    if (i == distance) {
      point.add(previousPosition);
    }
  }

  return point;
}
