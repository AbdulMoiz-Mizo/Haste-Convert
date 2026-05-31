export type FileCategory = 'image' | 'document' | 'audio' | 'video' | 'unknown';

export interface FileItem {
  id: string;
  originalFile: File;
  name: string;
  category: FileCategory;
  detectedExt: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  targetFormat?: string;
  progress: number;
  resultBlob?: Blob;
  resultUrl?: string;
  errorMsg?: string;
  previewUrl?: string;
}

export const TARGET_FORMATS: Record<FileCategory, string[]> = {
  image: ['png', 'jpg', 'jpeg', 'webp', 'pdf', 'ico', 'heic', 'svg', 'avif', 'gif', 'bmp', 'tiff', 'raw', 'psd', 'ai', 'eps', 'tga', 'hdr'],
  document: ['pdf', 'docx', 'doc', 'html', 'md', 'json', 'txt', 'csv', 'epub', 'odt', 'rtf', 'xml', 'xls', 'xlsx', 'ppt', 'pptx', 'pages', 'numbers', 'key', 'tex', 'ods', 'odp', 'mobi', 'azw3'],
  audio: ['mp3', 'wav', 'ogg', 'aac', 'm4a', 'flac', 'wma', 'aiff', 'alac', 'amr', 'mid', 'midi', 'opus', 'ra', 'rm'],
  video: ['mp4', 'webm', 'gif', 'mp3', 'mov', 'avi', 'mkv', 'flv', 'wmv', 'm4v', '3gp', 'mpg', 'mpeg', 'ts', 'vob', 'asf', 'swf'],
  unknown: ['zip', 'rar', '7z', 'tar', 'gz']
};
