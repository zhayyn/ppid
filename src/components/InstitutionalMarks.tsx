import React, { useState } from 'react';
import { Award, ShieldCheck } from 'lucide-react';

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
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

export const InstitutionalMarks: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className={`flex items-center gap-3 flex-wrap`}>
      <MarkImage
        src="/assets/top-digital-award-2025.png"
        alt="It Works Top Digital Awards 2025"
        className={`${compact ? 'h-9 w-9' : 'h-16 w-16'} object-contain drop-shadow-md`}
        fallback={<div className={`${compact ? 'h-9 w-9 text-[8px]' : 'h-16 w-16 text-[9px]'} rounded-xl border border-amber-400/40 bg-amber-400/10 p-1 text-center font-bold text-amber-200`}><Award className="mx-auto mb-0.5 h-4 w-4" />2025</div>}
      />
      <MarkImage
        src="/assets/top-digital-award-2024.png"
        alt="It Works Top Digital Awards 2024"
        className={`${compact ? 'h-9 w-9' : 'h-16 w-16'} object-contain drop-shadow-md`}
        fallback={<div className={`${compact ? 'h-9 w-9 text-[8px]' : 'h-16 w-16 text-[9px]'} rounded-xl border border-amber-400/40 bg-amber-400/10 p-1 text-center font-bold text-amber-200`}><Award className="mx-auto mb-0.5 h-4 w-4" />2024</div>}
      />
      <MarkImage
        src="/assets/wbk-2019.png"
        alt="Wilayah Bebas dari Korupsi 2019"
        className={`${compact ? 'h-9 w-9' : 'h-16 w-16'} object-contain drop-shadow-md`}
        fallback={<div className={`${compact ? 'h-9 w-9 text-[8px]' : 'h-16 w-16 text-[9px]'} rounded-xl border border-slate-400/40 bg-slate-200/10 p-1 text-center font-bold text-slate-200`}><ShieldCheck className="mx-auto mb-0.5 h-4 w-4" />WBK</div>}
      />
    </div>
  );
};