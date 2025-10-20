import React from 'react';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'primary' | 'danger';
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'primary',
}) => {
  if (!isOpen) return null;

  const confirmButtonClasses = {
    primary: 'bg-primary text-white hover:bg-primary-focus',
    danger: 'bg-red-500 text-white hover:bg-red-600',
  };

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div
        className="bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-xl shadow-glass w-full max-w-sm m-4 p-6 transform animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center">
            <div className={`flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full ${confirmVariant === 'danger' ? 'bg-red-100 dark:bg-red-500/20' : 'bg-primary/10 dark:bg-primary/20'} mr-3`}>
                <i className={`fa-duotone fa-triangle-exclamation text-2xl ${confirmVariant === 'danger' ? 'text-red-600 dark:text-red-400' : 'text-primary'}`} aria-hidden="true"></i>
            </div>
            <h3 id="dialog-title" className="text-xl font-bold text-slate-800 dark:text-slate-100">{title}</h3>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 p-1 -mr-2 -mt-1">
            <i className="fa-duotone fa-xmark text-2xl"></i>
          </button>
        </div>
        <div className="text-slate-600 dark:text-slate-300 mb-6">
          {message}
        </div>
        <div className="mt-6 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg bg-slate-200/70 dark:bg-slate-600/70 text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-300/70 dark:hover:bg-slate-500/70 transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className={`px-4 py-2.5 rounded-lg font-semibold transition-colors shadow ${confirmButtonClasses[confirmVariant]}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
        @keyframes scale-in { 0% { opacity: 0; transform: scale(0.95); } 100% { opacity: 1; transform: scale(1); } }
        .animate-scale-in { animation: scale-in 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ConfirmationDialog;