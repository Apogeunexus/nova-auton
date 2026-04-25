import type { Metadata } from 'next';
import '../landing/landing-tailwind.css';
import '../landing/landing.css';
import './legal.css';

export const metadata: Metadata = {
  title: 'Auton Health — Documentos Legais',
};

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
