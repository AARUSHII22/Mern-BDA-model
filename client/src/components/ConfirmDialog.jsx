import { AlertTriangle, Loader2 } from 'lucide-react';
import Modal from './Modal';

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title         = 'Are you sure?',
  message       = 'This action cannot be undone.',
  confirmLabel  = 'Delete',
  isLoading     = false,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <div className="flex flex-col items-center text-center gap-3 pb-2">
      {/* Warning icon */}
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
        <AlertTriangle size={24} className="text-red-500" strokeWidth={2} />
      </div>

      {/* Title */}
      <p className="font-semibold text-gray-800 text-base">{title}</p>

      {/* Message */}
      {message && (
        <p className="text-gray-500 text-sm leading-relaxed">{message}</p>
      )}
    </div>

    {/* Action buttons */}
    <div className="flex gap-3 mt-4">
      <button
        className="btn-secondary flex-1"
        onClick={onClose}
        disabled={isLoading}
      >
        Cancel
      </button>

      <button
        className="btn-danger flex-1 flex items-center justify-center gap-2"
        onClick={onConfirm}
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            Deleting…
          </>
        ) : (
          confirmLabel
        )}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
