import React, { useState } from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import topDigital2025 from '../assets/top-digital-award-2025.png';
import topDigital2024 from '../assets/top-digital-award-2024.png';
import wbk2019 from '../assets/wbk-2019.png';

type MarkImageProps = {
  src: string;
  alt: string;
  fallback: React.ReactNode;
  className?: string;
};

const MarkImage: React.FC<MarkImageProps> = ({ src, alt, fallback, className = '' }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={className}>{fallback}</div>;

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="eager"
      onError={() => setFailed(true)}
    />
  );
};

export const InstitutionalMarks: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className={`flex items-center gap-3 flex-wrap ${compact ? 'justify-start' : 'justify-center'}`}>
      <MarkImage
        src={topDigital2025}
        alt="It Works Top Digital Awards 2025"
        className={`${compact ? 'h-10 w-10' : 'h-16 w-16'} object-contain drop-shadow-lg transition-transform hover:scale-105 duration-200`}
        fallback={<div className={`${compact ? 'h-10 w-10 text-[8px]' : 'h-16 w-16 text-[9px]'} rounded-xl border border-amber-400/40 bg-amber-400/10 p-1 text-center font-bold text-amber-200`}><Award className="mx-auto mb-0.5 h-4 w-4" />2025</div>}
      />
      <MarkImage
        src={topDigital2024}
        alt="It Works Top Digital Awards 2024"
        className={`${compact ? 'h-10 w-10' : 'h-16 w-16'} object-contain drop-shadow-lg transition-transform hover:scale-105 duration-200`}
        fallback={<div className={`${compact ? 'h-10 w-10 text-[8px]' : 'h-16 w-16 text-[9px]'} rounded-xl border border-amber-400/40 bg-amber-400/10 p-1 text-center font-bold text-amber-200`}><Award className="mx-auto mb-0.5 h-4 w-4" />2024</div>}
      />
      <MarkImage
        src={wbk2019}
        alt="Wilayah Bebas dari Korupsi 2019"
        className={`${compact ? 'h-10 w-10' : 'h-16 w-16'} object-contain drop-shadow-lg transition-transform hover:scale-105 duration-200`}
        fallback={<div className={`${compact ? 'h-10 w-10 text-[8px]' : 'h-16 w-16 text-[9px]'} rounded-xl border border-slate-400/40 bg-slate-200/10 p-1 text-center font-bold text-slate-200`}><ShieldCheck className="mx-auto mb-0.5 h-4 w-4" />WBK</div>}
      />
    </div>
  );
};