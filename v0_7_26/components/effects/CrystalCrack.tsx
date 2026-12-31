import { Avatar, Box } from '@mui/material';
import { useContext, useEffect } from 'react';
import Crack from '../../assets/crack1.svg?react';
import { TechniqueCrystalItem } from '../../types/item';
import { usePlaySfx } from '../audio/usePlaySfx';
import { Technique } from '../../types';
import type { BattleArt } from '../../types/battleArt';
import { getBattleArtImage } from '../../screens/battles/battleArtImages';
import { battleArtSlotColours } from '../../screens/battles/battleArtFrames';
import { getTechniqueBackgroundGradient } from '../../util/getTechniqueBackgroundGradient';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { GameSettings } from '../contexts/gameSettings/gameSettingsContext';

type CrystalCrackProps = { crystal: TechniqueCrystalItem } & (
  { technique: Technique; battleArt?: never } | { battleArt: BattleArt; technique?: never }
);

export const CrystalCrack: React.FC<CrystalCrackProps> = (props) => {
  const playSfx = usePlaySfx();
  const { fastRewardAnimations } = useContext(GameSettings);

  const animationDuration = fastRewardAnimations ? 1000 : 3000;
  const pulseAnimationDuration = fastRewardAnimations ? 333 : 1000;

  useEffect(() => {
    playSfx('CrystalCrackBg');
    setTimeout(() => {
      playSfx('CrystalCrack');
    }, animationDuration * 0.29);
    setTimeout(() => {
      playSfx('CrystalCrack');
    }, animationDuration * 0.59);
    setTimeout(() => {
      playSfx('CrystalCrack');
    }, animationDuration * 0.89);
    setTimeout(() => {
      playSfx('CrystalCrackOpen');
    }, animationDuration * 0.9);
  }, [animationDuration]);

  const key = Date.now();

  return (
    <>
      <Box
        sx={{
          width: '100vw',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999999,
        }}
      />
      <Box
        sx={{
          width: '100vw',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          zIndex: 99999999,
        }}
      >
        <Box
          sx={{
            width: '250px',
            height: '250px',
            alignSelf: 'center',
            position: 'relative',
          }}
        >
          <Box
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
            }}
          >
            <Avatar
              src={props.battleArt ? getBattleArtImage(props.battleArt.icon) : props.technique.icon}
              sx={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                pointerEvents: 'none',
                border: `2px outset ${props.battleArt ? battleArtSlotColours[props.battleArt.type] : 'gold'}`,
                opacity: 1,
                transform: 'scale3d(0.8,0.8,1)',
                '@keyframes afnm-crystalcrack-4-animation-0': {
                  '0%,90%': {
                    opacity: 0,
                    transform: 'scale3d(0.5,0.5,1)',
                  },
                  '100%': {
                    opacity: 1,
                    transform: 'scale3d(0.8,0.8,1)',
                  },
                },
              }}
              style={{
                background: props.battleArt
                  ? 'radial-gradient(ellipse at top, #34281b, #100c08)'
                  : getTechniqueBackgroundGradient(props.technique),
                animation: `${animationDuration}ms cracktechnique${key}`.replaceAll(
                  `@keyframes cracktechnique${key}`.slice(11),
                  'afnm-crystalcrack-4-animation-0',
                ),
              }}
            />
          </Box>
          <Box
            style={{
              animation: `${animationDuration}ms crackshake${key}`.replaceAll(
                `@keyframes crackshake${key}`.slice(11),
                'afnm-crystalcrack-5-animation-0',
              ),
            }}
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              opacity: 0,

              '@keyframes afnm-crystalcrack-5-animation-0': {
                '0%': {
                  opacity: 1,
                },
                '29%': {
                  transform: 'rotate3d(0,0,1,0)',
                  opacity: 1,
                },
                '30%': {
                  transform: 'rotate3d(0,0,1,0.015turn)',
                },
                '31%': {
                  transform: 'rotate3d(0,0,1,0)',
                },
                '59%': {
                  transform: 'rotate3d(0,0,1,0)',
                },
                '60%': {
                  transform: 'rotate3d(0,0,1,-0.025turn)',
                },
                '61%': {
                  transform: 'rotate3d(0,0,1,0)',
                },
                '89%': {
                  transform: 'rotate3d(0,0,1,0)',
                },
                '90%': {
                  transform: 'rotate3d(0,0,1,0.04turn)',
                },
                '91%': {
                  transform: 'rotate3d(0,0,1,0)',
                  opacity: 1,
                },
                '93%,96%,98%': {
                  transform: 'rotate3d(0,0,1,-0.005turn)',
                },
                '94%,96%': {
                  transform: 'rotate3d(0,0,1,0.005turn)',
                },
                '93.5%,95%,99%': {
                  transform: 'rotate3d(0,0,1,0)',
                },
                '100%': {
                  opacity: 0,
                },
              },
            }}
          >
            <Box
              style={{
                animation: `${pulseAnimationDuration}ms crackpulse${key} infinite`.replaceAll(
                  `@keyframes crackpulse${key}`.slice(11),
                  'afnm-crystalcrack-6-animation-0',
                ),
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                border: '20px solid yellow',
                filter: 'blur(20px)',

                '@keyframes afnm-crystalcrack-6-animation-0': {
                  '0%': {
                    transform: 'scale3d(0,0,1)',
                    opacity: 0.5,
                  },
                  '100%': {
                    transform: 'scale3d(2.5,2.5,1)',
                    opacity: 0,
                  },
                },
              }}
            />
            <Box
              style={{
                animation: `${animationDuration}ms cracklight1${key}`.replaceAll(
                  `@keyframes cracklight1${key}`.slice(11),
                  'afnm-crystalcrack-7-animation-0',
                ),
              }}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '75px',
                height: '50vh',
                background: `linear-gradient(rgba(242, 255, 0, 0) 5%, rgba(242, 255, 0, 1) 40%, rgba(255, 255, 255, 0.6) 50%, rgba(255, 255, 255, 0) 80%)`,
                clipPath: 'polygon(33% 0, 68% 0, 100% 100%, 0% 100%)',
                transformOrigin: 'top',
                transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.01turn)',
                opacity: 0,

                '@keyframes afnm-crystalcrack-7-animation-0': {
                  '0%,29%': {
                    transform: 'scale3d(0,0,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.01turn)',
                    opacity: 1,
                  },
                  '30%,93%': {
                    transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.01turn)',
                    opacity: 1,
                  },
                  '100%': {
                    transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.01turn)',
                    opacity: 0,
                  },
                },
              }}
            />
            <Box
              style={{
                animation: `${animationDuration}ms cracklight2${key}`.replaceAll(
                  `@keyframes cracklight2${key}`.slice(11),
                  'afnm-crystalcrack-8-animation-0',
                ),
              }}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '75px',
                height: '50vh',

                background:
                  'linear-gradient(rgba(242, 255, 0, 0) 5%, rgba(242, 255, 0, 1) 40%, rgba(255, 255, 255, 0.6) 50%, rgba(255, 255, 255, 0) 80%)',

                clipPath: 'polygon(33% 0, 68% 0, 100% 100%, 0% 100%)',
                transformOrigin: 'top',
                transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.33turn)',
                opacity: 0,

                '@keyframes afnm-crystalcrack-8-animation-0': {
                  '0%,59%': {
                    transform: 'scale3d(0,0,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.33turn)',
                    opacity: 1,
                  },
                  '60%,93%': {
                    transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.33turn)',
                    opacity: 1,
                  },
                  '100%': {
                    transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.33turn)',
                    opacity: 0,
                  },
                },
              }}
            />
            <Box
              style={{
                animation: `${animationDuration}ms cracklight3${key}`.replaceAll(
                  `@keyframes cracklight3${key}`.slice(11),
                  'afnm-crystalcrack-9-animation-0',
                ),
              }}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '75px',
                height: '50vh',

                background:
                  'linear-gradient(rgba(242, 255, 0, 0) 5%, rgba(242, 255, 0, 1) 40%, rgba(255, 255, 255, 0.6) 50%, rgba(255, 255, 255, 0) 80%)',

                clipPath: 'polygon(33% 0, 68% 0, 100% 100%, 0% 100%)',
                transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.7turn)',
                transformOrigin: 'top',
                opacity: 0,

                '@keyframes afnm-crystalcrack-9-animation-0': {
                  '0%,89%': {
                    transform: 'scale3d(0,0,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.7turn)',
                    opacity: 1,
                  },
                  '90%,93%': {
                    transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.7turn)',
                    opacity: 1,
                  },
                  '100%': {
                    transform: 'scale3d(1,1,1) translate3d(-50%, 0, 0) rotate3d(0,0,1,0.7turn)',
                    opacity: 0,
                  },
                },
              }}
            />
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(props.crystal.icon)})`,
              }}
              sx={{
                width: '100%',
                height: '100%',
                backgroundSize: 'contain',
                pointerEvents: 'none',
              }}
            />
            <Box
              style={{
                maskImage: `url(${safeUrlEncode(props.crystal.icon)})`,
                animation: `${animationDuration}ms crackcrack${key} steps(1, end)`.replaceAll(
                  `@keyframes crackcrack${key}`.slice(11),
                  'afnm-crystalcrack-11-animation-0',
                ),
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                top: 0,
                left: 0,
                maskRepeat: 'no-repeat',
                maskSize: 'contain',
                maskPosition: 'center',

                '@keyframes afnm-crystalcrack-11-animation-0': {
                  '0%': {
                    opacity: 0,
                  },
                  '30%': {
                    opacity: 0.3,
                  },
                  '60%': {
                    opacity: 0.6,
                  },
                  '90%': {
                    opacity: 1,
                  },
                },
              }}
            >
              <Crack
                style={{
                  width: '100%',
                  height: '100%',
                  marginTop: '30px',
                  fill: 'yellow',
                }}
              />
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
};
