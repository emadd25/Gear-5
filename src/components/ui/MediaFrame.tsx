import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  title,
  className = '',
  imgClassName = '',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#1C1C1C] via-[#151515] to-[#101010] border border-[#282828] flex flex-col items-center justify-center p-8 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="w-12 h-12 border border-[#F5C400]/30 flex items-center justify-center mb-3"
          aria-hidden="true"
        >
          <Sparkles className="w-5 h-5 text-[#F5C400]" />
        </div>
        <p className="text-sm font-medium text-[#F5F3ED] max-w-xs">{title || alt}</p>
        <p className="text-xs text-[#A4A4A4] mt-1">Gear 5 Editorial Visual</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#191919] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
