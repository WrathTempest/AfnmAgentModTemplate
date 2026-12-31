import { useState, type ReactNode } from 'react';
import { Box } from '@mui/material';
import { FancyBorder } from './FancyBorder';
import { DialogTitleBanner } from './DialogTitleBanner';

export function LocationArtFrame({
  image,
  fallbackImage,
  title,
  footer,
  characterRail,
  children,
}: {
  image: string;
  fallbackImage: string;
  title: string;
  footer?: ReactNode;
  characterRail?: ReactNode;
  children: ReactNode;
}) {
  const [failedImage, setFailedImage] = useState<string>();
  return (
    <Box
      role="group"
      aria-label={title}
      data-testid="location-art-frame"
      data-controller-region="location-scene"
      data-controller-layout="spatial"
      sx={{
        position: 'relative',
        width: 'min(100%, calc(100cqh * 16 / 9))',
        aspectRatio: '16 / 9',
        background: '#201b15',
        pointerEvents: 'none',
      }}
    >
      <Box
        component="img"
        src={failedImage === image ? fallbackImage : image}
        fetchPriority="high"
        onError={() => setFailedImage(image)}
        alt={title}
        draggable={false}
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      <FancyBorder id="location-art" borderType="wood" title={title} />
      {children}
      {characterRail}
      {footer && (
        <DialogTitleBanner
          borderType="wood"
          width="sm"
          height={60}
          overlap={0}
          crop={82}
          sx={{
            position: 'absolute',
            // Match the flipped caps' rail centre to the bottom wooden edge.
            top: 'calc(100% - 22px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 11,
            '& > :first-child, & > :last-child': { transform: 'scaleY(-1)' },
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 3, pointerEvents: 'auto' }}>{footer}</Box>
        </DialogTitleBanner>
      )}
    </Box>
  );
}
