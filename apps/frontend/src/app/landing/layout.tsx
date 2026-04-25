import type { Metadata } from 'next';
import '../(dashboard)/dashboard-2/tokens.css';
import './landing-tailwind.css';
import './landing.css';

export const metadata: Metadata = {
  title: 'Auton Health — A 1ª IA de causa raiz da saúde integrativa',
  description:
    'A primeira IA focada 100% em ajudar profissionais da saúde a identificar e tratar a causa raiz. Criada por profissionais, para profissionais.',
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="land2-root">{children}</div>;
}
