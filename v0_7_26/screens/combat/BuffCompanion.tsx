import React, { useCallback, useMemo, useRef } from 'react';
import { CompanionCombatImage } from '../../types/buff';
import { MemoAvatarComponent } from './AvatarComponent';
import { RenderBounds } from './RenderBounds';
import Prando from 'prando';

interface BuffCompanionProps {
  buffName: string;
  combatImage: CompanionCombatImage;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  needsFlip: boolean;
  index: number;
  stacks: number;
  backgroundImage: string;
}

export const BuffCompanion: React.FC<BuffCompanionProps> = ({
  buffName,
  combatImage,
  enemyBounds,
  needsFlip,
  index,
  stacks,
  backgroundImage,
}) => {
  const divRef = useRef<HTMLElement | undefined>(undefined);
  const image = combatImage.image;

  const prando = new Prando(combatImage.image + index);
  const animOffset = prando.next(0, 2);
  const animSpeedMult = 0.8 + prando.next(-0.2, 0.2);

  let scale = combatImage.scale ?? 1;
  if (combatImage.stacksScale) {
    scale += Math.min(stacks * combatImage.stacksScale, 4);
  }

  const imageObj = useMemo(() => ({ image, scale }), [image, scale]);
  const attackImage = useMemo(() => {
    const pose = combatImage.attackImage ?? combatImage.executeImage;
    return pose ? { ...pose, scale: pose.scale ?? scale } : imageObj;
  }, [combatImage.attackImage, combatImage.executeImage, scale, imageObj]);

  // Stable getter: reads the live rect only when an attack fires (inside the
  // avatar's attack component), and its constant reference keeps the memoised
  // avatar from re-rendering every frame.
  const getSource = useCallback(() => divRef.current?.getBoundingClientRect(), []);

  return (
    <>
      <MemoAvatarComponent
        idleImage={imageObj}
        supportImage={imageObj}
        defensiveImage={imageObj}
        utilityImage={imageObj}
        aggressiveImage={attackImage}
        offensiveImage={attackImage}
        hitImage={imageObj}
        dead={false}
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
    </>
  );
};
