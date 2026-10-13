import React, { useState } from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import topDigital2025 from '../assets/top-digital-award-2025.png';
import topDigital2024 from '../assets/top-digital-award-2024.png';
import wbk2019 from '../assets/wbk-2019.png';

type MarkImageProps = {
  src: string;
  alt: string;
  title?: string;
  fallback: React.ReactNode;
  className?: string;
};

const MarkImage: React.FC<MarkImageProps> = ({ src, alt, title, fallback, className = '' }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={className}>{fallback}</div>;

  return (
    <img
      src={src}
      alt={alt}
      title={title || alt}
      className={className}
      loading="eager"
      onError={() => setFailed(true)}
    />
  );
};

export const InstitutionalMarks: React.FC<{ compact?: boolean; showLabels?: boolean }> = ({
  compact = false,
  showLabels = false,
}) => {
  return (
    <div className={`flex items-center gap-4 flex-wrap ${compact ? 'justify-start' : 'justify-center'}`}>
      {/* Wilayah Bebas dari Korupsi (WBK) 2019 */}
      <div className="flex items-center gap-2.5 group">
        <MarkImage
          src={wbk2019}
          alt="Wilayah Bebas dari Korupsi (WBK) 2019 - Kementerian PANRB"
          title="Wilayah Bebas dari Korupsi (WBK) 2019 - Kementerian PANRB"
          className={`${
            compact ? 'h-11 w-11' : 'h-16 w-16'
          } object-contain p-0.5 drop-shadow-md transition-transform group-hover:scale-105 duration-200`}
          fallback={
            <div
              className={`${
                compact ? 'h-11 w-11 text-[8px]' : 'h-16 w-16 text-[9px]'
              } rounded-full border border-slate-400/40 bg-slate-200/10 p-1 text-center font-bold text-slate-200 flex flex-col items-center justify-center`}
            >
              <ShieldCheck className="h-4 w-4 mb-0.5 text-slate-300" />
              WBK 2019
            </div>
          }
        />
        {showLabels && (
          <div className="text-left">
            <p className="text-xs font-bold text-white leading-tight">WBK 2019</p>
            <p className="text-[10px] text-slate-400">KemenPAN-RB</p>
          </div>
        )}
      </div>

      {/* TOP Digital Awards 2024 */}
      <div className="flex items-center gap-2.5 group">
        <MarkImage
          src={topDigital2024}
          alt="TOP Digital Awards 2024 - It Works"
          title="TOP Digital Awards 2024 - It Works"
          className={`${
            compact ? 'h-11 w-11' : 'h-16 w-16'
          } object-contain p-0.5 drop-shadow-md transition-transform group-hover:scale-105 duration-200`}
          fallback={
            <div
              className={`${
                compact ? 'h-11 w-11 text-[8px]' : 'h-16 w-16 text-[9px]'
              } rounded-xl border border-amber-400/40 bg-amber-400/10 p-1 text-center font-bold text-amber-200 flex flex-col items-center justify-center`}
            >
              <Award className="h-4 w-4 mb-0.5" />
              2024
            </div>
          }
        />
        {showLabels && (
          <div className="text-left">
            <p className="text-xs font-bold text-amber-300 leading-tight">TOP Digital 2024</p>
            <p className="text-[10px] text-slate-400">It Works</p>
          </div>
        )}
      </div>

      {/* TOP Digital Awards 2025 */}
      <div className="flex items-center gap-2.5 group">
        <MarkImage
          src={topDigital2025}
          alt="TOP Digital Awards 2025 - It Works"
          title="TOP Digital Awards 2025 - It Works"
          className={`${
            compact ? 'h-11 w-11' : 'h-16 w-16'
          } object-contain p-0.5 drop-shadow-md transition-transform group-hover:scale-105 duration-200`}
          fallback={
            <div
              className={`${
                compact ? 'h-11 w-11 text-[8px]' : 'h-16 w-16 text-[9px]'
              } rounded-xl border border-amber-400/40 bg-amber-400/10 p-1 text-center font-bold text-amber-200 flex flex-col items-center justify-center`}
            >
              <Award className="h-4 w-4 mb-0.5" />
              2025
            </div>
          }
        />
        {showLabels && (
          <div className="text-left">
            <p className="text-xs font-bold text-amber-300 leading-tight">TOP Digital 2025</p>
            <p className="text-[10px] text-slate-400">It Works</p>
          </div>
        )}
      </div>
    </div>
  );
};