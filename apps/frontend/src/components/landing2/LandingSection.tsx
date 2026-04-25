'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { fadeUp, staggerContainer } from '@/components/home2/motion';

interface Props {
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  centered?: boolean;
  className?: string;
  containerClassName?: string;
  children?: ReactNode;
}

export default function LandingSection({
  id,
  eyebrow,
  title,
  subtitle,
  centered = false,
  className = '',
  containerClassName = '',
  children,
}: Props) {
  return (
    <section id={id} className={`land2-section ${className}`}>
      <div className={`land2-container ${containerClassName}`}>
        {(eyebrow || title || subtitle) && (
          <motion.header
            className={`land2-section-header${centered ? ' land2-section-header--centered' : ''}`}
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-10% 0px -10% 0px' }}
          >
            {eyebrow && (
              <motion.span variants={fadeUp} custom={0} className="land2-eyebrow">
                {eyebrow}
              </motion.span>
            )}
            {title && (
              <motion.h2
                variants={fadeUp}
                custom={1}
                className={`land2-title${centered ? ' land2-title--centered' : ''}`}
              >
                {title}
              </motion.h2>
            )}
            {subtitle && (
              <motion.p
                variants={fadeUp}
                custom={2}
                className={`land2-subtitle${centered ? ' land2-subtitle--centered' : ''}`}
              >
                {subtitle}
              </motion.p>
            )}
          </motion.header>
        )}

        {children}
      </div>
    </section>
  );
}
