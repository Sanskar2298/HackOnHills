import { motion } from 'framer-motion';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="mt-16 py-8 border-t border-gray-200 dark:border-slate-700"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center gap-2">
          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
            Built at Hackathon {currentYear} by Team EnerSwitch AI
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            Smart Multi-Source Energy Management Simulator
          </p>
        </div>
      </div>
    </motion.footer>
  );
}


