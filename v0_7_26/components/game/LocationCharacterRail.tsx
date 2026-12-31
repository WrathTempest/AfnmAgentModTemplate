import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Box } from '@mui/material';
import { borders } from './dialogBorders';
import { safeUrlEncode } from '../../util/safeUrlEncode';

const wood = borders.wood;
const artWidth = 60;
const capInset = 64;
const railWidth = 104;

/** Full title artwork forms a narrow spine behind the original-size portraits. */
export function LocationCharacterRail({
  count,
  children,
  side = 'left',
}: {
  count: number;
  children: ReactNode;
  side?: 'left' | 'right';
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [wrapDirection, setWrapDirection] = useState<'wrap' | 'wrap-reverse'>('wrap');

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const updateWrapDirection = () => {
      const characterList = rail.querySelector<HTMLElement>(
        '#locationCharacterList, #locationNeighbourList',
      );
      if (!characterList) return;

      const rowsPerColumn = Math.floor((characterList.clientHeight + 2) / 87);
      if (!rowsPerColumn) return;

      const columnsNeeded = Math.ceil(count / rowsPerColumn);
      const outerColumnsAvailable = Math.floor(
        Math.max(
          0,
          (side === 'left'
            ? rail.getBoundingClientRect().left
            : window.innerWidth - rail.getBoundingClientRect().right) + 11,
        ) / 87,
      );
      setWrapDirection(
        (side === 'left') === (columnsNeeded > 1 && columnsNeeded - 1 <= outerColumnsAvailable)
          ? 'wrap-reverse'
          : 'wrap',
      );
    };

    const observer = new ResizeObserver(updateWrapDirection);
    observer.observe(rail);
    window.addEventListener('resize', updateWrapDirection);
    updateWrapDirection();

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWrapDirection);
    };
  }, [count, side]);

  if (!count) return null;

  // The wooden strip sits off-centre in the cap artwork. Mirror it on the
  // right so its grain meets the frame's mirrored edge at both ends.
  const artTransform = `translate(-50%, -50%) scaleX(${side === 'right' ? -1 : 1}) rotate(-90deg)`;

  return (
    <Box
      ref={railRef}
      data-testid={side === 'left' ? 'location-character-rail' : 'location-neighbour-rail'}
      data-controller-region={side === 'left' ? 'location-characters' : 'location-neighbours'}
      data-controller-layout="spatial"
      data-controller-axis="vertical"
      sx={{
        position: 'absolute',
        [side]: wood.borderOffset + 7 - railWidth / 2,
        top: '50%',
        transform: 'translateY(-50%)',
        width: railWidth,
        height: count * 85 + Math.max(0, count - 1) * 2 + capInset * 2 + 20,
        maxHeight: 'calc(100% - 40px)',
        containerType: 'size',
        zIndex: 12,
        pointerEvents: 'none',
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: `calc(100cqh - ${capInset * 2}px)`,
          height: artWidth,
          transform: artTransform,
          backgroundImage: `url(${safeUrlEncode(wood.titleCenterImage)})`,
          backgroundRepeat: 'repeat-x',
          backgroundSize: 'auto 100%',
        }}
      />
      {[
        { image: wood.titleRightSmallImage, sourceWidth: 187, position: { top: 0 } },
        { image: wood.titleLeftSmallImage, sourceWidth: 186, position: { bottom: 0 } },
      ].map(({ image, sourceWidth, position }) => (
        <Box
          key={image}
          aria-hidden="true"
          sx={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            width: artWidth,
            height: (sourceWidth * artWidth) / 69,
            // On short rails, the inner gold panel must not cross the midpoint
            // and cover the opposite cap's scrollwork. Keep the artwork at full size.
            clipPath:
              'top' in position
                ? 'inset(0 0 max(0px, calc(100% - 50cqh)) 0)'
                : 'inset(max(0px, calc(100% - 50cqh)) 0 0 0)',
            ...position,
          }}
        >
          <Box
            component="img"
            src={image}
            alt=""
            draggable={false}
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: (sourceWidth * artWidth) / 69,
              height: artWidth,
              maxWidth: 'none',
              transform: artTransform,
            }}
          />
        </Box>
      ))}
      <Box
        sx={{
          position: 'absolute',
          inset: `${capInset}px 0`,
          overflow: 'visible',
          pointerEvents: 'auto',
          p: '10px 8px',
          '& #locationCharacterList, & #locationNeighbourList': {
            flexGrow: 0,
            height: '100%',
            width: '100%',
            flexWrap: wrapDirection,
            alignContent: 'flex-start',
            alignItems: 'center',
            marginTop: 0,
            gap: '2px',
          },
          '& #character, & #locationNeighbourList > button': { flexShrink: 0 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
