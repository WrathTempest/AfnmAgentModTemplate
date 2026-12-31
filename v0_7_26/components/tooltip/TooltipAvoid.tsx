import React, { ReactElement, useContext, useEffect, useRef } from 'react';
import { TooltipAvoidContext, TooltipAvoidContextProps } from './TooltipAvoidContext';

interface TooltipAvoidChildProps {
  ref?: React.RefObject<HTMLElement | undefined>;
}

interface TooltipAvoidProps {
  children: ReactElement<TooltipAvoidChildProps>;
}

export const TooltipAvoid: React.FC<TooltipAvoidProps> = (props) => {
  const ref = useRef<HTMLElement | undefined>(undefined);

  const avoidContext = useContext<TooltipAvoidContextProps>(TooltipAvoidContext);

  useEffect(() => {
    avoidContext.registered.add(ref);

    return () => {
      avoidContext.registered.delete(ref);
    };
  }, []);

  return (
    <>
      {React.cloneElement(props.children as ReactElement<TooltipAvoidChildProps>, {
        ref,
      })}
    </>
  );
};
