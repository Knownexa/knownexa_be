const BASE_DOC_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

const DOC_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

function matchesMagicBytes(mime: string, bytes: Buffer): boolean {
  if (mime === 'application/pdf') {
    return bytes.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (
    mime ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0x50 &&
      bytes[1] === 0x4b &&
      bytes[2] === 0x03 &&
      bytes[3] === 0x04
    );
  }
  if (mime === 'application/msword') {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0xd0 &&
      bytes[1] === 0xcf &&
      bytes[2] === 0x11 &&
      bytes[3] === 0xe0
    );
  }
  if (mime === 'image/png') {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }
  if (mime === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
      bytes.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function isSafeResumeFilename(
  filename: string,
  allowImages = false,
): boolean {
  const trimmed = filename.trim();
  if (!trimmed || trimmed.length > 200) return false;
  if (/[\\/\0<>:"|?*]/.test(trimmed) || trimmed.includes('..')) {
    return false;
  }
  const dotIdx = trimmed.lastIndexOf('.');
  if (dotIdx <= 0) return false;
  const ext = trimmed.slice(dotIdx).toLowerCase();
  if (DOC_EXTENSIONS.has(ext)) return true;
  if (allowImages && IMAGE_EXTENSIONS.has(ext)) return true;
  return false;
}

export function isValidResumeDataUrl(
  dataUrl: string,
  options: { allowImages?: boolean; maxBytes?: number } = {},
): boolean {
  const maxBytes = options.maxBytes ?? 5 * 1024 * 1024;
  const match = dataUrl.match(/^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return false;

  const mime = match[1].trim().toLowerCase();
  const allowedMimes = new Set(BASE_DOC_MIMES);
  if (options.allowImages) {
    for (const imgMime of IMAGE_MIMES) allowedMimes.add(imgMime);
  }
  if (!allowedMimes.has(mime)) return false;

  try {
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > maxBytes) {
      return false;
    }
    return matchesMagicBytes(mime, buffer);
  } catch {
    return false;
  }
}

export function isSafeAssetUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !/[\0<>"'`]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
