export interface ImageFile {
  file: File;
  preview: string;
  name: string;
  size: number;
  type: string;
}

export type UploadState = 'idle' | 'uploading' | 'success' | 'error';

export interface ImageValidationError {
  type: 'file-size' | 'file-type' | 'file-count' | 'unknown';
  message: string;
}

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic'] as const;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes