import type { Metadata } from 'next';
import type { ReactNode } from 'react';
// Tokens --h2-* (precisa vir antes de cadastro2.css/auth2.css que os consomem)
import '../(dashboard)/dashboard-2/tokens.css';
// Primitives reutilizadas (.cad2-field / .cad2-input)
import '../(dashboard)/cadastro-2/cadastro2.css';
import './auth2.css';

export const metadata: Metadata = {
  title: 'AUTON Health — Acesso',
  description: 'Entre ou crie sua conta na plataforma AUTON Health',
};

export default function Auth2Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
