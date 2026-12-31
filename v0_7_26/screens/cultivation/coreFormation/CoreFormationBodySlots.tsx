import { cssVariableStyle } from '../../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';

import goldenCoreImg from '../../../assets/screens/cultivation/corePearl.png';
import { ArcLayout } from '../../../components/mui/ArcLayout';
import { GameButton } from '../../../components/mui/GameButton';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { t } from '../../../util/translation';
import { getLifeSpan } from '../../../util/getLifespan';
import { updatePlayer } from '../../../store/slices/playerSlice';
import { shatterCore } from '../../../store/slices/breakthroughSlice';
import { ShatterCoreConfirmDialog } from './ShatterCoreConfirmDialog';

const SPHERE_COUNT = 9;

/** Number of golden shards that fly outward when the core shatters. */
const SHARD_COUNT = 12;

/** Fixed outward burst vectors for each shard, evenly spread around the core
 *  with a small per-shard radius variation so the burst reads as organic. */
const SHARD_DATA = Array.from({ length: SHARD_COUNT }, (_, i) => {
  const angle = (Math.PI * 2 * i) / SHARD_COUNT;
  const radius = 95 + (i % 3) * 22;
  return { tx: Math.cos(angle) * radius, ty: Math.sin(angle) * radius };
});

/** Core shakes harder and brightens, then bursts and collapses to nothing. */
const coreShatterKeyframes = {
  '0%': {
    transform: 'translate(0px, 0px) scale(1)',
    opacity: 1,
    filter: 'brightness(1)',
  },
  '12%': {
    transform: 'translate(-3px, 2px) scale(1.02)',
    filter: 'brightness(1.6)',
  },
  '24%': {
    transform: 'translate(4px, -2px) scale(1.03)',
    filter: 'brightness(1.4)',
  },
  '36%': {
    transform: 'translate(-5px, 3px) scale(1.05)',
    filter: 'brightness(2.2)',
  },
  '48%': {
    transform: 'translate(5px, -3px) scale(1.07)',
    filter: 'brightness(2)',
  },
  '60%': {
    transform: 'translate(-4px, 2px) scale(1.12)',
    opacity: 1,
    filter: 'brightness(3)',
  },
  '72%': {
    transform: 'translate(0px, 0px) scale(1.2)',
    opacity: 0.9,
    filter: 'brightness(4.5)',
  },
  '80%': { transform: 'scale(1.3)', opacity: 0.5, filter: 'brightness(6)' },
  '100%': { transform: 'scale(0.2)', opacity: 0, filter: 'brightness(8)' },
};

/** A shard launches outward along its vector, spinning and fading. */
const shardBurstKeyframes = {
  '0%': {
    transform: 'translate(0px, 0px) scale(0.7) rotate(0deg)',
    opacity: 0,
  },
  '15%': { opacity: 1 },
  '100%': {
    transform: 'translate(var(--shard-tx), var(--shard-ty)) scale(0.1) rotate(240deg)',
    opacity: 0,
  },
};

/** A bright flash blooms at the moment the core bursts. */
const coreFlashKeyframes = {
  '0%': { transform: 'scale(0.2)', opacity: 0 },
  '40%': { transform: 'scale(1)', opacity: 0.9 },
  '100%': { transform: 'scale(2.2)', opacity: 0 },
};

export const CoreFormationBodySlots: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const numCompressions = breakthrough.coreFormation?.compressions ?? 0;

  const [confirming, setConfirming] = useState(false);
  const [shattering, setShattering] = useState(false);

  // Brightness scales the same way as the compression altar screen: full at 9,
  // then continues to brighten past 9 to surface over-compressions visually.
  const baseFill = Math.min(1, numCompressions / SPHERE_COUNT);
  const overFill = Math.max(0, Math.min(1, (numCompressions - SPHERE_COUNT) / SPHERE_COUNT));
  const coreBrightness = 1 + overFill * 1.2;
  const coreSaturation = 1 + overFill * 1.5;
  const haloOpacity = baseFill * 0.6 + overFill * 0.4;
  const sphereBrightness = 1 + overFill * 1.5;
  const sphereSaturation = 1.8 + overFill * 1.5;

  const handleShatter = () => {
    const cost = numCompressions;
    setShattering(true);
    playSfx('CrystalCrack');
    playSfx('CrystalCrackOpen', 650);

    // Commit once the burst has played out: pay the lifespan cost and wipe the
    // core. After the state update the core re-renders empty (no spheres).
    setTimeout(() => {
      const newPlayer = { ...player, socialStats: { ...player.socialStats } };
      newPlayer.socialStats.lifespan = newPlayer.socialStats.lifespan - cost;
      dispatch(updatePlayer(newPlayer));
      dispatch(shatterCore());
      setShattering(false);
    }, 1700);
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: '150px',
          height: '150px',
        }}
      >
        <Box
          style={{
            animation: shattering ? 'coreShatter 1.6s ease-in forwards' : undefined,
          }}
          sx={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '150px',
            height: '150px',
            '@keyframes coreShatter': coreShatterKeyframes,
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: '0',
              left: '0',
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              background: 'rgba(0,0,0,0.4)',
              border: '1px solid rgba(255,223,0,0.3)',
            }}
          />
          <Box
            style={{
              filter: `blur(${15 + overFill * 10}px) brightness(${coreBrightness})`,
              opacity: haloOpacity,
            }}
            sx={{
              position: 'absolute',
              top: '0',
              left: '0',
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              background: 'yellow',
            }}
          />
          <Box
            component="img"
            src={goldenCoreImg}
            style={{
              opacity: Math.min(1, baseFill + overFill * 0.5),
              filter: `brightness(${coreBrightness}) saturate(${coreSaturation})`,
            }}
            sx={{
              width: '150px',
              height: '150px',
              objectFit: 'contain',
              transform: 'translate(0px,0px)',
            }}
          />
          <ArcLayout
            radius={100}
            angleStart={-90}
            arcLength={360}
            sx={{ position: 'absolute', left: '50%', top: '50%' }}
          >
            {Array.from({ length: SPHERE_COUNT }, (_, i) => i).map((e) =>
              e < numCompressions ? (
                <Box
                  key={e}
                  component="img"
                  src={goldenCoreImg}
                  sx={{
                    width: '20px',
                    height: '20px',
                    transform: 'translate(-50%, -50%)',
                    borderRadius: '50%',
                  }}
                  style={{
                    filter: `hue-rotate(-20deg) saturate(${sphereSaturation * 100}%) brightness(${sphereBrightness})`,
                  }}
                />
              ) : (
                <Box
                  key={e}
                  sx={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.4)',
                    border: '1px solid rgba(255,223,0,0.3)',
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              ),
            )}
          </ArcLayout>

          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '700%',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'rgb(255, 241, 159)',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;',
            }}
          >
            {numCompressions}
          </Typography>
        </Box>

        {numCompressions >= 1 && !shattering && (
          <GameButton
            onClick={() => {
              playSfx('Select');
              setConfirming(true);
            }}
            sx={{
              fontSize: '90%',
              position: 'absolute',
              bottom: '-120px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '130px',
            }}
          >
            {t('Shatter Core')}
          </GameButton>
        )}

        {shattering && (
          <>
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
              }}
            >
              <Box
                sx={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  opacity: 0,
                  background:
                    'radial-gradient(circle, rgba(255,245,200,1) 0%, rgba(255,215,0,0.6) 40%, rgba(255,215,0,0) 70%)',
                  animation: 'coreFlash 1s ease-out 0.55s forwards',
                  '@keyframes coreFlash': coreFlashKeyframes,
                }}
              />
            </Box>
            {SHARD_DATA.map((shard, i) => (
              <Box
                key={i}
                sx={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none',
                }}
              >
                <Box
                  component="img"
                  src={goldenCoreImg}
                  sx={{
                    display: 'block',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    filter: 'brightness(1.6) saturate(1.5)',
                    opacity: 0,
                    animation: 'shardBurst 0.95s ease-out 0.6s forwards',
                    '@keyframes shardBurst': shardBurstKeyframes,
                  }}
                  style={cssVariableStyle({
                    '--shard-tx': `${shard.tx}px`,
                    '--shard-ty': `${shard.ty}px`,
                  })}
                />
              </Box>
            ))}
          </>
        )}
      </Box>

      {confirming && (
        <ShatterCoreConfirmDialog
          numCompressions={numCompressions}
          lifespan={getLifeSpan(player, breakthrough)}
          onConfirm={handleShatter}
          onClose={() => setConfirming(false)}
        />
      )}
    </Box>
  );
};
