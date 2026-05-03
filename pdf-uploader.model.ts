import { SafeResourceUrl } from '@angular/platform-browser';

/**
 * Optional configuration object pattern (alternative to individual @Inputs).
 * Useful if you want to pass a single config object instead of separate inputs.
 */
export interface PdfUploadConfig {
  maxSizeMB?: number;
  acceptedTypes?: string[];
  showPreview?: boolean;
}

/**
 * Metadata emitted to the parent when a valid file is selected.
 */
export interface PdfFileMeta {
  name: string;
  size: number;            // raw size in bytes
  sizeFormatted: string;   // e.g., "1.23 MB"
  type: string;            // MIME type
  lastModified: number;
  file: File;              // the actual File object (for upload)
  previewUrl: SafeResourceUrl | string;
}

/**
 * Error payload emitted when validation fails.
 */
export interface PdfUploadError {
  code: PdfUploadErrorCode;
  message: string;
  file?: File;
}

export type PdfUploadErrorCode =
  | 'INVALID_TYPE'
  | 'FILE_TOO_LARGE'
  | 'NO_FILE'
  | 'MULTIPLE_FILES';
