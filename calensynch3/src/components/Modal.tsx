import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full md:max-w-xl bg-surface-container rounded-t-[2rem] md:rounded-2xl p-8 shadow-2xl border border-outline-variant/20 max-h-[92vh] overflow-y-auto no-scrollbar"
          >
            {/* Mobile Drag Handle */}
            <div className="w-12 h-1.5 bg-outline-variant/30 rounded-full mx-auto mb-8 md:hidden" />
            
            <div className="flex justify-between items-center mb-8">
              <h3 className="serif-accent text-2xl text-on-surface">{title}</h3>
              <button
                onClick={onClose}
                className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors"
              >
                close
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
