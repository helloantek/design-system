// Dropzone (Sort UI 2.0 Patterns, 6727:11742): the parts of an upload list both adapters need. Sizes and time left
// as the rows show them, which files a drop accepts, and the counts the footer and the drop area name.

/** "4.2 MB", "860 KB", "12 B": one decimal from 1 MB (none from 10 MB up), whole kilobytes below. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb < 10 ? Math.round(mb * 10) / 10 : Math.round(mb)} MB`;
  const gb = mb / 1024;
  return `${Math.round(gb * 10) / 10} GB`;
}

/** Megabytes as bytes (the limit is given in MB: "up to 25 MB each"). */
export const megabytes = (mb: number) => mb * 1024 * 1024;

/** Whether a file name matches the accepted extensions (`['pdf', 'png']`); an empty list accepts everything. */
export function acceptsFile(name: string, accept: readonly string[] = []): boolean {
  if (!accept.length) return true;
  const ext = name.toLowerCase().split('.').pop() ?? '';
  return accept.some((a) => a.toLowerCase().replace(/^\./, '') === ext);
}

/** Why a file cannot go up before it starts: `type` (not accepted) or `size` (over the limit). */
export type FileProblem = 'type' | 'size';

export function fileProblem(file: { name: string; size: number }, options: { accept?: readonly string[]; maxBytes?: number } = {}): FileProblem | null {
  if (!acceptsFile(file.name, options.accept)) return 'type';
  if (options.maxBytes !== undefined && file.size > options.maxBytes) return 'size';
  return null;
}

/** An upload's state: `waiting` for its turn, `uploading`, `done` or `failed`. */
export type UploadStatus = 'waiting' | 'uploading' | 'done' | 'failed';

export interface UploadLike {
  status: UploadStatus;
}

export interface UploadCounts {
  total: number;
  done: number;
  failed: number;
  /** Uploading or waiting. */
  running: number;
}

/** What the footer counts ("2 of 4 uploaded") and whether anything still runs. */
export function uploadCounts(files: readonly UploadLike[]): UploadCounts {
  const done = files.filter((f) => f.status === 'done').length;
  const failed = files.filter((f) => f.status === 'failed').length;
  return { total: files.length, done, failed, running: files.length - done - failed };
}

/** Seconds left at the current speed, rounded up (0 when done, null before there is a speed). */
export function secondsLeft(loaded: number, total: number, bytesPerSecond: number): number | null {
  if (loaded >= total) return 0;
  if (!(bytesPerSecond > 0)) return null;
  return Math.ceil((total - loaded) / bytesPerSecond);
}

/** The share uploaded, 0 to 100, whole. */
export function uploadPercent(loaded: number, total: number): number {
  return total > 0 ? Math.min(100, Math.max(0, Math.round((loaded / total) * 100))) : 0;
}
