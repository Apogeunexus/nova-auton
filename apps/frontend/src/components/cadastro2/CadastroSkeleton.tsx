'use client';

interface CadastroSkeletonProps {
  count?: number;
}

export function CadastroSkeleton({ count = 6 }: CadastroSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="cad2-skeleton-card" aria-hidden>
          <span className="cad2-skeleton" style={{ width: '65%', height: 18 }} />
          <div style={{ display: 'flex', gap: 6 }}>
            <span className="cad2-skeleton" style={{ width: 60, height: 20, borderRadius: 8 }} />
            <span className="cad2-skeleton" style={{ width: 60, height: 20, borderRadius: 8 }} />
          </div>
          <span className="cad2-skeleton" style={{ width: '90%', height: 12 }} />
          <span className="cad2-skeleton" style={{ width: '70%', height: 12 }} />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 8,
              paddingTop: 8,
              borderTop: '1px solid var(--h2-border-subtle)',
            }}
          >
            <span className="cad2-skeleton" style={{ width: 80, height: 11 }} />
            <span className="cad2-skeleton" style={{ width: 40, height: 11 }} />
          </div>
        </div>
      ))}
    </>
  );
}
