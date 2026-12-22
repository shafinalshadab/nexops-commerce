import React from 'react';
import { useApp } from '../context/AppContext.js';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map(toast => {
          let Icon = Info;
          let colorClasses = 'bg-[#121212] border-slate-800 text-slate-100 shadow-2xl';

          if (toast.type === 'success') {
            Icon = CheckCircle2;
            colorClasses = 'bg-[#121212] border-emerald-500/40 text-emerald-300 shadow-2xl';
          } else if (toast.type === 'error') {
            Icon = AlertCircle;
            colorClasses = 'bg-[#121212] border-rose-500/40 text-rose-300 shadow-2xl';
          } else if (toast.type === 'warning') {
            Icon = AlertTriangle;
            colorClasses = 'bg-[#121212] border-amber-500/40 text-amber-300 shadow-2xl';
          }

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-xl backdrop-blur-md ${colorClasses}`}
            >
              <Icon className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1 text-sm font-medium leading-relaxed">{toast.message}</div>
              <button
                onClick={() => removeToast(toast.id)}
                className="shrink-0 p-1 hover:bg-white/10 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
