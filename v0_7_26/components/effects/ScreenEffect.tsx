import React from 'react';
import Bubbles from './Bubbles';
import Chromatic from './Chromatic';
import DriftingLeaves from './DriftingLeaves';
import Dust from './Dust';
import Forge from './Forge';
import Mist from './Mist';
import Rain from './Rain';
import Smoke from './Smoke';
import Sparkle from './Sparkle';
import Steam from './Steam';
import Sun from './Sun';
import { ScreenEffectType } from '../../types/ScreenEffectType';
import Aurora from './Aurora';
import Fireflies from './Fireflies';
import JadeForest from './JadeForest';
import Snow from './Snow';

interface ScreenEffectProps {
  type: ScreenEffectType | undefined;
}

const ScreenEffect: React.FC<ScreenEffectProps> = (props) => {
  if (!props.type) {
    return null;
  }

  switch (props.type) {
    case 'rain':
      return <Rain />;
    case 'driftingLeaves':
      return <DriftingLeaves />;
    case 'mist':
      return <Mist />;
    case 'forge':
      return <Forge />;
    case 'sparkle':
      return <Sparkle />;
    case 'dust':
      return <Dust />;
    case 'sun':
      return <Sun />;
    case 'smoke':
      return <Smoke />;
    case 'bubbles':
      return <Bubbles />;
    case 'steam':
      return <Steam />;
    case 'chromatic':
      return <Chromatic />;
    case 'aurora':
      return <Aurora />;
    case 'fireflies':
      return <Fireflies />;
    case 'jadeForest':
      return <JadeForest />;
    case 'snow':
      return <Snow />;
  }

  return null;
};

const MemoScreenEffect = React.memo(ScreenEffect);
export default MemoScreenEffect;
