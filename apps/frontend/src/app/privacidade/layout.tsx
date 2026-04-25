import type { Metadata } from 'next';
import '../(dashboard)/dashboard-2/tokens.css';
import '../landing/landing-tailwind.css';
import '../landing/landing.css';
import '../legal/legal.css';

export const metadata: Metadata = {
  title: 'Política de Privacidade — Auton Health',
  description: 'Política de Privacidade da Auton Health — tratamento de dados em conformidade com a LGPD.',
};

export default function PrivacidadeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
