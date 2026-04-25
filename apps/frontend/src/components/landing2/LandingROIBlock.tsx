'use client';

import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import LandingSection from './LandingSection';

const PATHS = [
  {
    title: 'Renda pela rede multidisciplinar',
    desc: 'Encaminhe pacientes entre colegas integrativos e receba pelas consultas. Disponível quando a rede for ativada.',
  },
  {
    title: 'Retenção por qualidade clínica',
    desc: 'Pacientes que aderem mais ao protocolo ficam mais consultas. Retenção maior = receita recorrente preservada.',
  },
  {
    title: 'Autoridade e indicação espontânea',
    desc: 'Casos documentados e raciocínio estruturado aumentam sua reputação, e as indicações vêm junto.',
  },
];

export default function LandingROIBlock() {
  return (
    <LandingSection
      eyebrow="O que a Auton devolve"
      title="O retorno começa pela sua hora clínica."
      subtitle="A Auton recupera horas do seu dia e cria caminhos de receita. Aqui, de forma honesta, o que você pode esperar."
    >
      <motion.div
        className="land2-roi__hero"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        <motion.div variants={fadeUp} custom={0} className="land2-roi__icon" aria-hidden>
          <Clock size={26} />
        </motion.div>

        <motion.h3 variants={fadeUp} custom={1} className="land2-roi__headline">
          Até <span className="land2-roi__big">17h</span>
          por mês recuperadas em documentação e análise clínica.
        </motion.h3>

        <motion.p variants={fadeUp} custom={2} className="land2-roi__body">
          Prontuário automático, anamnese estruturada e análise de exames pela IA. Você termina a
          consulta com o laudo pronto. E usa o tempo que sobra pra atender mais, estudar ou
          descansar.
        </motion.p>

        <motion.div variants={fadeUp} custom={3} className="land2-roi__calc" role="group" aria-label="Cálculo de retorno estimado">
          <div className="land2-roi__calc-cell">
            <span className="land2-roi__calc-label">Se sua hora clínica for</span>
            <span className="land2-roi__calc-value">R$ 500</span>
          </div>
          <div className="land2-roi__calc-cell">
            <span className="land2-roi__calc-label">Você recupera, por mês</span>
            <span className="land2-roi__calc-value">R$ 8.500</span>
          </div>
          <div className="land2-roi__calc-cell">
            <span className="land2-roi__calc-label">A Auton se paga em</span>
            <span className="land2-roi__calc-value">~2,5h</span>
          </div>
        </motion.div>

        <motion.p variants={fadeUp} custom={4} className="land2-roi__disclaimer">
          Estimativa baseada em profissionais na fase beta, durante 90 dias de uso contínuo. Sua
          realidade pode variar.
        </motion.p>
      </motion.div>

      <motion.div
        className="land2-roi__paths"
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        {PATHS.map((p, i) => (
          <motion.article key={p.title} variants={fadeUp} custom={i} className="land2-roi__path">
            <h4 className="land2-roi__path-title">{p.title}</h4>
            <p className="land2-roi__path-desc">{p.desc}</p>
          </motion.article>
        ))}
      </motion.div>
    </LandingSection>
  );
}
