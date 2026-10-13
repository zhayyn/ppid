import React, { useState } from 'react';
import { PASmgLogo } from './PASmgLogo';
import logoPaSemarang from '../assets/logo-pa-semarang.png';
import logoDokumen from '../assets/logo-dokumen.png';

export const CourtEmblem: React.FC<{
  size?: number;
  className?: string;
  animated?: boolean;
  variant?: 'color' | 'document';
}> = ({ size = 48, className = '', animated = false, variant = 'color' }) => {
  const [imgError, setImgError] = useState(false);
  const imgSrc = variant === 'document' ? logoDokumen : logoPaSemarang;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {!imgError ? (
        <img
          src={imgSrc}
          alt="Pengadilan Agama Semarang"
          width={size}
          height={Math.round(size * 1.24)}
          style={{ width: `${size}px`, height: 'auto', maxHeight: `${Math.round(size * 1.3)}px` }}
          className={`shrink-0 object-contain ${
            variant === 'document' ? '' : 'drop-shadow-md'
          } transition-transform hover:scale-105 duration-300 ${
            animated ? 'animate-pulse' : ''
          }`}
          onError={() => setImgError(true)}
        />
      ) : (
        <PASmgLogo size={size} animated={animated} />
      )}
    </div>
  );
};

