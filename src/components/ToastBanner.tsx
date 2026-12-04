import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  type: 'success' | 'error' | 'info';
  text: string;
}

export const ToastBanner: React.FC<{
  toast: ToastMessage | null;
  onDismiss: () => void;
}> = ({ toast, onDismiss }) => {
  const styles =
    toast?.type === 'success'
      ? 'bg-[#EAF9F3] border-[#18A673]/30 text-[#116E4C]'
      : toast?.type === 'error'
        ? 'bg-[#FEECEC] border-[#E52424]/30 text-[#A81818]'
        : 'bg-[#EAF4FF] border-[#0757C9]/30 text-[#063B8F]';

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.text}
          role="status"
          initial={{ opacity: 0, y: 18, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className={`fixed bottom-20 lg:bottom-5 right-4 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)] rounded-[16px] border px-4 py-3 shadow-lg flex items-start gap-3 ${styles}`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#18A673]" />
          ) : (
            <AlertCircle
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                toast.type === 'error' ? 'text-[#E52424]' : 'text-[#0757C9]'
              }`}
            />
          )}
          <p className="text-sm font-medium flex-1 leading-snug">{toast.text}</p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup notifikasi"
            className="p-1 rounded-lg hover:bg-black/5 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
