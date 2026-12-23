import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
        className="fixed bottom-20 sm:bottom-6 inset-x-3 sm:inset-x-auto sm:right-6 z-[100] flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const isErr = item.type === 'error';
            const isSuccess = item.type === 'success';
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                className={`pointer-events-auto relative overflow-hidden flex items-center gap-3 px-4 py-3.5 rounded-2xl border shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22)] text-sm bg-white/95 backdrop-blur-xl ${
                  isErr
                    ? 'border-crimson/25'
                    : isSuccess
                    ? 'border-emerald/25'
                    : 'border-slate-200/90'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 inset-y-0 w-1 ${
                    isErr ? 'bg-crimson' : isSuccess ? 'bg-emerald' : 'bg-cobalt'
                  }`}
                />

                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isErr
                      ? 'bg-red-50 text-crimson'
                      : isSuccess
                      ? 'bg-emerald-50 text-emerald'
                      : 'bg-blue-50 text-cobalt'
                  }`}
                >
                  {isErr ? (
                    <AlertCircle className="w-4 h-4" />
                  ) : isSuccess ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Info className="w-4 h-4" />
                  )}
                </span>

                <span className="flex-1 text-xs sm:text-sm font-medium leading-snug text-ink">
                  {item.message}
                </span>

                <button
                  type="button"
                  onClick={() => removeToast(item.id)}
                  className="p-1 rounded-full text-slate-400 hover:text-ink hover:bg-slate-100 transition-colors shrink-0"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
