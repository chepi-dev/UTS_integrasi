import { AlertCircle, X } from 'lucide-react';

export default function ErrorAlert({ error, onClose }) {
  if (!error) return null;

  return (
    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start justify-between gap-3 text-red-700">
      <div className="flex items-start gap-2.5">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold">
            {error.status ? `[${error.status}] ` : ''}
            {error.title}
          </p>
          <p className="mt-0.5 text-xs text-red-600">{error.detail}</p>
        </div>
      </div>
      {onClose && (
        <button onClick={onClose} className="text-red-400 hover:text-red-600 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}