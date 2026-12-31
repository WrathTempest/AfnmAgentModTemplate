import React, { useCallback, useContext, useMemo, useRef } from 'react';
import { Box } from '@mui/material';
import { GuardianCombatImage } from '../../types/buff';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { MemoAvatarComponent } from './AvatarComponent';
import { RenderBounds } from './RenderBounds';
import Prando from 'prando';
import { MemoMiniHpBar } from './MiniHpBar';

/** One real guardian instance backing a single shared image. */
export interface GuardianInstance {
  hp: number;
  maxHp: number;
}

interface BuffGuardianProps {
  buffName: string;
  combatImage: GuardianCombatImage;
  stacks: number;
  /** One entry per actual guardian instance sharing this image; each gets its own HP bar. */
  instances: GuardianInstance[];
  index: number;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  needsFlip: boolean;
  backgroundImage: string;
}

// Per-instance HP bar geometry. Bars stack upward above the shared guardian image.
const BAR_HEIGHT_PX = 26;
const BAR_GAP_PX = 14;

const BuffGuardian: React.FC<BuffGuardianProps> = ({
  buffName,
  combatImage,
  stacks,
  instances,
  index,
  enemyBounds,
  needsFlip,
  backgroundImage,
}) => {
  const divRef = useRef<HTMLElement | undefined>(undefined);
  const { vfxScale } = useContext(GameSettings);
  const image = combatImage.image;
  const scale = (combatImage.scale ?? 1) * vfxScale;

  const prando = new Prando(combatImage.image + index);
  const animOffset = prando.next(0, 2);
  const animSpeedMult = 0.8 + prando.next(-0.2, 0.2);

  const imageObj = useMemo(() => ({ image, scale }), [image, scale]);
  const attackImage = useMemo(() => {
    const pose = combatImage.attackImage ?? combatImage.executeImage;
    return pose ? { ...pose, scale: (pose.scale ?? combatImage.scale ?? 1) * vfxScale } : imageObj;
  }, [combatImage.attackImage, combatImage.executeImage, combatImage.scale, vfxScale, imageObj]);

  // Stable getter: reads the live rect only when an attack fires (inside the
  // avatar's attack component), and its constant reference keeps the memoised
  // avatar from re-rendering every frame.
  const getSource = useCallback(() => divRef.current?.getBoundingClientRect(), []);

  return (
    <Box
      sx={{
        position: 'relative',
      }}
    >
      {/* One HP bar per real instance, stacked upward above the shared guardian. */}
      {instances.length > 0 && (
        <Box
          style={{
            gap: `${BAR_GAP_PX}px`,
          }}
          sx={{
            position: 'absolute',
            bottom: '85%',
            left: '50%',
            width: '75%',
            transform: 'translateX(-50%)',
            zIndex: 20,
            overflow: 'visible',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {instances.map((inst, i) => (
            <Box
              key={i}
              sx={{
                height: `${BAR_HEIGHT_PX}px`,
                overflow: 'visible',
              }}
            >
              <MemoMiniHpBar hpPercent={inst.maxHp > 0 ? (inst.hp / inst.maxHp) * 100 : 0} />
            </Box>
          ))}
        </Box>
      )}
      <MemoAvatarComponent
        idleImage={imageObj}
        supportImage={attackImage}
        defensiveImage={attackImage}
        utilityImage={attackImage}
        aggressiveImage={attackImage}
        offensiveImage={attackImage}
        hitImage={imageObj}
        dead={stacks <= 0}
        spawnRoar={undefined}
        spriteRef={divRef}
        left={!needsFlip}
        overlayBuffs={[]}
        dropletCount={0}
        animOffset={animOffset}
        animSpeedMult={animSpeedMult}
        source={getSource}
        target={enemyBounds.current.technique}
        alternateAnimationBase={[needsFlip ? 'enemy' : 'player', 'buff', buffName]}
        backgroundImage={backgroundImage}
        isAdditional
      />
    </Box>
  );
};

export default React.memo(BuffGuardian);
