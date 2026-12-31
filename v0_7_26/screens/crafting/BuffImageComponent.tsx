import { Box, Typography } from '@mui/material';
import { isEqual } from 'lodash';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { ReactReduxContext, useDispatch } from 'react-redux';
import { useAnimSfx } from '../../components/audio/useAnimSfx';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { CraftingBuffTooltip } from '../../components/tooltip/CraftingBuffTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import type { RootState } from '../../store';
import { clearBuffAnimations } from '../../store/slices/crafting/craftingSlice';
import { CraftingBuff } from '../../types/craftingBuff';
import AnimatedPath from './AnimatedPath';
import { BindPoint } from './bindPoint';
import { CraftingBuffIconSegments } from './CraftingBuffIconSegments';

interface BuffImageComponentProps {
  size: string;
  buff: CraftingBuff;
  getPosition: (bindPoint: BindPoint) => DOMRect | undefined;
}

const BuffImageComponent: React.FC<BuffImageComponentProps> = ({ size, buff, getPosition }) => {
  const dispatch = useDispatch();

  const reduxContext = useContext(ReactReduxContext);

  const [bump, setBump] = useState(false);
  const [buffAnim, setBuffAnim] = useState(false);
  const [stabilityupAnim, setStabilityupAnim] = useState(false);
  const [_stabilitydownAnim, setStabilitydownAnim] = useState(false);
  const [perfectionAnim, setPerfectionAnim] = useState(false);
  const [completionAnim, setCompletionAnim] = useState(false);
  const [poolAnim, setPoolAnim] = useState(false);

  const playSfx = usePlaySfx();
  useAnimSfx('Fuse', completionAnim, playSfx);
  useAnimSfx('Refine', perfectionAnim, playSfx);
  useAnimSfx('Stabilize', stabilityupAnim, playSfx);
  useAnimSfx('Buff', buffAnim, playSfx);
  useAnimSfx('Pool', poolAnim, playSfx);

  useEffect(() => {
    const split = buff.animations ?? [];

    if (split.includes('bump')) {
      setBump(true);
      setTimeout(() => setBump(false), 250);
    }

    if (split.includes('buff')) {
      setBuffAnim(true);
      setTimeout(() => setBuffAnim(false), 250);
    }

    if (split.includes('stabilityup')) {
      setStabilityupAnim(true);
      setTimeout(() => setStabilityupAnim(false), 500);
    }

    if (split.includes('stabilitydown')) {
      setStabilitydownAnim(true);
      setTimeout(() => setStabilitydownAnim(false), 250);
    }

    if (split.includes('perfection')) {
      setPerfectionAnim(true);
      setTimeout(() => setPerfectionAnim(false), 500);
    }

    if (split.includes('completion')) {
      setCompletionAnim(true);
      setTimeout(() => setCompletionAnim(false), 500);
    }

    if (split.includes('pool')) {
      setPoolAnim(true);
      setTimeout(() => setPoolAnim(false), 500);
    }

    if (split.length > 0) {
      dispatch(clearBuffAnimations(buff.name));
    }
  }, [buff.animations?.join(',') ?? '']);

  const divRef = useRef<HTMLElement | null>(null);

  const stacks = buff.stacks;
  const image = buff.icon;
  const baseScaling = buff.baseScaling ?? 1;
  const stacksScaling = buff.stacksScaling ?? 0;

  // Cap the icon size at 1.0 so a buff with high stacks cannot paint over
  // neighbouring buff icons in the same flex row. Stacking is still visible
  // (the icon grows from 0.6 up to 1.0 as stacks increase) and the stack-count
  // badge continues to communicate the precise value.
  const scale = Math.min(baseScaling + stacks * stacksScaling, 1.5);

  return (
    <>
      <GameTooltip
        provider={() => {
          const state = reduxContext?.store.getState() as RootState;

          return (
            <CraftingBuffTooltip
              buff={buff}
              entity={state.crafting.player!}
              recipe={state.crafting.recipeStats!}
              progressState={state.crafting.progressState!}
            />
          );
        }}
      >
        <Box
          style={{
            width: size,
            height: size,
          }}
          sx={{
            position: 'relative',
            pointerEvents: 'all',
          }}
        >
          <Box
            style={{
              animation: bump ? `buffBump 150ms` : undefined,
            }}
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',

              '@keyframes buffBump': {
                '0%, 100%': {
                  transform: 'translate3d(0px, 0px, 0)',
                },
                '50%': {
                  transform: 'translate3d(10px, 0px, 0)',
                },
              },
            }}
          >
            {stacks > 0 && (
              <>
                <Box
                  sx={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    top: '200px',
                    transformOrigin: 'bottom center',
                    transform: 'rotate3d(0,0,1,0turn) translate3d(0, -200px, 0)',
                    animation: '250ms enterRotate',

                    '@keyframes enterRotate': {
                      '0%': {
                        opacity: 0,
                        transform: 'rotate3d(0,0,1,-0.25turn) translate3d(0, -200px, 0)',
                      },
                      '100%': {
                        opacity: 1,
                        transform: 'rotate3d(0,0,1,0turn) translate3d(0, -200px, 0)',
                      },
                    },
                  }}
                >
                  <Box
                    ref={divRef}
                    component="img"
                    src={image}
                    style={{
                      transform: `scale3d(${scale},${scale},1)`,
                    }}
                    sx={{
                      width: '100%',
                      height: '100%',
                      transition: '250ms transform',
                    }}
                  />
                  <CraftingBuffIconSegments buff={buff} scale={scale} />
                </Box>
                <Box
                  sx={{
                    position: 'absolute',
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    bottom: '5px',
                    right: '5px',
                    background: 'rgb(25,25,25)',
                    border: '2px outset gold',
                    borderRadius: '50%',
                  }}
                >
                  <Typography sx={{ color: 'white', textAlign: 'center' }}>{stacks}</Typography>
                </Box>
              </>
            )}
            {stacks === 0 && (
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  top: '200px',
                  transformOrigin: 'bottom center',
                  transform: 'rotate3d(0,0,1,0.25turn) translate3d(0, -200px, 0)',
                  opacity: 0,
                  animation: '250ms exitRotate',

                  '@keyframes exitRotate': {
                    '0%': {
                      opacity: 1,
                      transform: 'rotate3d(0,0,1,0turn) translate3d(0, -200px, 0)',
                    },
                    '100%': {
                      opacity: 0,
                      transform: 'rotate3d(0,0,1,0.25turn) translate3d(0, -200px, 0)',
                    },
                  },
                }}
              >
                <Box
                  ref={divRef}
                  component="img"
                  src={image}
                  style={{
                    transform: `scale3d(${scale},${scale},1)`,
                  }}
                  sx={{
                    width: '100%',
                    height: '100%',
                    transition: '250ms transform',
                  }}
                />
                <CraftingBuffIconSegments buff={buff} scale={scale} />
              </Box>
            )}
          </Box>
        </Box>
      </GameTooltip>

      {stabilityupAnim && (
        <AnimatedPath
          source="custom"
          customSource={divRef.current?.getBoundingClientRect()}
          target="stability"
          colour="gold"
          getPosition={getPosition}
        />
      )}
      {perfectionAnim && (
        <AnimatedPath
          source="custom"
          customSource={divRef.current?.getBoundingClientRect()}
          target="perfection"
          colour="cyan"
          getPosition={getPosition}
        />
      )}
      {completionAnim && (
        <AnimatedPath
          source="custom"
          customSource={divRef.current?.getBoundingClientRect()}
          target="completion"
          colour="lime"
          getPosition={getPosition}
        />
      )}
    </>
  );
};

export function BuffComparer(
  prevProps: { buff: CraftingBuff },
  nextProps: { buff: CraftingBuff },
): boolean {
  return isEqual(prevProps.buff, nextProps.buff);
}

export default React.memo(BuffImageComponent, BuffComparer);
