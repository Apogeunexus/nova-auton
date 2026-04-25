'use client';

import {
  Stethoscope,
  Heart,
  Brain,
  Pill,
  Baby,
  BookOpen,
  Sparkles,
  Apple,
  type LucideIcon,
} from 'lucide-react';
import type { AgentIconKey } from '../types';

interface Props {
  icon: AgentIconKey;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}

const MAP: Record<AgentIconKey, LucideIcon> = {
  stethoscope: Stethoscope,
  heart: Heart,
  brain: Brain,
  pill: Pill,
  baby: Baby,
  book: BookOpen,
  sparkles: Sparkles,
  apple: Apple,
};

export default function AgentIcon({ icon, size = 16, color, style }: Props) {
  const Component = MAP[icon] ?? Sparkles;
  return <Component size={size} color={color} style={style} />;
}
