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
        className={`relative overflow-hidden bg-surface border border-hairline flex flex-col items-center justify-center p-8 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="w-12 h-12 border border-accent-border/40 flex items-center justify-center mb-3"
          aria-hidden="true"
        >
          <Sparkles className="w-5 h-5 text-accent-text" />
        </div>
        <p className="text-sm font-medium text-ink max-w-xs">{title || alt}</p>
        <p className="text-xs text-muted mt-1">Gear 5 Editorial Visual</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-surface ${className}`}>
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
