'use client';

import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeUp, staggerContainer } from '@/components/home2/motion';

interface Props {
  brand?: string;
  icon?: LucideIcon;
  iconVariant?: 'primary' | 'accent' | 'danger';
  kicker?: string;
  title?: string;
  subtitle?: string;
  centered?: boolean;
}

export function AuthHeader({
  brand,
  icon: Icon,
  iconVariant = 'primary',
  kicker,
  title,
  subtitle,
  centered = true,
}: Props) {
  const iconClass =
    iconVariant === 'accent' ? 'lg2-header__icon--accent'
    : iconVariant === 'danger' ? 'lg2-header__icon--danger'
    : '';

  return (
    <motion.header
      className={`lg2-header${centered ? ' lg2-header--centered' : ''}`}
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {Icon && (
        <motion.span
          className={`lg2-header__icon ${iconClass}`}
          variants={fadeUp}
          custom={0}
          aria-hidden
        >
          <Icon size={24} />
        </motion.span>
      )}
      {brand && (
        <motion.span
          className="lg2-header__brand"
          variants={fadeUp}
          custom={0}
        >
          <Image
            src="/auton-isologo.png"
            alt=""
            width={48}
            height={48}
            className="lg2-header__brand-logo"
            priority
            unoptimized
          />
          <span className="lg2-header__brand-text">{brand}</span>
        </motion.span>
      )}
      {kicker && (
        <motion.span
          className="lg2-header__kicker"
          variants={fadeUp}
          custom={0.5}
        >
          {kicker}
        </motion.span>
      )}
      {title && (
        <motion.h1
          className="lg2-header__title"
          variants={fadeUp}
          custom={1}
        >
          {title}
        </motion.h1>
      )}
      {subtitle && (
        <motion.p
          className="lg2-header__subtitle"
          variants={fadeUp}
          custom={2}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.header>
  );
}

export default AuthHeader;
