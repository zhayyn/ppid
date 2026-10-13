import React, { useState } from 'react';
import { PASmgLogo } from './PASmgLogo';

export const CourtEmblem: React.FC<{
  size?: number;
  className?: string;
  animated?: boolean;
}> = ({ size = 48, className = '', animated = false }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {!imgError ? (
        <img
          src="/assets/logo-pa-semarang.png"
          alt="Pengadilan Agama Semarang"
          width={size}
          height={Math.round(size * 1.15)}
          style={{ width: `${size}px`, height: 'auto', maxHeight: `${Math.round(size * 1.2)}px` }}
          className={`shrink-0 object-contain drop-shadow-md transition-transform hover:scale-105 duration-300 ${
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

