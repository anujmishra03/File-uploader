export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB — enforced by backend Multer

export const ALLOWED_EXTENSIONS = ['png', 'jpg', 'jpeg', 'pdf'];

export const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'application/pdf'];

export const FORMAT_FILTERS = [
  { value: '', label: 'All formats' },
  { value: 'png', label: 'PNG' },
  { value: 'jpg', label: 'JPG' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'pdf', label: 'PDF' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'largest', label: 'Largest first' },
  { value: 'smallest', label: 'Smallest first' },
];

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_SEARCH_LENGTH = 100;
