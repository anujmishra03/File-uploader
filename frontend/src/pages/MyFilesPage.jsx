import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, FolderOpen, SearchX } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import { TableSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Pagination from '../components/ui/Pagination';
import FileToolbar from '../components/files/FileToolbar';
import FileTable from '../components/files/FileTable';
import FileGrid from '../components/files/FileGrid';
import FileActionDialogs from '../components/files/FileActionDialogs';
import { useFiles } from '../hooks/useFiles';
import { useFileActions } from '../hooks/useFileActions';

export default function MyFilesPage() {
  const [view, setView] = useState('table');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const {
    files,
    pagination,
    filters,
    loading,
    error,
    fetchFiles,
    updateFilters,
    goToPage,
  } = useFiles();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput), 400);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    updateFilters({ search: debouncedSearch, page: 1 });
  }, [debouncedSearch, updateFilters]);

  const handleDeleted = useCallback(() => {
    const remaining = Math.max(0, pagination.totalFiles - 1);
    const lastPage = Math.max(1, Math.ceil(remaining / filters.limit));
    if (filters.page > lastPage && filters.page > 1) {
      goToPage(filters.page - 1);
    } else {
      fetchFiles();
    }
  }, [pagination.totalFiles, filters.limit, filters.page, goToPage, fetchFiles]);

  const actions = useFileActions({ onDeleted: handleDeleted });
  const hasActiveFilters = Boolean(filters.search || filters.format);

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    updateFilters({ search: '', format: '', sort: 'newest', page: 1 });
  };

  return (
    <>
      <PageHeader
        title="My Files"
        description="Search, preview details, download and delete your private uploads."
        actions={
          <Link to="/upload">
            <Button>
              <UploadCloud className="h-4 w-4" />
              Upload file
            </Button>
          </Link>
        }
      />

      <FileToolbar
        search={searchInput}
        onSearchChange={setSearchInput}
        format={filters.format}
        onFormatChange={(format) => updateFilters({ format, page: 1 })}
        sort={filters.sort}
        onSortChange={(sort) => updateFilters({ sort, page: 1 })}
        view={view}
        onViewChange={setView}
      />

      <div className="mt-5">
        {loading ? (
          <TableSkeleton rows={Math.min(filters.limit, 8)} />
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => fetchFiles()} />
        ) : files.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              icon={SearchX}
              title="No matching files"
              description="Try a different filename or clear your search and format filters."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={FolderOpen}
              title="Your vault is empty"
              description="Upload a PNG, JPG, JPEG or PDF file (up to 5 MB) to get started."
              action={
                <Link to="/upload">
                  <Button>
                    <UploadCloud className="h-4 w-4" />
                    Upload a file
                  </Button>
                </Link>
              }
            />
          )
        ) : (
          <div className="card-base overflow-hidden">
            {view === 'table' ? (
              <FileTable
                files={files}
                onDetails={actions.setDetailsFile}
                onDownload={actions.handleDownload}
                onDelete={actions.requestDelete}
                busyId={actions.busyId}
                embedded
              />
            ) : (
              <div className="p-4">
                <FileGrid
                  files={files}
                  onDetails={actions.setDetailsFile}
                  onDownload={actions.handleDownload}
                  onDelete={actions.requestDelete}
                  busyId={actions.busyId}
                />
              </div>
            )}
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              totalFiles={pagination.totalFiles}
              onPageChange={goToPage}
            />
          </div>
        )}
      </div>

      <FileActionDialogs actions={actions} />
    </>
  );
}
