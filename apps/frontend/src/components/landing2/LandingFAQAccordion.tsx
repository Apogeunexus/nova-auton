'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import LandingSection from './LandingSection';

const FAQ = [
  {
    q: 'Não tenho tempo de aprender mais uma ferramenta.',
    a: 'A Auton foi desenhada pra ser usada na primeira consulta, sem migração obrigatória. Você recebe um onboarding guiado de 60 minutos + uma call concierge com o nosso time na primeira semana. Em 7 dias o fluxo já tá rodando no seu dia a dia.',
  },
  {
    q: 'E se eu entrar e não for o que promete?',
    a: '7 dias de garantia incondicional. Se em uma semana você sentir que a Auton não entrega o que viu aqui, responde o email do onboarding e devolvemos 100%. Sem pergunta, sem formulário, sem burocracia.',
  },
  {
    q: 'Não tenho tempo para análise profunda em cada consulta.',
    a: 'Exatamente pra isso o AI ADS existe. Ele analisa exames, cruza com histórico e entrega hipóteses ranqueadas em até 5 minutos depois da consulta. Você só valida e ajusta. O raciocínio clínico é seu, o trabalho pesado é dele.',
  },
  {
    q: 'Meu paciente não adere ao protocolo em casa.',
    a: 'O App do Paciente puxa o protocolo gerado no consultório e entrega em formato de rotina, com check-in diário, lembretes e relatório antes/depois. Você acompanha a adesão em tempo real pelo dashboard.',
  },
  {
    q: 'Meu conselho profissional pode questionar o uso de IA?',
    a: 'Todos os planos anuais vêm com parecer jurídico pronto pelos conselhos CFM/CFN/CFP e biblioteca de compliance. A AI ADS é apoio à decisão clínica. O raciocínio final é sempre do profissional.',
  },
  {
    q: 'Já uso outro sistema. Não quero migrar.',
    a: 'Você não precisa migrar. A Auton opera em paralelo ao seu sistema atual durante a transição. Se decidir migrar depois, nosso time faz a importação de prontuários em até 48h, sem custo.',
  },
  {
    q: 'Meus dados clínicos estão seguros?',
    a: 'Sim. A Auton está em conformidade com a LGPD, dados criptografados em trânsito e em repouso, servidores no Brasil e acesso auditável. Segurança clínica não é diferencial. É pré-requisito.',
  },
];

export default function LandingFAQAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <LandingSection
      eyebrow="Perguntas frequentes"
      title="Respostas diretas às dúvidas mais comuns."
      centered
    >
      <div className="land2-faq">
        {FAQ.map((item, i) => {
          const isOpen = openIdx === i;
          const num = String(i + 1).padStart(2, '0');
          return (
            <div key={i} className={`land2-faq__item${isOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                className="land2-faq__btn"
                aria-expanded={isOpen}
                aria-controls={`land2-faq-panel-${i}`}
                onClick={() => setOpenIdx(isOpen ? null : i)}
              >
                <span className="land2-faq__num" aria-hidden>
                  {num}.
                </span>
                <span className="land2-faq__q">{item.q}</span>
                <Plus size={20} className="land2-faq__icon" aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`land2-faq-panel-${i}`}
                    role="region"
                    className="land2-faq__panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                  >
                    <div className="land2-faq__panel-inner">
                      <p className="land2-faq__a">{item.a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </LandingSection>
  );
}
