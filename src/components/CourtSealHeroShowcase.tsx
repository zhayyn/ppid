import React from 'react';
import { CourtEmblem } from './CourtEmblem';

export const CourtSealHeroShowcase: React.FC = () => {
  return (
    <div className="relative flex flex-col items-center justify-center p-6 text-center select-none group">
      {/* Radiant Glowing Background Halo */}
      <div className="absolute w-72 h-72 rounded-full bg-gradient-to-tr from-emerald-500/20 via-amber-400/25 to-yellow-500/20 blur-3xl pointer-events-none animate-pulse" />

      {/* Official Animated PA Semarang Emblem */}
      <div className="relative z-10 drop-shadow-2xl transition-transform duration-300 group-hover:scale-105">
        <CourtEmblem size={125} animated />
      </div>

      {/* Official Identity Text focused on PPID */}
      <div className="mt-4 relative z-10 text-center">
        <span className="block text-xs font-extrabold uppercase tracking-widest text-amber-300/90">
          Semakin Hebat !
        </span>
        <span className="block text-sm font-bold text-slate-100 mt-0.5">
          Pengadilan Agama Semarang
        </span>
        <span className="inline-block mt-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 shadow-inner">
          Portal Keterbukaan Informasi Publik (PPID)
        </span>
      </div>
    </div>
  );
};
