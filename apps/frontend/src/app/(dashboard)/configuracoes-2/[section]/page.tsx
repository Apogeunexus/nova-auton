import { notFound } from 'next/navigation';
import { ConfiguracoesShell } from '@/components/configuracoes2/ConfiguracoesShell';

const VALID_SECTIONS = [
  'conta',
  'notificacoes',
  'integracoes',
  'seguranca',
  'aparencia',
  'assinatura',
  'privacidade',
] as const;

export type SectionKey = (typeof VALID_SECTIONS)[number];

export function generateStaticParams() {
  return VALID_SECTIONS.map((section) => ({ section }));
}

export default function Configuracoes2SectionPage({ params }: { params: { section: string } }) {
  if (!VALID_SECTIONS.includes(params.section as SectionKey)) {
    notFound();
  }
  return <ConfiguracoesShell activeSection={params.section as SectionKey} />;
}
