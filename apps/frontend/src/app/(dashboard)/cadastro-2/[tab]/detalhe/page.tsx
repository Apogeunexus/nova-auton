import { DetalheClient } from './DetalheClient';

const VALID_DETAIL_TABS = ['refeicoes', 'treinos'];

export function generateStaticParams() {
  return VALID_DETAIL_TABS.map((tab) => ({ tab }));
}

export default function Cadastro2DetailPage() {
  return <DetalheClient />;
}
