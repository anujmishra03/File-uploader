import { useCallback, useState } from 'react';
import { deleteFile, downloadFile } from '../api/filesApi';
import { useToast } from '../context/ToastContext';

export function useFileActions({ onDeleted } = {}) {
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);
  const [detailsFile, setDetailsFile] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDownload = useCallback(
    async (file) => {
      setBusyId(file._id);
      try {
        await downloadFile(file);
        toast.success('Download started', `${file.originalName} has been saved.`);
      } catch (error) {
        if (error.code === 'DOWNLOAD_CORS_FALLBACK') {
          const safeFallback =
            typeof error.fallbackUrl === 'string' &&
            /^https?:\/\//i.test(error.fallbackUrl);
          toast.error(
            'Direct download unavailable',
            error.message,
            safeFallback
              ? {
                  action: {
                    label: 'Open file in new tab',
                    onClick: () =>
                      window.open(error.fallbackUrl, '_blank', 'noopener,noreferrer'),
                  },
                }
              : undefined
          );
        } else {
          toast.error('Download failed', error.message);
        }
      } finally {
        setBusyId(null);
      }
    },
    [toast]
  );

  const requestDelete = useCallback((file) => setDeleteTarget(file), []);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const data = await deleteFile(deleteTarget._id);
      toast.success(
        'File deleted',
        data?.message || `${deleteTarget.originalName} was removed.`
      );
      setDeleteTarget(null);
      onDeleted?.(deleteTarget);
    } catch (error) {
      toast.error('Could not delete file', error.message);
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, onDeleted, toast]);

  return {
    busyId,
    detailsFile,
    setDetailsFile,
    deleteTarget,
    setDeleteTarget,
    deleting,
    handleDownload,
    requestDelete,
    confirmDelete,
  };
}
