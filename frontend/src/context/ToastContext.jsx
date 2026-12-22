import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 4200) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error: (msg) => addToast(msg, 'error', 5500),
    info: (msg) => addToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 sm:bottom-6 inset-x-3 sm:inset-x-auto sm:right-5 z-[100] flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none"
      >
        {toasts.map((item) => {
          const isErr = item.type === 'error';
          const isSuccess = item.type === 'success';
          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-2xl border shadow-lg text-sm bg-white/95 backdrop-blur-md ${
                isErr
                  ? 'border-crimson/40 text-crimson'
                  : isSuccess
                  ? 'border-emerald/40 text-ink'
                  : 'border-hairline text-ink'
              }`}
            >
              {isErr ? (
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-crimson" />
              ) : isSuccess ? (
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald" />
              ) : (
                <Info className="w-4 h-4 mt-0.5 shrink-0 text-cobalt" />
              )}
              <span className="flex-1 leading-snug text-ink">{item.message}</span>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                className="text-muted hover:text-ink"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
