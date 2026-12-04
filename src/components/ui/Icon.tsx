import React from 'react';
import {
  FlaskConical,
  Dna,
  Leaf,
  Cog,
  Zap,
  Atom,
  Mountain,
  HardHat,
  CircuitBoard,
  Folder,
  LucideIcon,
} from 'lucide-react';
import {
  MacroFoodSecurityIcon,
  MacroDigitalAIIcon,
  MacroMiningIcon,
  MacroConstructionIcon,
  MacroOilGasIcon,
  MacroTransportIcon,
  MacroSteelIcon,
  MacroOtherTechIcon,
} from './MacroDuotoneIcons';

const MACRO_DUOTONE_MAP: Record<string, React.FC<React.SVGProps<SVGSVGElement>>> = {
  Sprout: MacroFoodSecurityIcon,
  Cpu: MacroDigitalAIIcon,
  Pickaxe: MacroMiningIcon,
  Building2: MacroConstructionIcon,
  Droplets: MacroOilGasIcon,
  Truck: MacroTransportIcon,
  Flame: MacroSteelIcon,
  Settings: MacroOtherTechIcon,
};

const ICON_MAP: Record<string, LucideIcon> = {
  FlaskConical,
  Dna,
  Leaf,
  Cog,
  Zap,
  Atom,
  Mountain,
  HardHat,
  CircuitBoard,
  Folder,
};

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: number | string;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 16, className = '', ...props }) => {
  const pascalName = name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

  const DuotoneComponent = MACRO_DUOTONE_MAP[pascalName] || MACRO_DUOTONE_MAP[name];
  if (DuotoneComponent) {
    return (
      <DuotoneComponent
        width={size}
        height={size}
        className={className}
        {...props}
      />
    );
  }

  const Component = ICON_MAP[pascalName] || ICON_MAP[name] || Folder;

  return <Component size={size} className={className} {...props} />;
};
