import type { Metadata } from 'next';
import '../(dashboard)/dashboard-2/tokens.css';
import '../landing/landing-tailwind.css';
import '../landing/landing.css';
import '../legal/legal.css';

export const metadata: Metadata = {
  title: 'Termos de Uso — Auton Health',
  description: 'Termos de Uso da Plataforma Auton Health.',
};

export default function TermosLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
