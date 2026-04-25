'use client';

import { motion } from 'framer-motion';
import {
  FlaskConical,
  Brain,
  Video,
  Sparkles,
  Stethoscope,
  MessageSquare,
  Network,
  Calendar,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

interface Capability {
  num: string;
  icon: LucideIcon;
  title: string;
  bullets: string[];
}

const CAPABILITIES: Capability[] = [
  {
    num: '01',
    icon: FlaskConical,
    title: 'Análise integrativa de exames laboratoriais',
    bullets: [
      'Correlação entre múltiplos biomarcadores (isolados e em conjunto)',
      'Identificação de padrões ocultos (inflamação silenciosa, resistência imunológica, disfunções hormonais, eixos intestino-cérebro, mitocôndria)',
      'Detecção de causas raiz que passariam despercebidas na análise tradicional',
    ],
  },
  {
    num: '02',
    icon: Brain,
    title: 'Método ADS codificado (Análise → Diagnóstico → Solução)',
    bullets: [
      'Anamnese integrativa estruturada (física, metabólica, emocional, comportamental)',
      'Raciocínio clínico estruturado e replicável',
      'Guias inteligentes que conduzem o raciocínio clínico',
      'Padronização do pensamento integrativo sem engessar a consulta',
      'Priorização do que tratar primeiro (ordem terapêutica correta)',
    ],
  },
  {
    num: '03',
    icon: Video,
    title: 'Teleconsulta com IA para apoio à decisão clínica',
    bullets: [
      'Teleconsulta integrada à Auton Health',
      'O prontuário é preenchido automaticamente',
      'Os agentes analisam dados em tempo real',
      'Você foca onde realmente precisa',
    ],
  },
  {
    num: '04',
    icon: Sparkles,
    title: 'Base de conhecimento aplicada (agentes integrativos)',
    bullets: [
      'Digite sua pergunta e receba recomendações instantâneas e claras',
      'Ajuda você a criar estratégias de atendimento em minutos',
      'Protocolos atualizados com base em estudos de caso',
    ],
  },
  {
    num: '05',
    icon: Stethoscope,
    title: 'Soluções terapêuticas personalizadas',
    bullets: [
      'Protocolos com base em evidência científica, experiência clínica real e visão sistêmica do paciente',
      'Sugestão de intervenções integradas',
      'Construção de planos de tratamento da causa raiz',
      'Sempre respeitando escopo legal, segurança e personalização',
    ],
  },
  {
    num: '06',
    icon: MessageSquare,
    title: 'Comunidade fechada e exclusiva',
    bullets: [
      'Tire dúvidas e compartilhe experiências com colegas integrativos',
      'Acesso a casos clínicos discutidos por pares',
      'Espaço seguro, sem ruído de redes abertas',
    ],
  },
  {
    num: '07',
    icon: Network,
    title: 'Rede de apoio multidisciplinar',
    bullets: [
      'Contrate colegas integrativos e amplie seus protocolos',
      'Seja contratado e aumente sua receita',
      'Encaminhamentos inteligentes com base no caso clínico',
    ],
  },
  {
    num: '08',
    icon: Calendar,
    title: 'Controle da sua agenda',
    bullets: [
      'Controle sua agenda e organize seus atendimentos',
      'Notificações automáticas para o paciente',
      'Visão consolidada do seu tempo clínico',
    ],
  },
];

export default function LandingCapabilitiesGrid() {
  return (
    <LandingSection
      id="solucoes"
      eyebrow="Na prática"
      title="O que a Auton Health entrega no seu dia a dia."
      subtitle="Oito capacidades integradas que transformam sua forma de atender."
    >
      <motion.div
        className="land2-capabilities__grid"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-5% 0px' }}
      >
        {CAPABILITIES.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.article key={c.num} variants={fadeUp} custom={i} className="land2-capability">
              <span className="land2-capability__num" aria-hidden>
                {c.num}
              </span>
              <div className="land2-capability__icon" aria-hidden>
                <Icon size={22} />
              </div>
              <h3 className="land2-capability__title">{c.title}</h3>
              <span className="land2-capability__divider" aria-hidden />
              <ul className="land2-capability__bullets">
                {c.bullets.map((b) => (
                  <li key={b} className="land2-capability__bullet">
                    <CheckCircle2 size={14} className="land2-capability__bullet-icon" aria-hidden />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          );
        })}
      </motion.div>
    </LandingSection>
  );
}
