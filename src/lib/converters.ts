export type ToolCategory = 'Image' | 'Document' | 'Audio' | 'Video';

export interface ConverterTool {
  id: string;
  name: string;
  category: ToolCategory;
  from: string;
  to: string;
}

export const TOOLS: ConverterTool[] = [
  // Images
  { id: 'png-to-jpg', name: 'PNG to JPG', category: 'Image', from: 'png', to: 'jpg' },
  { id: 'png-to-webp', name: 'PNG to WEBP', category: 'Image', from: 'png', to: 'webp' },
  { id: 'png-to-pdf', name: 'PNG to PDF', category: 'Image', from: 'png', to: 'pdf' },
  { id: 'png-to-ico', name: 'PNG to ICO', category: 'Image', from: 'png', to: 'ico' },
  { id: 'jpg-to-png', name: 'JPG to PNG', category: 'Image', from: 'jpg', to: 'png' },
  { id: 'jpg-to-webp', name: 'JPG to WEBP', category: 'Image', from: 'jpg', to: 'webp' },
  { id: 'jpg-to-pdf', name: 'JPG to PDF', category: 'Image', from: 'jpg', to: 'pdf' },
  { id: 'jpg-to-ico', name: 'JPG to ICO', category: 'Image', from: 'jpg', to: 'ico' },
  { id: 'webp-to-png', name: 'WEBP to PNG', category: 'Image', from: 'webp', to: 'png' },
  { id: 'webp-to-jpg', name: 'WEBP to JPG', category: 'Image', from: 'webp', to: 'jpg' },
  { id: 'webp-to-pdf', name: 'WEBP to PDF', category: 'Image', from: 'webp', to: 'pdf' },
  { id: 'heic-to-jpg', name: 'HEIC to JPG', category: 'Image', from: 'heic', to: 'jpg' },
  { id: 'heic-to-png', name: 'HEIC to PNG', category: 'Image', from: 'heic', to: 'png' },
  { id: 'svg-to-png', name: 'SVG to PNG', category: 'Image', from: 'svg', to: 'png' },
  { id: 'svg-to-jpg', name: 'SVG to JPG', category: 'Image', from: 'svg', to: 'jpg' },
  { id: 'avif-to-png', name: 'AVIF to PNG', category: 'Image', from: 'avif', to: 'png' },
  { id: 'avif-to-jpg', name: 'AVIF to JPG', category: 'Image', from: 'avif', to: 'jpg' },
  { id: 'gif-to-png', name: 'GIF to PNG', category: 'Image', from: 'gif', to: 'png' },
  { id: 'bmp-to-jpg', name: 'BMP to JPG', category: 'Image', from: 'bmp', to: 'jpg' },
  { id: 'bmp-to-png', name: 'BMP to PNG', category: 'Image', from: 'bmp', to: 'png' },
  
  // Documents
  { id: 'pdf-to-docx', name: 'PDF to DOCX', category: 'Document', from: 'pdf', to: 'docx' },
  { id: 'pdf-to-html', name: 'PDF to HTML', category: 'Document', from: 'pdf', to: 'html' },
  { id: 'pdf-to-md', name: 'PDF to MD', category: 'Document', from: 'pdf', to: 'md' },
  { id: 'pdf-to-json', name: 'PDF to JSON', category: 'Document', from: 'pdf', to: 'json' },
  { id: 'pdf-to-txt', name: 'PDF to TXT', category: 'Document', from: 'pdf', to: 'txt' },
  { id: 'docx-to-pdf', name: 'DOCX to PDF', category: 'Document', from: 'docx', to: 'pdf' },
  { id: 'docx-to-html', name: 'DOCX to HTML', category: 'Document', from: 'docx', to: 'html' },
  { id: 'docx-to-md', name: 'DOCX to MD', category: 'Document', from: 'docx', to: 'md' },
  { id: 'txt-to-pdf', name: 'TXT to PDF', category: 'Document', from: 'txt', to: 'pdf' },
  { id: 'txt-to-docx', name: 'TXT to DOCX', category: 'Document', from: 'txt', to: 'docx' },
  { id: 'html-to-pdf', name: 'HTML to PDF', category: 'Document', from: 'html', to: 'pdf' },
  { id: 'md-to-pdf', name: 'MD to PDF', category: 'Document', from: 'md', to: 'pdf' },
  { id: 'csv-to-json', name: 'CSV to JSON', category: 'Document', from: 'csv', to: 'json' },
  { id: 'json-to-csv', name: 'JSON to CSV', category: 'Document', from: 'json', to: 'csv' },
  { id: 'epub-to-pdf', name: 'EPUB to PDF', category: 'Document', from: 'epub', to: 'pdf' },
  { id: 'odt-to-pdf', name: 'ODT to PDF', category: 'Document', from: 'odt', to: 'pdf' },
  { id: 'csv-to-pdf', name: 'CSV to PDF', category: 'Document', from: 'csv', to: 'pdf' },
  
  // Audio
  { id: 'mp3-to-wav', name: 'MP3 to WAV', category: 'Audio', from: 'mp3', to: 'wav' },
  { id: 'mp3-to-ogg', name: 'MP3 to OGG', category: 'Audio', from: 'mp3', to: 'ogg' },
  { id: 'mp3-to-aac', name: 'MP3 to AAC', category: 'Audio', from: 'mp3', to: 'aac' },
  { id: 'wav-to-mp3', name: 'WAV to MP3', category: 'Audio', from: 'wav', to: 'mp3' },
  { id: 'wav-to-ogg', name: 'WAV to OGG', category: 'Audio', from: 'wav', to: 'ogg' },
  { id: 'wav-to-aac', name: 'WAV to AAC', category: 'Audio', from: 'wav', to: 'aac' },
  { id: 'm4a-to-mp3', name: 'M4A to MP3', category: 'Audio', from: 'm4a', to: 'mp3' },
  { id: 'm4a-to-wav', name: 'M4A to WAV', category: 'Audio', from: 'm4a', to: 'wav' },
  { id: 'flac-to-mp3', name: 'FLAC to MP3', category: 'Audio', from: 'flac', to: 'mp3' },
  { id: 'flac-to-wav', name: 'FLAC to WAV', category: 'Audio', from: 'flac', to: 'wav' },
  { id: 'ogg-to-mp3', name: 'OGG to MP3', category: 'Audio', from: 'ogg', to: 'mp3' },
  { id: 'ogg-to-wav', name: 'OGG to WAV', category: 'Audio', from: 'ogg', to: 'wav' },
  { id: 'aac-to-mp3', name: 'AAC to MP3', category: 'Audio', from: 'aac', to: 'mp3' },
  { id: 'aac-to-wav', name: 'AAC to WAV', category: 'Audio', from: 'aac', to: 'wav' },
  
  // Video
  { id: 'mp4-to-mp3', name: 'MP4 to MP3', category: 'Video', from: 'mp4', to: 'mp3' },
  { id: 'mp4-to-webm', name: 'MP4 to WEBM', category: 'Video', from: 'mp4', to: 'webm' },
  { id: 'mp4-to-gif', name: 'MP4 to GIF', category: 'Video', from: 'mp4', to: 'gif' },
  { id: 'mov-to-mp4', name: 'MOV to MP4', category: 'Video', from: 'mov', to: 'mp4' },
  { id: 'mov-to-mp3', name: 'MOV to MP3', category: 'Video', from: 'mov', to: 'mp3' },
  { id: 'avi-to-mp4', name: 'AVI to MP4', category: 'Video', from: 'avi', to: 'mp4' },
  { id: 'mkv-to-mp4', name: 'MKV to MP4', category: 'Video', from: 'mkv', to: 'mp4' },
  { id: 'webm-to-mp4', name: 'WEBM to MP4', category: 'Video', from: 'webm', to: 'mp4' },
  { id: 'webm-to-mp3', name: 'WEBM to MP3', category: 'Video', from: 'webm', to: 'mp3' },
  { id: 'gif-to-mp4', name: 'GIF to MP4', category: 'Video', from: 'gif', to: 'mp4' }
];
