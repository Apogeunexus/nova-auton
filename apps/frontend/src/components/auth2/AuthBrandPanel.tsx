'use client';

import Image from 'next/image';

export function AuthBrandPanel() {
  return (
    <aside className="lg2-brand" aria-hidden>
      <span className="lg2-brand__glow" aria-hidden />
      <span className="lg2-brand__glow lg2-brand__glow--2" aria-hidden />
      <span className="lg2-brand__glow lg2-brand__glow--3" aria-hidden />
      <div className="lg2-brand__logo-center">
        <Image
          src="/auton-isologo.png"
          alt="AUTON Health"
          width={200}
          height={200}
          priority
          unoptimized
        />
      </div>
    </aside>
  );
}

export default AuthBrandPanel;
