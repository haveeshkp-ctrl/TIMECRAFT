import React, { useState } from 'react';
import { Camera, CheckCircle2, HelpCircle, Sparkles, ExternalLink } from 'lucide-react';
import type { EvidenceLevel, PhotoEntry } from '../types/history';

export const EvidenceTag: React.FC<{ level: EvidenceLevel }> = ({ level }) => {
  if (level === 'documented') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Documented</span>
      </span>
    );
  }
  if (level === 'estimated') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
        <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Estimated</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300">
      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Speculative</span>
    </span>
  );
};

interface ArchivalPhotoProps {
  photo: PhotoEntry;
  aspectClass?: string;
  eager?: boolean;
  onOpenLightbox?: (photo: PhotoEntry) => void;
  compactAttribution?: boolean;
}

export const ArchivalPhoto: React.FC<ArchivalPhotoProps> = ({
  photo,
  aspectClass = 'aspect-[16/10]',
  eager = false,
  onOpenLightbox,
  compactAttribution = false,
}) => {
  const [failed, setFailed] = useState(false);
  const showMissingTile = !photo.src || failed;

  if (showMissingTile) {
    return (
      <figure className="flex flex-col">
        <div
          className={`${aspectClass} w-full rounded-lg border border-dashed border-white/20 bg-[#080D19] flex flex-col items-center justify-center p-5 text-center`}
        >
          <Camera className="w-6 h-6 text-[#D6AD60]/80 mb-2.5" aria-hidden="true" />
          <div className="text-xs font-semibold tracking-wide text-[#D6AD60]">
            Photograph needed
          </div>
          <p className="mt-1.5 text-xs text-[#A5A5A5] max-w-xs leading-relaxed">
            {photo.neededSubject ?? photo.caption}
          </p>
        </div>
        {!compactAttribution && (
          <figcaption className="mt-2 text-xs text-[#A5A5A5]">
            Archival slot reserved · {photo.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure className="flex flex-col">
      <div
        className={`${aspectClass} w-full overflow-hidden rounded-lg border border-white/[0.1] bg-[#080D19] relative group`}
      >
        {onOpenLightbox ? (
          <button
            type="button"
            onClick={() => onOpenLightbox(photo)}
            className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
            aria-label={`Open larger photograph: ${photo.alt}`}
          >
            <img
              src={photo.src!}
              alt={photo.alt}
              loading={eager ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        ) : (
          <img
            src={photo.src!}
            alt={photo.alt}
            loading={eager ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {!compactAttribution && (
        <figcaption className="mt-2.5 space-y-1 text-xs">
          <p className="text-[#F5F0E6]/90 leading-relaxed">{photo.caption}</p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#A5A5A5]">
            <span>Credit: {photo.credit}</span>
            <span aria-hidden="true">·</span>
            <span>Licence: {photo.licence}</span>
            {photo.sourceUrl && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={photo.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#D6AD60] hover:text-[#E3BE76] underline underline-offset-2"
                >
                  <span>Source</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </>
            )}
          </div>
        </figcaption>
      )}
    </figure>
  );
};
