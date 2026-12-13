import { useState } from 'react';

interface BrandLogoProps {
  brandName: string;
  logoUrl?: string | null;
  className?: string;
}

export function BrandLogo({ brandName, logoUrl, className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (logoUrl && logoUrl.trim().length > 0 && !imgFailed) {
    return (
      <img
        src={logoUrl}
        alt={brandName}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-11 max-w-[210px] object-contain ${className}`}
      />
    );
  }

  const trimmed = brandName.trim() || 'Tenx - 9x';
  const parts = trimmed.split(/\s+[-–—|]\s+/).filter((p) => p.length > 0);
  const first = parts[0] ?? trimmed;
  const rest = parts.slice(1).join(' ');

  return (
    <span
      role="img"
      aria-label={trimmed}
      className={`inline-flex h-11 select-none items-center gap-1.5 whitespace-nowrap font-brand leading-none text-ink ${className}`}
    >
      <span aria-hidden="true" className="brand-wordmark text-[30px] font-black italic tracking-tight">
        {first}
      </span>
      {rest.length > 0 && (
        <>
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-alert" />
          <span
            aria-hidden="true"
            className="card-dark-shadow inline-flex -skew-x-12 items-center rounded-md bg-surface-dark px-2 py-1 text-[21px] font-extrabold tracking-wide text-gold"
          >
            {rest}
          </span>
        </>
      )}
    </span>
  );
}
