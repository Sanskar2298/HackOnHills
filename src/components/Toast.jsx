import { motion, AnimatePresence } from 'framer-motion';
import useEnergyStore from '../store/energyStore';

export default function Toast() {
  const { toast } = useEnergyStore();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed top-20 right-4 z-50"
        >
          <div className="glass-card rounded-xl p-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-2xl backdrop-blur-xl border border-white/20">
            <div className="flex items-center gap-3">
              <span className="text-xl">✓</span>
              <p className="font-semibold">{toast}</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


