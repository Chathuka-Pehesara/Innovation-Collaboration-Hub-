'use client';

import Image from 'next/image';

export default function HeroTeamIllustration() {
  return (
    <div
      className="relative w-full max-w-xl aspect-[4/3] bg-transparent select-none"
      style={{
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%)',
        maskImage:
          'linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%)',
      }}
    >
      <div
        className="relative w-full h-full"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, #000 16%, #000 84%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, #000 16%, #000 84%, transparent 100%)',
        }}
      >
        <Image
          src="/hero-team.jpg"
          alt="Co Hub innovators collaborating around a laptop"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 560px"
          className="object-cover object-center"
        />
      </div>
    </div>
  );
}
