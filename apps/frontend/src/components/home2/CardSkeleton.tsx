'use client';

import { motion } from 'framer-motion';

type SkeletonVariant = 'hero' | 'kpi' | 'donut' | 'chart' | 'calendar' | 'bars' | 'table';

interface CardSkeletonProps {
  variant: SkeletonVariant;
  className?: string;
}

export function CardSkeleton({ variant, className = '' }: CardSkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={`h2-skeleton h2-skeleton--${variant} ${className}`}
      role="status"
      aria-busy="true"
      aria-label="Carregando"
    >
      {variant === 'hero' && (
        <>
          <div className="h2-skel-block" style={{ width: 48, height: 14 }} />
          <div className="h2-skel-block" style={{ width: 180, height: 80, marginTop: 16 }} />
          <div className="h2-skel-block" style={{ width: 220, height: 22, marginTop: 12 }} />
        </>
      )}
      {variant === 'kpi' && (
        <>
          <div className="h2-skel-block" style={{ width: 40, height: 40, borderRadius: 10 }} />
          <div className="h2-skel-block" style={{ width: '60%', height: 14, marginTop: 18 }} />
          <div className="h2-skel-block" style={{ width: '80%', height: 36, marginTop: 10 }} />
        </>
      )}
      {variant === 'donut' && (
        <>
          <div className="h2-skel-block" style={{ width: 160, height: 160, borderRadius: '50%', margin: '0 auto' }} />
          <div className="h2-skel-block" style={{ width: '80%', height: 14, marginTop: 18 }} />
          <div className="h2-skel-block" style={{ width: '70%', height: 14, marginTop: 6 }} />
          <div className="h2-skel-block" style={{ width: '60%', height: 14, marginTop: 6 }} />
        </>
      )}
      {variant === 'chart' && (
        <>
          <div className="h2-skel-block" style={{ width: '40%', height: 20 }} />
          <div className="h2-skel-block" style={{ width: '100%', height: 220, marginTop: 18 }} />
        </>
      )}
      {variant === 'calendar' && (
        <>
          <div className="h2-skel-block" style={{ width: '40%', height: 18 }} />
          <div className="h2-skel-grid" style={{ marginTop: 18 }}>
            {Array.from({ length: 35 }).map((_, i) => (
              <div key={i} className="h2-skel-block h2-skel-cell" />
            ))}
          </div>
        </>
      )}
      {variant === 'bars' && (
        <>
          <div className="h2-skel-block" style={{ width: '50%', height: 20 }} />
          <div className="h2-skel-bars">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h2-skel-block"
                style={{ height: `${40 + i * 10}%`, width: 18, borderRadius: 9 }}
              />
            ))}
          </div>
        </>
      )}
      {variant === 'table' && (
        <>
          <div className="h2-skel-block" style={{ width: '40%', height: 20 }} />
          {[0, 1, 2].map((i) => (
            <div key={i} className="h2-skel-row">
              <div className="h2-skel-block" style={{ width: 36, height: 36, borderRadius: '50%' }} />
              <div style={{ flex: 1 }}>
                <div className="h2-skel-block" style={{ width: '60%', height: 14 }} />
                <div className="h2-skel-block" style={{ width: '40%', height: 12, marginTop: 6 }} />
              </div>
              <div className="h2-skel-block" style={{ width: 48, height: 14 }} />
            </div>
          ))}
        </>
      )}
    </motion.div>
  );
}
