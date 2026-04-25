export type SectionGroup = 'sintese' | 'analise' | 'diagnostico' | 'solucoes';

export const GROUP_LABELS: Record<SectionGroup, string> = {
  sintese: 'Síntese',
  analise: 'Análise (Anamnese)',
  diagnostico: 'Diagnóstico',
  solucoes: 'Soluções',
};

export interface SelectedSection {
  id: string;
  label: string;
  content: string;
  selected: boolean;
  group: SectionGroup;
}

export type PostCategory = 'caso-clinico' | 'discussao' | 'protocolo';

export interface CommunityPostDraft {
  title: string;
  description: string;
  content: string;
  tags: string[];
  category: PostCategory;
  sections: SelectedSection[];
  anonymizedPatient: string;
}

export const CATEGORY_LABELS: Record<PostCategory, string> = {
  'caso-clinico': 'Caso Clínico',
  'discussao': 'Discussão',
  'protocolo': 'Protocolo',
};

export const SUGGESTED_TAGS = [
  'Caso Clínico',
  'Anamnese',
  'Diagnóstico',
  'Cardiologia',
  'Endocrinologia',
  'Neurologia',
  'Pediatria',
  'Ortopedia',
  'Psiquiatria',
  'Nutrição',
  'Discussão',
  'Protocolo',
];
