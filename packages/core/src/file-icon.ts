/** Figma File Icons "Variant". */
export type FileIconVariant = 'archive' | 'file' | 'document' | 'spreadsheet' | 'presentation' | 'pdf' | 'video' | 'music' | 'image';

const EXTENSIONS: [FileIconVariant, string[]][] = [
  ['pdf', ['pdf']],
  ['archive', ['zip', 'rar', '7z', 'tar', 'gz', 'tgz', 'bz2', 'xz']],
  ['spreadsheet', ['xls', 'xlsx', 'csv', 'tsv', 'ods', 'numbers']],
  ['presentation', ['ppt', 'pptx', 'key', 'odp']],
  ['document', ['doc', 'docx', 'txt', 'md', 'rtf', 'odt', 'pages']],
  ['video', ['mp4', 'mov', 'avi', 'mkv', 'webm', 'm4v']],
  ['music', ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a']],
  ['image', ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'heic', 'avif', 'bmp', 'tiff']],
];

/** The File Icon variant for a file name or extension (`file` when unknown), e.g. `fileIconFor('acme-audit.pdf')`. */
export function fileIconFor(name: string): FileIconVariant {
  const ext = name.toLowerCase().split('.').pop() ?? '';
  return EXTENSIONS.find(([, exts]) => exts.includes(ext))?.[0] ?? 'file';
}
