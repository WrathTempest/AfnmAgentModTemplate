import { Box } from '@mui/material';
import type { ManualItem } from '../../types/item';
import { getManualArtwork, type ManualCoverKind } from '../../util/getManualArtwork';
import bloodCover from '../../assets/ui/manualPavilion/blood-cover.png';
import blossomCover from '../../assets/ui/manualPavilion/blossom-cover.png';
import fistCover from '../../assets/ui/manualPavilion/fist-cover.png';
import cloudCover from '../../assets/ui/manualPavilion/cloud-cover.png';
import weaponCover from '../../assets/ui/manualPavilion/weapon-cover.png';
import celestialCover from '../../assets/ui/manualPavilion/celestial-cover.png';
import noneCover from '../../assets/ui/manualPavilion/none-cover.png';
import shadowCover from '../../assets/ui/manualPavilion/shadow-cover.png';
import soulCover from '../../assets/ui/manualPavilion/soul-cover.png';
import formationCover from '../../assets/ui/manualPavilion/formation-cover.png';
import flameCover from '../../assets/ui/manualPavilion/flame-cover.png';
import originCover from '../../assets/ui/manualPavilion/origin-cover.png';

const covers: Record<ManualCoverKind, string> = {
  blood: bloodCover,
  blossom: blossomCover,
  fist: fistCover,
  cloud: cloudCover,
  weapon: weaponCover,
  celestial: celestialCover,
  none: noneCover,
  shadow: shadowCover,
  soul: soulCover,
  formation: formationCover,
  flame: flameCover,
  origin: originCover,
};

/** Shared artwork for catalogue covers and square inventory/tooltip icon slots. */
export const ManualArtwork = ({
  manual,
  catalogue = false,
}: {
  manual: ManualItem;
  catalogue?: boolean;
}) => {
  const { cover, artwork } = getManualArtwork(manual);
  return (
    <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Box
        sx={{
          position: 'absolute',
          top: catalogue ? 0 : '10%',
          left: catalogue ? 0 : '18%',
          width: catalogue ? '100%' : '64%',
          height: catalogue ? '100%' : '80%',
          isolation: 'isolate',
        }}
      >
        <Box
          component="img"
          src={covers[cover]}
          alt=""
          draggable={false}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: catalogue ? '11%' : '22%',
            left: catalogue ? '20%' : '18%',
            width: catalogue ? '64%' : '70%',
            aspectRatio: '1',
            borderRadius: '50%',
            padding: '0.6%',
            filter: 'grayscale(1) contrast(1.3)',
            mixBlendMode: 'screen',
            opacity: 0.55,
            background: '#666',
          }}
        >
          <Box
            component="img"
            src={artwork}
            alt=""
            loading="lazy"
            draggable={false}
            sx={{
              display: 'block',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              objectFit: 'cover',
              background: '#000',
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};
