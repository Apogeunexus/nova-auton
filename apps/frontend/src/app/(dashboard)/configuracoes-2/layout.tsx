import type { ReactNode } from 'react';
// Reusa primitivas de formulário (.cad2-field, .cad2-input) do cadastro-2
import '../cadastro-2/cadastro2.css';
import './configuracoes2.css';

export const metadata = { title: 'Configurações — AUTON Health' };

export default function Configuracoes2Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
