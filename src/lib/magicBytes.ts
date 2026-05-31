import { FileCategory } from '../types';

function buf2hex(buffer: ArrayBuffer) {
  return [...new Uint8Array(buffer)]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('');
}

export const analyzeFile = async (file: File): Promise<{ category: FileCategory, expectedExt: string }> => {
  // Read first 8 bytes for magic numbers
  const buffer = await file.slice(0, 8).arrayBuffer();
  const header = buf2hex(buffer);

  // Magic numbers mapping
  if (header.startsWith('89504e47')) return { category: 'image', expectedExt: 'png' };
  if (header.startsWith('ffd8')) return { category: 'image', expectedExt: 'jpg' };
  if (header.includes('57454250')) return { category: 'image', expectedExt: 'webp' }; // WEBP
  
  if (header.startsWith('25504446')) return { category: 'document', expectedExt: 'pdf' };
  if (header.startsWith('504b0304')) return { category: 'document', expectedExt: 'zip_or_docx' };
  
  // Fallback to mime-types for broad coverage where magic byte is missing or basic
  const type = file.type.toLowerCase();
  
  if (type.startsWith('image/')) return { category: 'image', expectedExt: file.name.split('.').pop()?.toLowerCase() || 'img' };
  if (type.startsWith('audio/')) return { category: 'audio', expectedExt: file.name.split('.').pop()?.toLowerCase() || 'audio' };
  if (type.startsWith('video/')) return { category: 'video', expectedExt: file.name.split('.').pop()?.toLowerCase() || 'video' };
  if (type.startsWith('text/') || type.includes('document')) return { category: 'document', expectedExt: file.name.split('.').pop()?.toLowerCase() || 'doc' };

  return { category: 'unknown', expectedExt: 'unknown' };
}
