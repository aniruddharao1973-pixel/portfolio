import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, Send } from 'lucide-react';

export function StatefulButton({
  status = 'idle', // 'idle' | 'loading' | 'success'
  idleLabel = 'Send Enquiry',
  loadingLabel = 'Sending...',
  successLabel = 'Enquiry Sent',
  className = '',
  type = 'submit',
  disabled = false,
}) {
  const isSuccess = status === 'success';
  const isLoading = status === 'loading';

  return (
    <motion.button
      type={type}
      disabled={disabled || isLoading}
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-medium transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-cobalt focus:ring-offset-2 ${
        isSuccess
          ? 'bg-emerald text-white'
          : 'bg-cobalt text-white hover:bg-cobaltHover disabled:opacity-60'
      } ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isLoading ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{loadingLabel}</span>
          </motion.span>
        ) : isSuccess ? (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{successLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{idleLabel}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
