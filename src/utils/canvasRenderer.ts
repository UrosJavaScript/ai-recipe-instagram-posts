import { SlideSpec, UploadedAsset } from '../types';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function getSlideDimensions(aspectRatio: SlideSpec['aspectRatio']): { width: number; height: number } {
  if (aspectRatio === '9:16') return { width: 1080, height: 1920 };
  if (aspectRatio === '1:1') return { width: 1080, height: 1080 };
  return { width: 1080, height: 1350 };
}

export async function renderSlideToDataUrl(
  slide: SlideSpec,
  brandName: string,
  instagramHandle: string,
  uploadedAssets: UploadedAsset[] = []
): Promise<string> {
  const { width, height } = getSlideDimensions(slide.aspectRatio);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Base background
  ctx.fillStyle = slide.bgHex || '#0F172A';
  ctx.fillRect(0, 0, width, height);

  const productAsset = uploadedAssets.find((a) => a.role === 'product');
  const logoAsset = uploadedAssets.find((a) => a.role === 'logo');
  const referenceAsset = uploadedAssets.find((a) => a.role === 'reference');
  const bgSource = slide.imageUrl || productAsset?.dataUrl || referenceAsset?.dataUrl;

  if (bgSource) {
    try {
      const img = await loadImage(bgSource);
      const scale = Math.max(width / img.width, height / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const drawX = (width - drawW) / 2;
      const drawY = (height - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    } catch {
      // Fallback subtle gradient mesh when image fails to load
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, slide.bgHex || '#0F172A');
      grad.addColorStop(1, '#1E293B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }
  } else {
    // Editorial geometric studio backdrop for custom brands without uploaded photo
    const grad = ctx.createRadialGradient(width * 0.78, height * 0.22, 60, width * 0.5, height * 0.5, width * 0.9);
    grad.addColorStop(0, slide.accentHex || '#EA580C');
    grad.addColorStop(0.45, slide.bgHex || '#0F172A');
    grad.addColorStop(1, '#020617');
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }

  // Contrast scrims for WCAG readability
  if (slide.layoutVariant === 'split-top') {
    const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.65);
    topGrad.addColorStop(0, 'rgba(2, 6, 23, 0.90)');
    topGrad.addColorStop(0.65, 'rgba(2, 6, 23, 0.55)');
    topGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, height);
  } else if (slide.layoutVariant === 'minimal-center') {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.68)';
    ctx.fillRect(0, 0, width, height);
  } else {
    const bottomGrad = ctx.createLinearGradient(0, height * 0.25, 0, height);
    bottomGrad.addColorStop(0, 'rgba(2, 6, 23, 0.08)');
    bottomGrad.addColorStop(0.45, 'rgba(2, 6, 23, 0.55)');
    bottomGrad.addColorStop(1, 'rgba(2, 6, 23, 0.92)');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(0, 0, width, height);
  }

  const padX = 72;
  const maxTextW = width - padX * 2;
  const textColor = slide.textHex || '#FFFFFF';
  const accentColor = slide.accentHex || '#EA580C';

  // Top bar: Brand mark or uploaded logo + Handle
  const topY = slide.aspectRatio === '9:16' ? 120 : 68;
  ctx.fillStyle = accentColor;
  ctx.fillRect(padX, topY, 44, 5);

  if (logoAsset) {
    try {
      const logoImg = await loadImage(logoAsset.dataUrl);
      const maxH = 56;
      const ratio = Math.min(maxH / logoImg.height, 180 / logoImg.width);
      ctx.drawImage(logoImg, padX, topY + 18, logoImg.width * ratio, logoImg.height * ratio);
    } catch {
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = textColor;
      ctx.fillText(brandName || 'Brand', padX, topY + 46);
    }
  } else {
    // Brand wordmark fallback
    ctx.font = '600 30px "Fraunces", Georgia, serif';
    ctx.fillStyle = textColor;
    ctx.fillText(brandName || 'Dida Boža', padX, topY + 46);
  }

  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  const handleText = instagramHandle || '@didaboza';
  const handleW = ctx.measureText(handleText).width;
  ctx.fillText(handleText, width - padX - handleW, topY + 44);

  // If custom product photo exists alongside generated bg or standalone, render clean framed inset when using custom brand
  if (productAsset && !slide.imageUrl && slide.aspectRatio !== '9:16') {
    try {
      const pImg = await loadImage(productAsset.dataUrl);
      const boxSize = 360;
      const scale = Math.min(boxSize / pImg.width, boxSize / pImg.height);
      const pw = pImg.width * scale;
      const ph = pImg.height * scale;
      const px = width - padX - pw;
      const py = topY + 120;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 32;
      ctx.drawImage(pImg, px, py, pw, ph);
      ctx.restore();
    } catch {
      // ignore
    }
  }

  // Headline & copy placement
  let cursorY = height - 420;
  if (slide.layoutVariant === 'split-top') {
    cursorY = topY + 145;
  } else if (slide.layoutVariant === 'minimal-center') {
    cursorY = height * 0.36;
  } else if (slide.aspectRatio === '9:16') {
    cursorY = height - 600;
  } else if (slide.aspectRatio === '1:1') {
    cursorY = height - 380;
  }

  // Kicker
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillStyle = accentColor;
  ctx.fillText((slide.kicker || '').toUpperCase(), padX, cursorY);
  cursorY += 56;

  // Headline in Fraunces editorial serif
  const headlineSize = slide.aspectRatio === '9:16' ? 70 : 62;
  ctx.font = `600 ${headlineSize}px "Fraunces", Georgia, serif`;
  ctx.fillStyle = textColor;
  const hLines = wrapLines(ctx, slide.headline || '', maxTextW, 3);
  for (const line of hLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += headlineSize * 1.14;
  }

  cursorY += 16;

  // Subheadline
  ctx.font = '400 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  const sLines = wrapLines(ctx, slide.subheadline || '', maxTextW, 3);
  for (const line of sLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += 44;
  }

  // Bottom CTA bar (uncluttered hairline + accent CTA block)
  const footerY = slide.aspectRatio === '9:16' ? height - 140 : height - 76;
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footerY - 36);
  ctx.lineTo(width - padX, footerY - 36);
  ctx.stroke();

  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = accentColor;
  ctx.fillText(slide.ctaBadge || 'Pogledaj više →', padX, footerY);

  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  const slideTag = `${String(slide.slideNumber).padStart(2, '0')}`;
  const tagW = ctx.measureText(slideTag).width;
  ctx.fillText(slideTag, width - padX - tagW, footerY);

  return canvas.toDataURL('image/png');
}
