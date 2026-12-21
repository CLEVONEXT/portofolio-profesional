import { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface PlaceholderFrameProps {
  src?: string;
  alt: string;
  label: string;
  aspectClass: string;
  roundedClass?: string;
  fit?: 'cover' | 'contain';
}

/**
 * Renders a real image when `src` is provided, otherwise an honest neutral
 * placeholder (no fake screenshots). Falls back to placeholder if image fails to load.
 */
export function PlaceholderFrame({
  src,
  alt,
  label,
  aspectClass,
  roundedClass = 'rounded-xl',
  fit = 'cover',
}: PlaceholderFrameProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <div
        className={`relative w-full overflow-hidden border border-[#E5E3DD] bg-[#ECEBE6] dark:border-[#303133] dark:bg-[#151617] ${roundedClass} ${aspectClass}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={`h-full w-full transition-transform duration-500 ${
            fit === 'contain' ? 'object-contain p-1.5' : 'object-cover group-hover:scale-[1.02]'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden border border-[#E5E3DD] bg-[#ECEBE6] p-6 text-center text-[#686868] dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#A5A5A3] ${roundedClass} ${aspectClass}`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF] dark:border-[#303133] dark:bg-[#151617]">
        <ImageIcon className="h-4 w-4 opacity-70" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-medium opacity-90">{label}</p>
      <span className="mt-1 text-[11px] opacity-60">Photography / Preview</span>
    </div>
  );
}
