import { SvgIcon, SvgIconProps } from '@mui/material';
import { childhoodGlyphs } from './ChildhoodGlyphs';

export const ChildhoodIcon = ({ name, ...props }: SvgIconProps & { name: string }) => (
  <SvgIcon viewBox="0 0 48 48" {...props}>
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {childhoodGlyphs[name]}
    </g>
  </SvgIcon>
);
