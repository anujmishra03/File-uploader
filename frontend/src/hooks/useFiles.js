import { useCallback, useEffect, useRef, useState } from 'react';
import { listFiles } from '../api/filesApi';
import { DEFAULT_PAGE_SIZE } from '../constants/files';

const FILTER_KEYS = ['page', 'limit', 'search', 'format', 'sort'];

function isPlainFilterOverride(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if ('nativeEvent' in value || 'target' in value || '_id' in value) return false;
  return FILTER_KEYS.some((key) => key in value);
}

/**
 * Manages file listing state. Deliberately no polling: the backend applies its
 * 10-request / 15-minute rate limiter to GET /api/upload as well as uploads.
 */
export function useFiles(initialFilters = {}) {
  const [files, setFiles] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalFiles: 0,
  });
  const [filters, setFilters] = useState({
    page: 1,
    limit: initialFilters.limit || DEFAULT_PAGE_SIZE,
    search: initialFilters.search || '',
    format: initialFilters.format || '',
    sort: initialFilters.sort || 'newest',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  useEffect(() => {
    return () => {
      // Invalidate any in-flight request when the consumer unmounts.
      requestId.current += 1;
    };
  }, []);

  const fetchFiles = useCallback(async (overrideFilters) => {
    const active = isPlainFilterOverride(overrideFilters)
      ? { ...filters, ...overrideFilters }
      : filters;
    const id = ++requestId.current;
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: active.page,
        limit: active.limit,
        sort: active.sort,
      };
      if (active.search?.trim()) params.search = active.search.trim().slice(0, 100);
      if (active.format) params.format = active.format;

      const data = await listFiles(params);
      if (id !== requestId.current) return; // Ignore stale responses

      setFiles(Array.isArray(data.files) ? data.files : []);
      setPagination({
        currentPage: data.currentPage ?? active.page,
        totalPages: data.totalPages ?? 0,
        totalFiles: data.totalFiles ?? 0,
      });
      return data;
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err);
      return null;
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters.page,
    filters.limit,
    filters.search,
    filters.format,
    filters.sort,
  ]);

  const updateFilters = useCallback((patch) => {
    setFilters((current) => {
      const next = { ...current, ...patch };
      const unchanged = FILTER_KEYS.every((key) => next[key] === current[key]);
      return unchanged ? current : next;
    });
  }, []);

  const goToPage = useCallback(
    (page) => {
      const target = Math.max(1, page);
      setFilters((current) => (current.page === target ? current : { ...current, page: target }));
    },
    []
  );

  return {
    files,
    pagination,
    filters,
    loading,
    error,
    fetchFiles,
    updateFilters,
    goToPage,
  };
}
