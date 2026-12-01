import React from 'react';
import {
  Sprout,
  Cpu,
  Pickaxe,
  Building2,
  Droplets,
  Truck,
  Flame,
  Settings,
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

const ICON_MAP: Record<string, LucideIcon> = {
  Sprout,
  Cpu,
  Pickaxe,
  Building2,
  Droplets,
  Truck,
  Flame,
  Settings,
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

  const Component = ICON_MAP[pascalName] || ICON_MAP[name] || Folder;

  return <Component size={size} className={className} {...props} />;
};
