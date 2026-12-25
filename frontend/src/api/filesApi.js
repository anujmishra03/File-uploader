import { apiClient, getStoredToken, triggerUnauthorized } from './client';
import { API_ENDPOINTS } from '../constants/endpoints';

export async function listFiles(params = {}) {
  const { data } = await apiClient.get(API_ENDPOINTS.FILES, { params });
  return data;
}

export async function getFile(id) {
  const { data } = await apiClient.get(API_ENDPOINTS.fileById(id));
  return data;
}

export async function uploadFile(file, onProgress) {
  const formData = new FormData();
  // Backend Multer expects the exact field name "file"
  formData.append('file', file);

  const { data } = await apiClient.post(API_ENDPOINTS.FILES, formData, {
    timeout: 120000,
    onUploadProgress: (event) => {
      if (typeof onProgress === 'function' && event.total) {
        onProgress(Math.min(100, Math.round((event.loaded * 100) / event.total)));
      }
    },
  });
  return data;
}

export async function deleteFile(id) {
  const { data } = await apiClient.delete(API_ENDPOINTS.fileById(id));
  return data;
}

/**
 * The backend's download endpoint requires the Bearer header and responds with
 * a 302 redirect to the Cloudinary URL (no Content-Disposition). We fetch with
 * auth headers and save the blob using the original filename.
 *
 * If Cloudinary's cross-origin redirect blocks the fetch, we throw a typed error
 * carrying the file URL so the UI can offer an honest fallback instead of
 * pretending the download succeeded.
 */
export async function downloadFile(file) {
  if (!file?._id) {
    throw new Error('Missing file identifier. Cannot download this file.');
  }

  const token = getStoredToken();
  let response;

  try {
    response = await fetch(
      `${apiClient.defaults.baseURL}${API_ENDPOINTS.downloadById(file._id)}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        redirect: 'follow',
      }
    );
  } catch {
    const fallbackError = new Error(
      'Your browser blocked the cross-origin download. You can open the file directly instead.'
    );
    fallbackError.code = 'DOWNLOAD_CORS_FALLBACK';
    fallbackError.fallbackUrl = file.url;
    throw fallbackError;
  }

  if (!response.ok) {
    let message = 'Could not download this file.';
    try {
      const body = await response.json();
      if (typeof body?.message === 'string') message = body.message;
    } catch {
      // Non-JSON error body
    }
    const error = new Error(message);
    error.status = response.status;
    if (response.status === 401) triggerUnauthorized();
    throw error;
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = file.originalName || 'download';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
}
