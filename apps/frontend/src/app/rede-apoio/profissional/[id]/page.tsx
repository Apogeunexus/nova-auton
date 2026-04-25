import { MOCK_PROFISSIONAIS } from '@/lib/mock-rede-apoio';
import ProfissionalProfileContent from './ProfissionalProfileContent';

export function generateStaticParams() {
  return MOCK_PROFISSIONAIS.map((p) => ({ id: p.id }));
}

export default function ProfissionalProfilePage() {
  return <ProfissionalProfileContent />;
}
