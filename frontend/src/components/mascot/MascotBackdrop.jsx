import { useState } from 'react';
import mascotPirate from '../../assets/mascot-pirate.jpg';

/**
 * Presentation-only atmospheric 3D anime mascot backdrop.
 * Positioned strictly behind UI content with pointer-events-none so it never
 * blocks interactions, tables, buttons, or file previews.
 */
export default function MascotBackdrop({ variant = 'dashboard' }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  if (variant === 'auth') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={mascotPirate}
          alt=""
          loading="eager"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top opacity-70 transition-opacity duration-500 dark:opacity-80"
        />
        {/* Cinematic directional vignette keeps foreground typography crisp */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/55 to-[#090B10]/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090B10]/65 via-transparent to-[#090B10]/35" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-[340px] select-none overflow-hidden md:block lg:w-[400px]"
    >
      <img
        src={mascotPirate}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="mascot-hero-mask h-full w-full object-cover object-top opacity-[0.09] transition-opacity duration-300 dark:opacity-[0.14]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/35 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-canvas via-transparent to-transparent" />
    </div>
  );
}
