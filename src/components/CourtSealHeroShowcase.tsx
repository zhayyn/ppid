import React from 'react';
import { CourtEmblem } from './CourtEmblem';
import { InstitutionalMarks } from './InstitutionalMarks';

export const CourtSealHeroShowcase: React.FC = () => {
  return (
    <div className="relative flex flex-col items-center justify-center p-6 text-center select-none group">
      {/* Radiant Glowing Background Halo */}
      <div className="absolute w-72 h-72 rounded-full bg-gradient-to-tr from-emerald-500/25 via-amber-400/30 to-yellow-500/25 blur-3xl pointer-events-none animate-pulse" />

      {/* Official Animated PA Semarang Emblem */}
      <div className="relative z-10 drop-shadow-2xl mb-6">
        <CourtEmblem size={110} animated />
      </div>

      {/* Official Verification Badges beneath Seal */}
      <div className="relative z-10">
        <InstitutionalMarks />
      </div>

      {/* Official Verification Badges text */}
      <div className="mt-4 relative z-10 text-center text-xs text-slate-300 font-medium">
        Zona Integritas (WBK/WBBM) · Akreditasi A (Excellent)
      </div>
    </div>
  );
};
