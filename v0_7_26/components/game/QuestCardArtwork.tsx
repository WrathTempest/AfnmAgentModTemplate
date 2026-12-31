import { Box } from '@mui/material';
import { itemMap } from '../../data/items/items';
import { monsters } from '../../data/monsters/monsters';
import type { EventStep } from '../../types/event';
import type { Quest } from '../../types/quest';
import hangingNotice from '../../assets/ui/questBoard/hanging-notice.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';

const getEventArtwork = (steps: EventStep[]): string | undefined => {
  for (const step of steps) {
    if (step.kind === 'combat') {
      const image =
        step.enemies[0]?.image ??
        step.enemyBuilders?.flatMap((builder) => builder.options).find((enemy) => enemy.image)
          ?.image;
      if (image) return image;
    }
    if (step.kind === 'battle') {
      const enemies = [
        ...step.setup.enemies,
        ...(step.setup.waves?.flatMap((wave) => wave.units) ?? []),
      ];
      for (const enemy of enemies) {
        const image = ('unit' in enemy ? enemy.unit : enemy).image.idle;
        if (image) return image;
      }
    }
    if (step.kind === 'crafting') {
      const recipe = itemMap[step.recipe];
      if (recipe?.kind === 'recipe') {
        // Illustrate the finished commission rather than its generic recipe scroll.
        const result = recipe.sublimeItem ?? recipe.perfectItem ?? recipe.baseItem;
        return result?.icon ?? recipe.icon;
      }
    }
  }
  for (const step of steps) {
    const branches =
      step.kind === 'choice' ? step.choices : step.kind === 'conditional' ? step.branches : [];
    for (const branch of branches) {
      const image = getEventArtwork(branch.children);
      if (image) return image;
    }
  }
  return undefined;
};

export const QuestCardArtwork = ({
  quest,
  artworkImage,
}: {
  quest?: Quest;
  artworkImage?: string;
}) => {
  const target = quest?.steps.find(
    (step) =>
      step.kind === 'kill' ||
      step.kind === 'collect' ||
      step.kind === 'sell' ||
      (step.kind === 'missionHall' && step.consume),
  );
  let image: string | undefined;
  if (target?.kind === 'kill') {
    image = monsters.find((monster) => monster.name === target.enemy)?.image;
  } else if (target?.kind === 'collect' || target?.kind === 'sell') {
    image = itemMap[target.item]?.icon;
  } else if (target?.kind === 'missionHall' && target.consume) {
    image = itemMap[target.consume.item]?.icon;
  }
  if (!image) {
    for (const step of quest?.steps ?? []) {
      if (step.kind === 'event' || step.kind === 'explorationEvent') {
        image = getEventArtwork(step.event.steps);
        if (image) break;
      }
    }
  }
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: '0 8px',
        overflow: 'hidden',
        pointerEvents: 'none',
        opacity: 0.18,
        maskImage: `url(${safeUrlEncode(hangingNotice)})`,
        maskSize: '100% 100%',
        maskRepeat: 'no-repeat',
        '& img': {
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: '80%',
          height: '70%',
          objectFit: 'contain',
          objectPosition: 'center',
          filter: 'grayscale(1) sepia(0.4) brightness(0.6) contrast(1.3)',
        },
      }}
    >
      {(artworkImage ?? image) && (
        <img src={artworkImage ?? image} alt="" loading="lazy" draggable={false} />
      )}
    </Box>
  );
};
