import type { BattleBuff } from '../types/battleArt';
import { orbitPosition } from '../screens/combat/orbitMotion';

type OrbitingInscription = NonNullable<BattleBuff['inscription']> & {
  image: CanvasImageSource & { width: number; height: number };
  stacks: number;
  age: number;
};

/** The same icon artwork and orbit motion used by combat's formation inscriptions. */
export function drawBattleInscriptions(
  ctx: CanvasRenderingContext2D,
  time: number,
  seed: number,
  height: number,
  groups: readonly OrbitingInscription[],
  front: boolean,
): void {
  const icons = groups
    .flatMap((group) => Array.from({ length: Math.min(4, Math.ceil(group.stacks)) }, () => group))
    .slice(0, 12);
  if (!icons.length) return;
  ctx.save();
  const alpha = ctx.globalAlpha;
  for (const [index, icon] of icons.entries()) {
    const position = orbitPosition(
      {
        kind: 'formation',
        key: `${icon.icon}:${index}`,
        image: icon.icon,
        scale: 1,
        index,
        count: icons.length,
      },
      (time + seed * 0.3) * 1000,
    );
    if (position.front !== front) continue;
    const arriving = Math.max(0, 1 - icon.age / 0.5);
    const size = 25 + arriving * 6;
    const scale = size / Math.max(icon.image.width, icon.image.height);
    const width = icon.image.width * scale;
    const glyphHeight = icon.image.height * scale;
    ctx.save();
    ctx.globalAlpha = alpha * (front ? 0.95 : 0.7);
    ctx.translate(position.x * 0.15, -height * 0.47 + position.y * 0.18);
    ctx.rotate(time * 0.7 + index * 0.8);
    ctx.drawImage(icon.image, -width / 2, -glyphHeight / 2, width, glyphHeight);
    ctx.restore();
  }
  ctx.restore();
}
