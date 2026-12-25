import ConfirmDialog from '../ui/ConfirmDialog';
import FileDetailsModal from './FileDetailsModal';

export default function FileActionDialogs({ actions }) {
  return (
    <>
      {actions.detailsFile && (
        <FileDetailsModal
          file={actions.detailsFile}
          onClose={() => actions.setDetailsFile(null)}
          onDownload={actions.handleDownload}
        />
      )}
      <ConfirmDialog
        open={Boolean(actions.deleteTarget)}
        onClose={() => actions.setDeleteTarget(null)}
        onConfirm={actions.confirmDelete}
        loading={actions.deleting}
        title="Delete this file?"
        description={`"${actions.deleteTarget?.originalName || ''}" will be permanently removed from Cloudinary and your account. This action cannot be undone.`}
        confirmLabel="Delete file"
      />
    </>
  );
}
