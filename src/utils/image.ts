export interface PreparedCardImage {
  scanBase64: string;
  scanMimeType: string;
  previewDataUrl: string;
  thumbnailDataUrl: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    img.src = src;
  });
}

function renderScaledJpeg(img: HTMLImageElement, maxDimension: number, quality: number): string {
  const { naturalWidth: w, naturalHeight: h } = img;
  const scale = Math.min(1, maxDimension / Math.max(w, h));
  const targetW = Math.max(1, Math.round(w * scale));
  const targetH = Math.max(1, Math.round(h * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas rendering context unavailable.');
  }

  // White matte behind transparent PNGs for optimal OCR contrast
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  return canvas.toDataURL('image/jpeg', quality);
}

export async function prepareCardImage(file: File): Promise<PreparedCardImage> {
  const rawDataUrl = await readFileAsDataUrl(file);

  try {
    const img = await loadImage(rawDataUrl);
    const scanDataUrl = renderScaledJpeg(img, 1600, 0.88);
    const thumbnailDataUrl = renderScaledJpeg(img, 360, 0.68);
    const scanBase64 = scanDataUrl.split(',')[1] ?? '';

    return {
      scanBase64,
      scanMimeType: 'image/jpeg',
      previewDataUrl: scanDataUrl,
      thumbnailDataUrl,
    };
  } catch {
    // Fallback for formats canvas may not decode (e.g., HEIC on non-Safari browsers)
    const commaIdx = rawDataUrl.indexOf(',');
    const scanBase64 = commaIdx >= 0 ? rawDataUrl.slice(commaIdx + 1) : rawDataUrl;
    const scanMimeType = file.type || 'image/jpeg';
    return {
      scanBase64,
      scanMimeType,
      previewDataUrl: rawDataUrl,
      thumbnailDataUrl: '',
    };
  }
}
