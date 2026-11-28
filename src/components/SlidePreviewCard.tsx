'use client';

import React, { useEffect, useState } from 'react';
import { Download, Image as ImageIcon } from 'lucide-react';
import { SlideSpec, UploadedAsset } from '../types';
import { renderSlideToDataUrl } from '../utils/canvasRenderer';

interface SlidePreviewCardProps {
  slide: SlideSpec;
  brandName: string;
  instagramHandle: string;
  uploadedAssets: UploadedAsset[];
  postNumber: number;
  showInstagramFrame?: boolean;
}

export const SlidePreviewCard: React.FC<SlidePreviewCardProps> = ({
  slide,
  brandName,
  instagramHandle,
  uploadedAssets,
  postNumber,
  showInstagramFrame = false,
}) => {
  const [renderedUrl, setRenderedUrl] = useState<string>('');
  const [rendering, setRendering] = useState<boolean>(true);
  const [imgError, setImgError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setRendering(true);
    setImgError(false);

    renderSlideToDataUrl(slide, brandName, instagramHandle, uploadedAssets)
      .then((url) => {
        if (active) {
          setRenderedUrl(url);
          setRendering(false);
        }
      })
      .catch(() => {
        if (active) {
          setRendering(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    slide.slideNumber,
    slide.aspectRatio,
    slide.kicker,
    slide.headline,
    slide.subheadline,
    slide.ctaBadge,
    slide.imageUrl,
    slide.bgHex,
    slide.accentHex,
    slide.textHex,
    slide.layoutVariant,
    brandName,
    instagramHandle,
    uploadedAssets,
  ]);

  const handleDownload = () => {
    if (!renderedUrl) return;
    const link = document.createElement('a');
    link.href = renderedUrl;
    link.download = `objava-${postNumber}-slajd-${slide.slideNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const aspectClass =
    slide.aspectRatio === '9:16'
      ? 'aspect-[9/16] max-w-[260px]'
      : slide.aspectRatio === '1:1'
        ? 'aspect-square max-w-[340px]'
        : 'aspect-[4/5] max-w-[320px]';

  return (
    <div className="flex flex-col gap-3">
      {showInstagramFrame && (
        <div className="flex items-center justify-between px-1 text-xs text-stone-500">
          <span className="font-semibold text-stone-900">{instagramHandle || '@didaboza'}</span>
          <span className="font-mono tabular-nums">{slide.aspectRatio}</span>
        </div>
      )}

      <div
        className={`relative w-full mx-auto overflow-hidden rounded-lg border border-stone-200 bg-stone-900 ${aspectClass}`}
      >
        {rendering ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-stone-900 text-stone-400">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-stone-600 border-t-amber-500" />
            <span className="text-xs">Renderiranje vizuala...</span>
          </div>
        ) : renderedUrl && !imgError ? (
          <img
            src={renderedUrl}
            alt={`Objava ${postNumber}, Slajd ${slide.slideNumber}: ${slide.headline}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 flex flex-col justify-between p-5 text-white"
            style={{ backgroundColor: slide.bgHex || '#1C1917' }}
          >
            <div className="flex items-center justify-between text-xs opacity-75">
              <span>{brandName}</span>
              <ImageIcon className="h-4 w-4" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                {slide.kicker}
              </p>
              <p className="font-editorial mt-1 text-lg font-bold leading-tight">{slide.headline}</p>
              <p className="mt-2 text-xs text-stone-300">{slide.subheadline}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
        <span className="font-mono tabular-nums">
          Slajd {slide.slideNumber} · {slide.aspectRatio}
        </span>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!renderedUrl || rendering}
          className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-stone-900 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Preuzmi PNG</span>
        </button>
      </div>
    </div>
  );
};
