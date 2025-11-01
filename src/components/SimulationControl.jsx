import { motion } from 'framer-motion';
import useEnergyStore from '../store/energyStore';

export default function SimulationControl() {
  const {
    simulationRunning,
    currentStep,
    startSimulation,
    pauseSimulation,
    stepOnce,
    reset
  } = useEnergyStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card rounded-2xl p-6 hover:shadow-xl transition-shadow duration-300"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
          Control Panel
        </h2>
        <motion.div
          className={`w-3 h-3 rounded-full ${simulationRunning ? 'bg-green-500' : 'bg-gray-400'}`}
          animate={simulationRunning ? { scale: [1, 1.2, 1], opacity: [1, 0.8, 1] } : {}}
          transition={{ duration: 2, repeat: simulationRunning ? Infinity : 0 }}
        />
      </div>

      <div className="space-y-5">
        {/* Current Step Display */}
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="relative overflow-hidden rounded-xl p-5 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-900/30 dark:via-purple-900/30 dark:to-pink-900/30 border border-indigo-200/50 dark:border-indigo-700/50"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
          <div className="relative">
            <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
              Current Time Step
            </p>
            <motion.p
              key={currentStep}
              initial={{ scale: 1.2, color: '#6366f1' }}
              animate={{ scale: 1, color: 'inherit' }}
              transition={{ duration: 0.3 }}
              className="text-3xl sm:text-4xl font-bold number-display bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
            >
              {currentStep}
            </motion.p>
          </div>
        </motion.div>

        {/* Control Buttons */}
        <div className="space-y-3">
          <motion.button
            onClick={() => {
              if (simulationRunning) {
                pauseSimulation();
              } else {
                startSimulation();
              }
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`group w-full px-4 py-3.5 rounded-xl font-semibold text-white transition-all duration-300 shadow-lg hover:shadow-xl ${
              simulationRunning
                ? 'bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 hover:from-orange-600 hover:via-red-600 hover:to-orange-700'
                : 'bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:from-green-600 hover:via-emerald-600 hover:to-teal-600'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              {simulationRunning ? (
                <>
                  <span>⏸</span>
                  <span>Pause Simulation</span>
                </>
              ) : (
                <>
                  <span>▶</span>
                  <span>Start Simulation</span>
                </>
              )}
            </span>
          </motion.button>

          <motion.button
            onClick={stepOnce}
            disabled={simulationRunning}
            whileHover={!simulationRunning ? { scale: 1.02 } : {}}
            whileTap={!simulationRunning ? { scale: 0.98 } : {}}
            className="group w-full px-4 py-3.5 rounded-xl font-semibold bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600 hover:from-blue-600 hover:via-cyan-600 hover:to-blue-700 text-white transition-all duration-300 shadow-lg hover:shadow-xl disabled:from-gray-300 disabled:via-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:opacity-50"
          >
            <span className="flex items-center justify-center gap-2">
              <span>⏭</span>
              <span>Step Once</span>
            </span>
          </motion.button>

          <motion.button
            onClick={reset}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group w-full px-4 py-3.5 rounded-xl font-semibold bg-gradient-to-r from-red-500 via-rose-500 to-red-600 hover:from-red-600 hover:via-rose-600 hover:to-red-700 text-white transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <span className="flex items-center justify-center gap-2">
              <span>🔄</span>
              <span>Reset</span>
            </span>
          </motion.button>
        </div>

        {/* Status Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="pt-5 border-t border-gray-200 dark:border-slate-700"
        >
          <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50/50 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-700/50">
            <span className="text-lg">ℹ️</span>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              {simulationRunning ? (
                <>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">Running:</span> Data updates every 2 seconds automatically.
                </>
              ) : (
                <>
                  <span className="font-semibold text-gray-700 dark:text-gray-300">Paused:</span> Use "Step Once" to generate data manually.
                </>
              )}
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
