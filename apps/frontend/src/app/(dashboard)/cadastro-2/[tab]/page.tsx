import { CadastroTabClient } from './CadastroTabClient';

const VALID_TABS = ['pacientes', 'alimentos', 'refeicoes', 'treinos', 'prescricoes', 'clinica'];

export function generateStaticParams() {
  return VALID_TABS.map((tab) => ({ tab }));
}

export default function Cadastro2TabPage() {
  return <CadastroTabClient />;
}
