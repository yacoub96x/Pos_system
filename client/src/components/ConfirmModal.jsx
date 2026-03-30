import { X, AlertTriangle } from 'lucide-react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger' }) => {
  if (!isOpen) return null;

  const typeStyles = {
    danger: 'bg-red-50 text-red-600 border-red-100',
    warning: 'bg-amber-50 text-amber-600 border-amber-100',
    info: 'bg-blue-50 text-blue-600 border-blue-100'
  };

  const btnStyles = {
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    warning: 'bg-amber-600 hover:bg-amber-700 text-white',
    info: 'bg-blue-600 hover:bg-blue-700 text-white'
  };

  return (
    <div className="fixed inset-0 bg-surface-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl border ${typeStyles[type]}`}>
              <AlertTriangle size={24} />
            </div>
            <button onClick={onClose} className="p-2 text-surface-400 hover:text-surface-700 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>
          
          <h2 className="text-xl font-bold text-surface-900 mb-2">{title}</h2>
          <p className="text-surface-500 text-sm leading-relaxed">
            {message}
          </p>
        </div>

        <div className="flex gap-3 p-6 bg-surface-50 border-t border-surface-100">
          <button 
            onClick={onClose} 
            className="flex-1 px-4 py-2.5 rounded-xl font-medium text-surface-700 hover:bg-surface-200 transition-colors"
          >
            {cancelText}
          </button>
          <button 
            onClick={() => {
              onConfirm();
              onClose();
            }} 
            className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-black/5 ${btnStyles[type]}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
