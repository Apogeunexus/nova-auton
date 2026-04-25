'use client';

import { motion } from 'framer-motion';
import { staggerContainer } from '@/components/home2/motion';

interface CadastroGridProps {
  children: React.ReactNode;
  /** Usa grid 2-col para cards mais largos (ex: Pacientes) */
  twoCol?: boolean;
}

export function CadastroGrid({ children, twoCol }: CadastroGridProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className={`cad2-grid${twoCol ? ' cad2-grid--2col' : ''}`}
    >
      {children}
    </motion.div>
  );
}
