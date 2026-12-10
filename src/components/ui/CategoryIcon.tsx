import {
  AppWindow,
  BedDouble,
  BookOpen,
  Box,
  Briefcase,
  Building2,
  CalendarDays,
  Code2,
  Compass,
  Frame,
  GraduationCap,
  Grid3x3,
  HeartPulse,
  Home,
  Landmark,
  Layers,
  Palette,
  Plug,
  RefreshCw,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  User,
  UtensilsCrossed,
  Wand2,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  AppWindow,
  BedDouble,
  BookOpen,
  Box,
  Briefcase,
  Building2,
  CalendarDays,
  Code2,
  Compass,
  Frame,
  GraduationCap,
  Grid3x3,
  HeartPulse,
  Home,
  Landmark,
  Layers,
  Palette,
  Plug,
  RefreshCw,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  User,
  UtensilsCrossed,
  Wand2,
};

type CategoryIconProps = {
  name: string;
  className?: string;
};

export function CategoryIcon({ name, className = "h-4 w-4" }: CategoryIconProps) {
  const Icon = ICON_MAP[name] ?? Grid3x3;
  return <Icon className={className} strokeWidth={1.75} />;
}
