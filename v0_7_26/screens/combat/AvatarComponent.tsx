import { CreepingFrostCanvas } from './vfx/CreepingFrostCanvas';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import { isEqual } from 'lodash';
import { buffsEqual } from './buffsEqual';
import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useAnimSfx } from '../../components/audio/useAnimSfx';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import {
  Buff,
  ForegroundCombatImage,
  BackgroundCombatImage,
  AvatarEffectCombatImage,
} from '../../types/buff';
import { SoundEffectName } from '../../types/audio';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { AnimationQueueContext, useAnimationQueue } from './useAnimationQueue';
import { animationReplayKey } from './animationReplayKey';
import { techniquePriorities } from '../../types/technique';
import { MultiElementAttackComponent } from './MultiElementAttackComponent';
import Prando from 'prando';
import { useMobileLayout } from '../../components/hooks/useMobileLayout';
import BuffForeground from './BuffForeground';
import BuffBackground from './BuffBackground';
import { AvatarCanvas } from '../../components/game/AvatarCanvas';
import { CombatStanceVfx } from './vfx/CombatStanceVfx';
import type { Technique } from '../../types/technique';
import { GHOSTLY_EFFECTS } from './ghostlyEffect';
import type { GhostlyEffect } from '../../types/entity';
import { OrbitVfx } from './OrbitVfx';
import {
  PHASE_SHIFT_BLEND_END,
  PHASE_SHIFT_COLOUR,
  PHASE_SHIFT_SECONDS,
  PHASE_SHIFT_WHITE,
  PHASE_SHIFT_WHITEN_END,
} from './phaseShift';
import { loadVfxImage } from './vfx/vfxImages';

interface AvatarComponentProps {
  stanceTechniques?: Technique[];
  idleImage: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
    flipX?: boolean;
  };
  supportImage: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
    flipX?: boolean;
  };
  defensiveImage: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
    flipX?: boolean;
  };
  utilityImage: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
    flipX?: boolean;
  };
  aggressiveImage: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
    flipX?: boolean;
  };
  offensiveImage: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
    flipX?: boolean;
  };
  hitImage: {
    image: string;
    scale: number;
    imageOffset?: { x: number; y: number };
    flipX?: boolean;
  };
  disableBreathing?: boolean;
  phase?: number;
  dead: boolean;
  spawnRoar: SoundEffectName | undefined;
  spriteRef: React.MutableRefObject<HTMLElement | undefined>;
  left: boolean;
  overlayBuffs: Buff[];
  foregroundBuffs?: Buff[];
  backgroundBuffs?: Buff[];
  avatarEffectBuffs?: Buff[];
  dropletCount: number;
  animOffset?: number;
  animSpeedMult?: number;
  formationBuffs?: Buff[];
  alternateAnimationBase?: string[];
  // Concrete rect (main avatar's cached RAF bounds) or a lazy getter (buff
  // companion/guardian avatars, which read getBoundingClientRect only when firing).
  // Getters must be stable (useCallback) so the isEqual memo comparer below treats
  // an unchanged getter as equal (functions compare by reference).
  source: DOMRect | undefined | (() => DOMRect | undefined);
  target: DOMRect | undefined | (() => DOMRect | undefined);
  backgroundImage: string;
  // Replaces the dark blurred shadow disc the avatar stands on with a custom
  // image (e.g. a field of flowers). Sourced from the last active baseStand buff.
  baseStandImage?: { image: string; opacity?: number };
  // Scale applied to the whole avatar by an ancestor (scene normalisation). Used to keep
  // the ground shadow at its natural size by countering the ancestor scale.
  visualScale?: number;
  // Spectral tint, fading feet, and a slow warp as if the form drifts on the wind.
  ghostly?: GhostlyEffect;
  // True for party members, buff companions and buff guardians (anything that
  // renders alongside, not in place of, the root combatants). The
  // hideCombatAvatars setting only targets these so the main combatants
  // remain visible.
  isAdditional?: boolean;
}

const getSafeRoarDuration = (baseDuration: number, speedMult: number): number =>
  speedMult <= 0 ? Math.max(50, baseDuration * 0.1) : baseDuration * speedMult;

const AvatarComponent: React.FC<AvatarComponentProps> = ({
  phase,
  idleImage,
  supportImage,
  defensiveImage,
  utilityImage,
  aggressiveImage,
  offensiveImage,
  hitImage,
  disableBreathing,
  dead,
  spawnRoar,
  spriteRef,
  left,
  overlayBuffs,
  foregroundBuffs,
  backgroundBuffs,
  avatarEffectBuffs,
  dropletCount,
  animOffset,
  animSpeedMult,
  formationBuffs,
  alternateAnimationBase,
  source,
  target,
  backgroundImage,
  baseStandImage,
  visualScale,
  ghostly,
  isAdditional,
  stanceTechniques,
}) => {
  const vfxContext = useContext(VfxContext);
  const gameSettings = useContext(GameSettings);
  const vfxOff = vfxContext.quality === 'off';
  const ghostEffect = ghostly && !vfxOff ? GHOSTLY_EFFECTS[ghostly] : undefined;
  const showGhost = !!ghostEffect;
  const speedMult = useContext(CombatContext).speedMult * (animSpeedMult ?? 1);

  const isMobileLayout = useMobileLayout();

  // Last active avatarEffect buff wins (same priority rule as transformation).
  const activeAvatarEffect = useMemo(() => {
    if (!avatarEffectBuffs || avatarEffectBuffs.length === 0) return null;
    const last = avatarEffectBuffs[avatarEffectBuffs.length - 1];
    const img = last.combatImage;
    if (img && img.position === 'avatarEffect') {
      return (img as AvatarEffectCombatImage).effect;
    }
    return null;
  }, [avatarEffectBuffs]);

  const animationBase = alternateAnimationBase
    ? alternateAnimationBase
    : [left ? 'player' : 'enemy'];
  const { stillPoses } = useContext(AnimationQueueContext);

  const bump = useAnimationQueue([...animationBase, 'bump']);
  const hurt = useAnimationQueue([...animationBase, 'hurt']);
  const exhausted = useAnimationQueue([...animationBase, 'exhausted']);
  const spawn = useAnimationQueue([...animationBase, 'spawn']);
  const heal = useAnimationQueue([...animationBase, 'heal']);
  const barrier = useAnimationQueue([...animationBase, 'barrier']);
  const toxicity = useAnimationQueue([...animationBase, 'toxicity']);
  const failedTechnique = useAnimationQueue([...animationBase, 'failedTechnique']);
  const droplet = useAnimationQueue([...animationBase, 'droplet']);
  const knockback = useAnimationQueue([...animationBase, 'knockback']);
  const criticalHit = useAnimationQueue([...animationBase, 'critical']);

  const supportAnim = useAnimationQueue([...animationBase, techniquePriorities[1]]);
  const defensiveAnim = useAnimationQueue([...animationBase, techniquePriorities[2]]);
  const utilityAnim = useAnimationQueue([...animationBase, techniquePriorities[3]]);
  const aggressiveAnim = useAnimationQueue([...animationBase, techniquePriorities[4]]);
  const offensiveAnim = useAnimationQueue([...animationBase, techniquePriorities[5]]);

  const [spawnRoarAnim, setSpawnRoarAnim] = useState<boolean>(false);

  const playSfx = usePlaySfx();

  // Technique VFX own action audio. Result queues include incidental regeneration
  // and buff ticks, which must not add another spell or impact over each action.
  useAnimSfx('Death', dead, stillPoses ? () => {} : playSfx);
  useAnimSfx('SpawnImpact', spawn.length > 0, playSfx);
  useAnimSfx('TechniqueFailed', failedTechnique.length > 0, playSfx);

  // Track running animations independently
  type AnimationType = 'offensive' | 'aggressive' | 'defensive' | 'utility' | 'support' | 'hurt';
  const [runningAnims, setRunningAnims] = useState<Set<AnimationType>>(() => new Set());

  // Helper to add/remove animations from the running set
  const addAnimation = (type: AnimationType, duration: number) => {
    setRunningAnims((prev) => prev.has(type) ? prev : new Set(prev).add(type));
    setTimeout(() => {
      setRunningAnims((prev) => {
        if (!prev.has(type)) return prev;
        const next = new Set(prev);
        next.delete(type);
        return next;
      });
    }, duration * speedMult);
  };

  // Track each animation independently. Keyed on the newest queue entry id so a
  // replay only fires when a new entry arrives, not when an overlapping older
  // entry expires (see animationReplayKey).
  useEffect(() => {
    if (offensiveAnim.length) {
      addAnimation('offensive', 300);
    }
  }, [animationReplayKey(offensiveAnim)]);

  useEffect(() => {
    if (aggressiveAnim.length) {
      addAnimation('aggressive', 300);
    }
  }, [animationReplayKey(aggressiveAnim)]);

  useEffect(() => {
    if (defensiveAnim.length) {
      addAnimation('defensive', 300);
    }
  }, [animationReplayKey(defensiveAnim)]);

  useEffect(() => {
    if (utilityAnim.length) {
      addAnimation('utility', 300);
    }
  }, [animationReplayKey(utilityAnim)]);

  useEffect(() => {
    if (supportAnim.length) {
      addAnimation('support', 300);
    }
  }, [animationReplayKey(supportAnim)]);

  useEffect(() => {
    if (hurt.length) {
      addAnimation('hurt', 200);
    }
  }, [animationReplayKey(hurt)]);

  // Select the highest priority animation to display
  const getImage = () => {
    if (dead) {
      return hitImage;
    }

    // Priority order (highest to lowest)
    const poses = stillPoses ? stillPoses.get(animationBase.join('_')) : runningAnims;
    if (poses?.has('offensive')) return offensiveImage;
    if (poses?.has('aggressive')) return aggressiveImage;
    if (poses?.has('defensive')) return defensiveImage;
    if (poses?.has('utility')) return utilityImage;
    if (poses?.has('support')) return supportImage;
    if (poses?.has('hurt')) return hitImage;

    return idleImage;
  };
  const poseImage = getImage();
  const lastPose = useRef({ phase, image: poseImage });
  const roarGeneration = useRef(0);
  const [shift, setShift] = useState<{
    phase: number;
    from: AvatarComponentProps['idleImage'];
    to: AvatarComponentProps['idleImage'];
    ready: boolean;
  }>();
  useLayoutEffect(() => {
    const previous = lastPose.current;
    lastPose.current = { phase, image: poseImage };
    if (stillPoses) {
      setShift(undefined);
      roarGeneration.current++;
      setSpawnRoarAnim(false);
      return;
    }
    if (
      idleImage.image &&
      phase !== undefined &&
      previous.phase !== undefined &&
      phase > previous.phase
    ) {
      setShift({ phase, from: previous.image, to: idleImage, ready: false });
    }
  }, [phase, poseImage, idleImage, stillPoses]);
  const phaseImage = shift?.to.image;
  useEffect(() => {
    if (!phaseImage) return;
    let active = true;
    void loadVfxImage(phaseImage).then(
      () => {
        if (active) setShift((current) => current && { ...current, ready: true });
      },
      () => {
        if (active) setShift(undefined);
      },
    );
    return () => {
      active = false;
    };
  }, [phaseImage, shift?.phase]);
  const image = shift ? (shift.ready ? shift.to : shift.from) : poseImage;
  const shiftTiming = {
    duration: PHASE_SHIFT_SECONDS,
    times: [0, PHASE_SHIFT_WHITEN_END, PHASE_SHIFT_BLEND_END, 1],
  };

  // Collect all pose image URLs for GPU texture pre-loading
  const allPoseImages = useMemo(
    () => [
      ...new Set(
        [
          idleImage,
          supportImage,
          defensiveImage,
          utilityImage,
          aggressiveImage,
          offensiveImage,
          hitImage,
        ]
          .map((p) => p.image)
          .filter(Boolean),
      ),
    ],
    [
      idleImage,
      supportImage,
      defensiveImage,
      utilityImage,
      aggressiveImage,
      offensiveImage,
      hitImage,
    ],
  );

  useEffect(() => {
    if (!stillPoses && spawn.length > 0 && spawnRoar) {
      const generation = roarGeneration.current;
      setTimeout(
        () => {
          if (generation !== roarGeneration.current) return;
          setSpawnRoarAnim(true);
          setTimeout(() => setSpawnRoarAnim(false), getSafeRoarDuration(250, speedMult));
        },
        getSafeRoarDuration(400, speedMult),
      );
    }
  }, [spawn, spawnRoar, stillPoses]);

  const breathingDelay =
    bump ||
    hurt ||
    left ||
    dead ||
    spawn ||
    knockback ||
    criticalHit ||
    offensiveAnim.length > 0 ||
    aggressiveAnim.length > 0 ||
    supportAnim.length > 0 ||
    defensiveAnim.length > 0 ||
    utilityAnim.length > 0
      ? 0
      : -2.5 * speedMult - (animOffset ?? 0);
  let animation = `breathing ${4.5 + new Prando(image.image + animOffset).next(0, 1)}s ${breathingDelay}s infinite normal`;
  if (disableBreathing) {
    animation = '';
  }

  if (spawnRoarAnim) {
    animation = `spawnRoarAnim ${getSafeRoarDuration(250, speedMult)}ms normal`;
  } else if (spawn.length > 0) {
    animation = `spawn ${0.5 * speedMult}s normal forwards`;
  } else if (dead) {
    animation = `deathShake ${1 * speedMult}s infinite, deathFade 5s linear forwards`;
  } else if (criticalHit.length > 0) {
    animation = `criticalHit ${0.3 * speedMult}s normal`;
  } else if (knockback.length > 0) {
    animation = `knockback ${0.4 * speedMult}s normal`;
  } else if (hurt.length > 0) {
    animation = `hurt ${0.25 * speedMult}s normal`;
  } else if (exhausted.length > 0) {
    animation = `exhausted ${0.25 * speedMult}s normal`;
  } else if (offensiveAnim.length > 0 || aggressiveAnim.length > 0) {
    animation = `bumpTowardsEnemy ${0.25 * speedMult}s ease-out`;
  } else if (supportAnim.length > 0 || defensiveAnim.length > 0 || utilityAnim.length > 0) {
    animation = `expandPulse ${0.25 * speedMult}s ease-out`;
  }

  const createRoarLines = (angle: number) => {
    return (
      <Box
        style={{
          transform: `rotate3d(0,0,1,${angle}turn)`,
        }}
        sx={{
          position: "absolute",
          width: "20%",
          height: "5px",
          top: "45%",
          left: "15%"
        }}>
        <Box
          style={{
            animationName: 'roarLine',
            animationDuration: `${getSafeRoarDuration(250, speedMult)}ms`,
            animationTimingFunction: 'linear',
            animationFillMode: 'forwards',
          }}
          sx={{
            position: "absolute",
            width: "100%",
            height: "100%",
            background: 'white',

            '@keyframes roarLine': {
              '0%': {
                transform: 'translate3d(80%,0,0)',
                opacity: 0,
              },
              '20%': {
                opacity: 1,
              },
              '100%': {
                transform: 'translate3d(20vw,0,0)',
                opacity: 0,
              },
            }
          }} />
        <Box
          style={{
            animationName: 'roarLine',
            animationDuration: `${getSafeRoarDuration(250, speedMult)}ms`,
            animationTimingFunction: 'linear',
            animationFillMode: 'forwards',
            animationDelay: `${(-getSafeRoarDuration(250, speedMult) / 3).toFixed(0)}ms`,
          }}
          sx={{
            position: "absolute",
            width: "100%",
            height: "100%",
            background: 'white',

            '@keyframes roarLine': {
              '0%': {
                transform: 'translate3d(80%,0,0)',
                opacity: 0,
              },
              '20%': {
                opacity: 1,
              },
              '100%': {
                transform: 'translate3d(20vw,0,0)',
                opacity: 0,
              },
            }
          }} />
        <Box
          style={{
            animationName: 'roarLine',
            animationDuration: `${getSafeRoarDuration(250, speedMult)}ms`,
            animationTimingFunction: 'linear',
            animationFillMode: 'forwards',
            animationDelay: `${((-2 * getSafeRoarDuration(250, speedMult)) / 3).toFixed(0)}ms`,
          }}
          sx={{
            position: "absolute",
            width: "100%",
            height: "100%",
            background: 'white',

            '@keyframes roarLine': {
              '0%': {
                transform: 'translate3d(80%,0,0)',
                opacity: 0,
              },
              '20%': {
                opacity: 1,
              },
              '100%': {
                transform: 'translate3d(20vw,0,0)',
                opacity: 0,
              },
            }
          }} />
      </Box>
    );
  };

  if (vfxContext.accessibilityMode) {
    return null;
  }
  if (shift || stillPoses) animation = '';

  if (gameSettings.hideCombatAvatars && isAdditional) {
    return null;
  }

  return (
    <Box
      id="avatar"
      ref={spriteRef}
      aria-hidden="true"
      style={{
        transformOrigin: showGhost ? 'bottom center' : undefined,
        animation: showGhost
          ? `ghostWind ${7.5 * speedMult}s ease-in-out ${-(animOffset ?? 0) * 2}s infinite`
          : undefined,
        width: isMobileLayout ? 'calc(min(36vh, 45vw))' : '24vw',
        height: isMobileLayout ? 'calc(min(36vh, 45vw))' : '24vw',
      }}
      sx={{
        position: "relative",
        pointerEvents: 'none',

        '@keyframes ghostWind': {
          '0%, 100%': {
            transform: 'skewX(0deg) translate3d(0,0,0) scale3d(1,1,1)',
          },
          '30%': {
            transform: 'skewX(2.2deg) translate3d(4px,0,0) scale3d(1,1.015,1)',
          },
          '65%': {
            transform: 'skewX(-2deg) translate3d(-4px,0,0) scale3d(1,0.99,1)',
          },
        }
      }}>
      <Box
        style={{
          transform: visualScale && visualScale !== 1 ? `scale(${idleImage.scale})` : undefined,
          transformOrigin:
            visualScale && visualScale !== 1
              ? idleImage.scale < 1
                ? 'bottom center'
                : left
                  ? '75% 100%'
                  : '25% 100%'
              : undefined,
        }}
        sx={{
          position: "absolute",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column"
        }}>
        <Box sx={{
          flexGrow: 1
        }} />
        <Box
          id="base"
          style={{
            backgroundImage: baseStandImage
              ? `url(${safeUrlEncode(baseStandImage.image)})`
              : `url(${safeUrlEncode(backgroundImage)})`,
            backgroundSize: baseStandImage ? '50% 100%' : '200% 400%',
            filter: baseStandImage ? 'brightness(0.8) grayscale(25%)' : 'brightness(0.6)',
            opacity: baseStandImage ? (baseStandImage.opacity ?? 1) : undefined,
          }}
          sx={{
            width: "100%",
            height: "25%",
            mb: "-25px",
            backgroundPosition: 'center bottom',
            borderRadius: '50%',
            transform: 'scaleY(0.6)',
            borderBottom: '12px solid rgba(0,0,0,0.8)',
            boxShadow: 'inset 0 -10px 20px rgba(0, 0, 0, 0.3)'
          }} />
      </Box>
      <Box
        style={{
          transform: left
            ? `${image.imageOffset ? `translate3d(${image.imageOffset.x}px,${image.imageOffset.y}px,0px)` : ''}`
            : `scale3d(-1,1,1) ${image.imageOffset ? `translate3d(${image.imageOffset.x}px,${image.imageOffset.y}px,0px)` : ''}`,
        }}
        sx={{
          display: "flex",
          position: "absolute",
          width: "100%",
          height: "100%"
        }}>
        <Box
          style={{
            transform: `scale3d(${image.scale},${image.scale},1)`,
            transformOrigin: image.scale < 1 ? 'bottom center' : '75% 100%',
            ...(ghostEffect
              ? {
                  opacity: ghostEffect.opacity,
                  filter: ghostEffect.filter,
                }
              : {}),
          }}
          sx={{
            flexGrow: 1,
            p: 2,
            position: "relative"
          }}>
          {!vfxOff && <OrbitVfx droplets={dropletCount} formationBuffs={formationBuffs} />}
          <Box
            style={cssVariableStyle({
              // Dissolve the lower body into nothing so the form has no solid
              // footing. Applied to the character box (not its parent) so the
              // floating formation/droplet VFX, which overflow well past this
              // box, aren't clipped to it by the mask.
              ...(ghostEffect
                ? {
                    maskImage: ghostEffect.maskImage,
                  }
                : {}),
              '--afnm-avatarcomponent-21-0': `translate3d(${left ? '25px' : '-25px'}, -8px, 0) rotate3d(0,0,1,${left ? '-3deg' : '3deg'}) scale3d(0.95,1.05,1)`,
              '--afnm-avatarcomponent-21-1': `translate3d(${left ? '15px' : '-15px'}, -3px, 0) rotate3d(0,0,1,${left ? '-1deg' : '1deg'}) scale3d(0.98,1.02,1)`,
              animation: animation,
            })}
            sx={{
              width: "100%",
              height: "100%",
              position: "relative",
              zIndex: 2,
              transformOrigin: 'bottom center',

              '@keyframes exhausted': {
                '0%, 100%': {
                  transform: 'rotate3d(0,0,1,0deg) scale3d(1,1,1)',
                },
                '50%': {
                  transform: 'rotate3d(0,0,1,1deg) scale3d(0.95,0.95,1)',
                },
              },

              '@keyframes hurt': {
                '0%': {
                  transform: 'rotate3d(0,0,1,0deg) translate3d(0, 0, 0)',
                },
                '50%': {
                  transform: 'rotate3d(0,0,1,-6deg)  translate3d(-15px, 6px, 0)',
                },
                '100%': {
                  transform: 'rotate3d(0,0,1,0deg)  translate3d(0, 0, 0)',
                },
              },

              '@keyframes knockback': {
                '0%': {
                  transform: 'translate3d(0, 0, 0) rotate3d(0,0,1,0deg) scale3d(1,1,1)',
                },
                '20%': {
                  transform: 'var(--afnm-avatarcomponent-21-0)',
                },
                '50%': {
                  transform: 'var(--afnm-avatarcomponent-21-1)',
                },
                '80%': {
                  transform: 'translate3d(0, 0, 0) rotate3d(0,0,1,0deg) scale3d(1.02,0.98,1)',
                },
                '100%': {
                  transform: 'translate3d(0, 0, 0) rotate3d(0,0,1,0deg) scale3d(1,1,1)',
                },
              },

              '@keyframes criticalHit': {
                '0%': {
                  transform: 'scale3d(1,1,1) rotate3d(0,0,1,0deg)',
                },
                '25%': {
                  transform: 'scale3d(1.15,0.85,1) rotate3d(0,0,1,2deg)',
                },
                '50%': {
                  transform: 'scale3d(0.95,1.15,1) rotate3d(0,0,1,-1deg)',
                },
                '75%': {
                  transform: 'scale3d(1.05,0.95,1) rotate3d(0,0,1,0.5deg)',
                },
                '100%': {
                  transform: 'scale3d(1,1,1) rotate3d(0,0,1,0deg)',
                },
              },

              '@keyframes breathing': {
                '0%': {
                  transform: 'scale3d(1,1,1)',
                },
                '25%': {
                  transform: 'scale3d(1.01,1.01,1)',
                },
                '30%': {
                  transform: 'scale3d(1.01,1.01,1)',
                },
                '60%': {
                  transform: 'scale3d(1,1,1)',
                },
                '100%': {
                  transform: 'scale3d(1,1,1)',
                },
              },

              '@keyframes deathFade': {
                '0%': {
                  opacity: 1,
                  filter: 'blur(0px)',
                },
                '100%': {
                  opacity: 0,
                  filter: 'blur(50px)',
                },
              },

              '@keyframes deathShake': {
                '0%': {
                  transform: 'translate3d(1px, 1px, 0) rotate3d(0,0,1,0deg);',
                },
                '10%': {
                  transform: 'translate3d(-1px, -2px, 0) rotate3d(0,0,1,-1deg);',
                },
                '20%': {
                  transform: 'translate3d(-3px, 0px, 0) rotate3d(0,0,1,1deg);',
                },
                '30%': {
                  transform: 'translate3d(3px, 2px, 0) rotate3d(0,0,1,0deg);',
                },
                '40%': {
                  transform: 'translate3d(1px, -1px, 0) rotate3d(0,0,1,1deg);',
                },
                '50%': {
                  transform: 'translate3d(-1px, 2px, 0) rotate3d(0,0,1,-1deg);',
                },
                '60%': {
                  transform: 'translate3d(-3px, 1px, 0) rotate3d(0,0,1,0deg);',
                },
                '70%': {
                  transform: 'translate3d(3px, 1px, 0) rotate3d(0,0,1,-1deg);',
                },
                '80%': {
                  transform: 'translate3d(-1px, -1px, 0) rotate3d(0,0,1,1deg);',
                },
                '90%': {
                  transform: 'translate3d(1px, 2px, 0) rotate3d(0,0,1,0deg);',
                },
                '100%': {
                  transform: 'translate3d(1px, -2px, 0) rotate3d(0,0,1,-1deg);',
                },
              },

              '@keyframes spawn': {
                '0%': {
                  transform: 'translate3d(-25vw, -25vh, 0) rotate3d(0,0,1,-0.2turn)',
                },
                '60%': {
                  transform: 'rotate3d(0,0,1,0turn) translate3d(0, 0, 0) scale3d(1,1,1)',
                },
                '80%': {
                  transform: 'scale3d(1,0.8,1)',
                },
                '100%': {
                  transform: 'scale3d(1,1,1)',
                },
              },

              '@keyframes spawnRoarAnim': {
                '0%, 100%': {
                  transform: 'scale3d(1,1,1)',
                },
                '10%, 30%': {
                  transform: 'scale3d(1.1,1.1,1)',
                },
              },

              '@keyframes bumpTowardsEnemy': {
                '0%': {
                  transform: 'translate3d(0, 0, 0) scale3d(1,1,1)',
                },
                '15%': {
                  transform: `translate3d(20px, 0, 0) scale3d(1.08,0.98,1)`,
                },
                '100%': {
                  transform: 'translate3d(0, 0, 0) scale3d(1,1,1)',
                },
              },

              '@keyframes expandPulse': {
                '0%': {
                  transform: 'scale3d(1,1,1)',
                },
                '30%': {
                  transform: 'scale3d(1.1,1.1,1)',
                },
                '100%': {
                  transform: 'scale3d(1,1,1)',
                },
              }
            }}>
            {/* Background buffs - behind character */}
            {vfxContext.quality !== 'low' && !vfxOff && backgroundBuffs && (
              <>
                {backgroundBuffs.map((e) => (
                  <BuffBackground
                    key={e.uniqueId ?? e.name}
                    buffName={e.name}
                    stacks={e.stacks}
                    combatImage={e.combatImage as BackgroundCombatImage}
                    needsFlip={!left}
                  />
                ))}
              </>
            )}
            {/* Character image: WebGL shader crossfade, or a static image when vfx is off */}
            {!dead && stanceTechniques && (
              <CombatStanceVfx techniques={stanceTechniques} image={image.image} anchorImage={idleImage.image} front={false} identity={animationBase.join('_')} />
            )}
            <AvatarCanvas
              currentImage={poseImage.image}
              allImages={allPoseImages}
              fadeDurationMs={stillPoses ? 0 : 300 * speedMult}
              effect={activeAvatarEffect}
              staticImage={vfxOff}
              canvasStyle={{
                ...(shift ? { opacity: 0 } : {}),
                ...(image.flipX ? { transform: 'scaleX(-1)' } : {}),
              }}
            />
            {shift && (
              <div style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
                <motion.img
                  key={`old:${shift.phase}`}
                  src={shift.from.image}
                  alt=""
                  initial={false}
                  animate={
                    shift.ready
                      ? {
                          opacity: [1, 1, 0, 0],
                          filter: [
                            PHASE_SHIFT_COLOUR,
                            PHASE_SHIFT_WHITE,
                            PHASE_SHIFT_WHITE,
                            PHASE_SHIFT_WHITE,
                          ],
                        }
                      : { opacity: 1, filter: PHASE_SHIFT_COLOUR }
                  }
                  transition={{ ...shiftTiming, ease: 'linear' }}
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    left: 0,
                    top: 0,
                    transform: `translate(${((shift.from.imageOffset?.x ?? 0) - (image.imageOffset?.x ?? 0)) / image.scale}px, ${((shift.from.imageOffset?.y ?? 0) - (image.imageOffset?.y ?? 0)) / image.scale}px) scale(${shift.from.scale / image.scale}) scaleX(${shift.from.flipX ? -1 : 1})`,
                    transformOrigin: image.scale < 1 ? 'bottom center' : '75% 100%',
                  }}
                />
                {shift.ready && (
                  <motion.img
                    key={`new:${shift.phase}`}
                    src={shift.to.image}
                    alt=""
                    initial={{ opacity: 0, filter: PHASE_SHIFT_WHITE }}
                    animate={{
                      opacity: [0, 0, 1, 1],
                      filter: [
                        PHASE_SHIFT_WHITE,
                        PHASE_SHIFT_WHITE,
                        PHASE_SHIFT_WHITE,
                        PHASE_SHIFT_COLOUR,
                      ],
                    }}
                    transition={{ ...shiftTiming, ease: 'linear' }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      mixBlendMode: 'plus-lighter',
                      transform: `scaleX(${shift.to.flipX ? -1 : 1})`,
                    }}
                    onAnimationComplete={() =>
                      setShift((current) => (current?.phase === shift.phase ? undefined : current))
                    }
                  />
                )}
              </div>
            )}
            {!dead && stanceTechniques && (
              <CombatStanceVfx techniques={stanceTechniques} image={image.image} anchorImage={idleImage.image} front identity={animationBase.join('_')} />
            )}
            {/* Spectral cast, painted onto the silhouette and fading toward
                the feet so the colour rides the same dissolve as the body. */}
            {ghostEffect && (
              <Box
                style={{
                  maskImage: `url(${safeUrlEncode(image.image)})`,
                }}
                sx={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  maskRepeat: 'no-repeat',
                  maskSize: 'contain',
                  maskPosition: 'center',
                  containerType: 'size',
                  pointerEvents: 'none'
                }}>
                <Box
                  sx={{
                    flexGrow: 1,

                    background: ghostEffect.tint,

                    mixBlendMode: 'screen'
                  }} />
              </Box>
            )}
            {!vfxOff && (
              <>
                {overlayBuffs.map((e) => {
                  const combatImage = e.combatImage;
                  if (combatImage?.position !== 'overlay') return null;
                  if (vfxContext.quality === 'low' && !combatImage.onOpponent) return null;
                  if (combatImage.effect === 'creepingFrost')
                    return <CreepingFrostCanvas key={e.uniqueId ?? e.name} portrait={image.image} stacks={e.stacks} />;
                  const size = Math.floor(
                    ((combatImage.baseScale ?? 1) + (combatImage.stacksScale ?? 0) * e.stacks) *
                      100,
                  );

                  return (
                    <Box
                      key={e.name}
                      style={{
                        maskImage: `url(${safeUrlEncode(image.image)})`,
                      }}
                      sx={{
                        position: "absolute",
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        maskRepeat: 'no-repeat',
                        maskSize: 'contain',
                        maskPosition: 'center',
                        containerType: 'size'
                      }}>
                      <Box
                        id="overlay"
                        style={cssVariableStyle({
                          backgroundImage: `url(${safeUrlEncode(combatImage.image)})`,
                          backgroundSize: combatImage.scroll ? `${size}%` : 'contain',
                          backgroundRepeat: combatImage.scroll ? 'repeat' : 'no-repeat',
                          backgroundPosition: combatImage.scroll ? undefined : 'center',
                          opacity:
                            e.stacks === 0
                              ? 0
                              : (combatImage.baseOpacity ?? 0) +
                                (combatImage.stacksOpacity ?? 0.3) * e.stacks,
                          transition: `${0.5 * speedMult}s opacity, ${0.5 * speedMult}s backgroundSize`,
                          animation: (combatImage.scroll
                            ? `${combatImage.scroll.direction === 'down' ? 'scrollDown' : 'scrollUp'}${size} ${Math.max(
                                100,
                                combatImage.scroll.duration -
                                  (combatImage.scroll.stacksSpeedUp ?? 0) * e.stacks,
                              )}ms linear infinite`
                            : undefined
                          )
                            ?.replaceAll(
                              `@keyframes scrollDown${size}`.slice(11),
                              'afnm-avatarcomponent-27-animation-0',
                            )
                            ?.replaceAll(
                              `@keyframes scrollUp${size}`.slice(11),
                              'afnm-avatarcomponent-27-animation-1',
                            ),
                          '--afnm-finish-avatarcomponent-27-7': `translate3d(0,-${size / 2}%,0)`,
                          '--afnm-finish-avatarcomponent-27-8': `translate3d(0,-${size / 2}%,0)`,
                          height: combatImage.scroll ? `400%` : '100%',
                        })}
                        sx={{
                          width: "100%",

                          '@keyframes afnm-avatarcomponent-27-animation-0': {
                            '0%': {
                              transform: 'var(--afnm-finish-avatarcomponent-27-7)',
                            },
                            '100%': {
                              transform: `translate3d(0,0,0)`,
                            },
                          },

                          '@keyframes afnm-avatarcomponent-27-animation-1': {
                            '0%': {
                              transform: `translate3d(0,0,0)`,
                            },
                            '100%': {
                              transform: 'var(--afnm-finish-avatarcomponent-27-8)',
                            },
                          }
                        }} />
                    </Box>
                  );
                })}
              </>
            )}
            {/* Foreground buffs - in front of character */}
            {vfxContext.quality !== 'low' && !vfxOff && foregroundBuffs && (
              <>
                {foregroundBuffs.map((e) => (
                  <BuffForeground
                    key={e.uniqueId ?? e.name}
                    buffName={e.name}
                    stacks={e.stacks}
                    combatImage={e.combatImage as ForegroundCombatImage}
                    needsFlip={!left}
                  />
                ))}
              </>
            )}
            {vfxContext.quality === 'high' && (
              <>
                {hurt.map((e) => (
                  <Box
                    key={e.id}
                    id="hurtOverlay"
                    style={{
                      maskImage: `url(${safeUrlEncode(image.image)})`,
                    }}
                    sx={{
                      position: "absolute",
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      maskRepeat: 'no-repeat',
                      maskSize: 'contain',
                      maskPosition: 'center',
                      containerType: 'size'
                    }}>
                    <Box
                      style={{
                        animation: `hurtFlash ${250 * speedMult}ms`,
                      }}
                      sx={{
                        flexGrow: 1,
                        background: 'red',
                        opacity: 0,

                        '@keyframes hurtFlash': {
                          '0%, 100%': {
                            opacity: 0,
                          },
                          '50%': {
                            opacity: 0.4,
                          },
                        }
                      }}></Box>
                  </Box>
                ))}
                {heal.map((e) => (
                  <Box
                    key={e.id}
                    style={{
                      maskImage: `url(${safeUrlEncode(image.image)})`,
                    }}
                    sx={{
                      position: "absolute",
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      maskRepeat: 'no-repeat',
                      maskSize: 'contain',
                      maskPosition: 'center',
                      containerType: 'size'
                    }}>
                    <Box
                      style={{
                        animation: `healFlash ${250 * speedMult}ms`,
                      }}
                      sx={{
                        flexGrow: 1,
                        background: 'lime',
                        opacity: 0,

                        '@keyframes healFlash': {
                          '0%, 100%': {
                            opacity: 0,
                          },
                          '50%': {
                            opacity: 0.4,
                          },
                        }
                      }}></Box>
                  </Box>
                ))}
                {barrier.map((e) => (
                  <Box
                    key={e.id}
                    style={{
                      maskImage: `url(${safeUrlEncode(image.image)})`,
                    }}
                    sx={{
                      position: "absolute",
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      maskRepeat: 'no-repeat',
                      maskSize: 'contain',
                      maskPosition: 'center',
                      containerType: 'size'
                    }}>
                    <Box
                      style={{
                        animation: `barrierFlash ${250 * speedMult}ms`,
                      }}
                      sx={{
                        flexGrow: 1,
                        background: 'cyan',
                        opacity: 0,

                        '@keyframes barrierFlash': {
                          '0%, 100%': {
                            opacity: 0,
                          },
                          '50%': {
                            opacity: 0.4,
                          },
                        }
                      }}></Box>
                  </Box>
                ))}
                {toxicity.map((e) => (
                  <Box
                    key={e.id}
                    style={{
                      maskImage: `url(${safeUrlEncode(image.image)})`,
                    }}
                    sx={{
                      position: "absolute",
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      maskRepeat: 'no-repeat',
                      maskSize: 'contain',
                      maskPosition: 'center',
                      containerType: 'size'
                    }}>
                    <Box
                      style={{
                        animation: `toxicityFlash ${250 * speedMult}ms`,
                      }}
                      sx={{
                        flexGrow: 1,
                        background: '#0c9c2e',
                        opacity: 0,

                        '@keyframes toxicityFlash': {
                          '0%, 100%': {
                            opacity: 0,
                          },
                          '50%': {
                            opacity: 0.4,
                          },
                        }
                      }}></Box>
                  </Box>
                ))}
                {droplet.map((e) => (
                  <Box
                    key={e.id}
                    style={{
                      maskImage: `url(${safeUrlEncode(image.image)})`,
                      animation: `avatarDroplet ${250 * speedMult}ms`,
                    }}
                    sx={{
                      position: "absolute",
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      maskRepeat: 'no-repeat',
                      maskSize: 'contain',
                      maskPosition: 'center',
                      containerType: 'size',
                      transformOrigin: 'bottom center',

                      '@keyframes avatarDroplet': {
                        '0%': {
                          transform: 'scale3d(1,1,1)',
                          opacity: 1,
                        },
                        '100%': {
                          transform: 'scale3d(1.4,1.1,1)',
                          opacity: 0,
                        },
                      }
                    }}>
                    <Box
                      style={{
                        animation: `dropletFlash ${250 * speedMult}ms`,
                      }}
                      sx={{
                        flexGrow: 1,
                        background: '#ffef9c',
                        opacity: 0,

                        '@keyframes dropletFlash': {
                          '0%, 100%': {
                            opacity: 0,
                          },
                          '50%': {
                            opacity: 1,
                          },
                        }
                      }}></Box>
                  </Box>
                ))}
              </>
            )}
          </Box>
        </Box>
      </Box>
      {spawnRoarAnim && (
        <Box
          sx={{
            '@keyframes roarFade': {
              '0%, 100%': {
                opacity: 0,
              },
              '20%, 80%': {
                opacity: 0.25,
              },
            },
          }}
          style={{
            animation: `${getSafeRoarDuration(250, speedMult)}ms roarFade linear forwards`,
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: "45%",
              left: "15%",
              width: "30%",
              height: "30%",
              transform: 'translate3d(-15%, -50%,0)'
            }}>
            <Box
              style={{
                animationName: 'roarCircle',
                animationDuration: `${getSafeRoarDuration(250, speedMult)}ms`,
                animationTimingFunction: 'linear',
                animationFillMode: 'forwards',
              }}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                border: '5px solid white',
                borderRadius: '50%',

                '@keyframes roarCircle': {
                  '0%': {
                    transform: 'scale3d(0.3,0.3,1)',
                    opacity: 0,
                  },
                  '30%, 70%': {
                    opacity: 1,
                  },
                  '100%': {
                    transform: 'scale3d(3,3,1)',
                    opacity: 0,
                  },
                }
              }} />
            <Box
              style={{
                animationName: 'roarCircle',
                animationDuration: `${getSafeRoarDuration(250, speedMult)}ms`,
                animationTimingFunction: 'linear',
                animationFillMode: 'forwards',
                animationDelay: `${(-getSafeRoarDuration(250, speedMult) / 3).toFixed(0)}ms`,
              }}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                border: '8px solid white',
                borderRadius: '50%',

                '@keyframes roarCircle': {
                  '0%': {
                    transform: 'scale3d(0.3,0.3,1)',
                    opacity: 0,
                  },
                  '30%, 70%': {
                    opacity: 1,
                  },
                  '100%': {
                    transform: 'scale3d(3,3,1)',
                    opacity: 0,
                  },
                }
              }} />
            <Box
              style={{
                animationName: 'roarCircle',
                animationDuration: `${getSafeRoarDuration(250, speedMult)}ms`,
                animationTimingFunction: 'linear',
                animationFillMode: 'forwards',
                animationDelay: `${((-2 * getSafeRoarDuration(250, speedMult)) / 3).toFixed(0)}ms`,
              }}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                border: '7px solid white',
                borderRadius: '50%',

                '@keyframes roarCircle': {
                  '0%': {
                    transform: 'scale3d(0.3,0.3,1)',
                    opacity: 0,
                  },
                  '30%, 70%': {
                    opacity: 1,
                  },
                  '100%': {
                    transform: 'scale3d(3,3,1)',
                    opacity: 0,
                  },
                }
              }} />
          </Box>
          {createRoarLines(0)}
          {createRoarLines(0.2)}
          {createRoarLines(0.4)}
          {createRoarLines(0.6)}
          {createRoarLines(0.8)}
        </Box>
      )}
      {source && target && (
        <MultiElementAttackComponent keyBase={animationBase} source={source} target={target} />
      )}
    </Box>
  );
};

export function AvatarComparer(
  prevProps: AvatarComponentProps,
  nextProps: AvatarComponentProps,
): boolean {
  return (
    isEqual(prevProps.alternateAnimationBase, nextProps.alternateAnimationBase) &&
    isEqual(prevProps.stanceTechniques, nextProps.stanceTechniques) &&
    isEqual(prevProps.idleImage, nextProps.idleImage) &&
    isEqual(prevProps.supportImage, nextProps.supportImage) &&
    isEqual(prevProps.defensiveImage, nextProps.defensiveImage) &&
    isEqual(prevProps.utilityImage, nextProps.utilityImage) &&
    isEqual(prevProps.aggressiveImage, nextProps.aggressiveImage) &&
    isEqual(prevProps.offensiveImage, nextProps.offensiveImage) &&
    isEqual(prevProps.hitImage, nextProps.hitImage) &&
    prevProps.phase === nextProps.phase &&
    isEqual(prevProps.dead, nextProps.dead) &&
    isEqual(prevProps.spawnRoar, nextProps.spawnRoar) &&
    isEqual(prevProps.left, nextProps.left) &&
    // buffsEqual, not isEqual: a buff carries the full CombatEntity that applied
    // it, and descending into that is what made this comparer cost seconds.
    // See BuffComparer.
    buffsEqual(prevProps.overlayBuffs, nextProps.overlayBuffs) &&
    buffsEqual(prevProps.foregroundBuffs, nextProps.foregroundBuffs) &&
    buffsEqual(prevProps.backgroundBuffs, nextProps.backgroundBuffs) &&
    buffsEqual(prevProps.avatarEffectBuffs, nextProps.avatarEffectBuffs) &&
    buffsEqual(prevProps.formationBuffs, nextProps.formationBuffs) &&
    isEqual(prevProps.source, nextProps.source) &&
    isEqual(prevProps.target, nextProps.target) &&
    isEqual(prevProps.visualScale, nextProps.visualScale) &&
    isEqual(prevProps.baseStandImage, nextProps.baseStandImage) &&
    isEqual(prevProps.ghostly, nextProps.ghostly) &&
    isEqual(prevProps.isAdditional, nextProps.isAdditional)
  );
}

export const MemoAvatarComponent = React.memo(AvatarComponent, AvatarComparer);
