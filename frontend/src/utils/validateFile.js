import {
  ALLOWED_EXTENSIONS,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE,
} from '../constants/files';
import { formatBytes } from './formatBytes';

/**
 * Frontend pre-validation to give instant feedback and avoid wasting rate-limit
 * quota. The backend performs authoritative binary-signature validation too.
 */
export function validateSelectedFile(file) {
  if (!file) return 'Please choose a file to upload.';

  const extension = file.name.includes('.')
    ? file.name.split('.').pop().toLowerCase()
    : '';

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return 'Only PNG, JPG, JPEG and PDF files are allowed.';
  }

  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
    return 'Only PNG, JPG, JPEG and PDF files are allowed.';
  }

  if (file.size === 0) {
    return 'This file is empty. Please choose a different file.';
  }

  if (file.size > MAX_FILE_SIZE) {
    return `File is too large (${formatBytes(file.size)}). Maximum allowed size is ${formatBytes(MAX_FILE_SIZE)}.`;
  }

  return null;
}
