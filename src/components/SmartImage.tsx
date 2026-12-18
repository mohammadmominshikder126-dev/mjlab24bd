import { useState } from 'react';
import { Layers } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
}

export function SmartImage({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = '',
  imgClassName = '',
  loading = 'lazy',
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#11203B] via-[#0B1528] to-[#050B18] p-8 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(30, 120, 255, 0.35), transparent 55%)',
          }}
        />
        <Layers className="relative mb-3 h-7 w-7 text-[#3B8BFF]" strokeWidth={1.5} />
        <p className="relative font-display text-lg font-semibold tracking-tight text-[#F4F7FC]">
          {fallbackTitle}
        </p>
        {fallbackSubtitle ? (
          <p className="relative mt-1 text-xs text-[#A3B3CC]">{fallbackSubtitle}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0B1528] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
