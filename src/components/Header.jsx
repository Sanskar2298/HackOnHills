import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useEnergyStore from '../store/energyStore';

export default function Header() {
  const navigate = useNavigate();
  const { mode, setMode, weatherFactor, setWeatherFactor, simulationSpeed, setSimulationSpeed } = useEnergyStore();
  const modes = ["Economy", "Eco", "Balanced"];
  const [darkMode, setDarkMode] = useState(false);
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 glass-card border-b border-white/20 dark:border-slate-700/30 backdrop-blur-xl">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <motion.div
                className="relative"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  EnerSwitch AI ⚡
                </h1>
                <motion.div
                  className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"
                  animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.div>
              <p className="hidden lg:block text-sm text-gray-600 dark:text-gray-400 font-medium">
                Smart Multi-Source Energy Management Simulator
              </p>
            </div>
            
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              {/* Controls Toggle */}
              <button
                onClick={() => setShowControls(!showControls)}
                className="px-3 py-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-600 hover:from-gray-200 hover:to-gray-300 dark:hover:from-slate-600 dark:hover:to-slate-500 rounded-lg text-gray-700 dark:text-gray-200 font-medium transition-all text-sm shadow-sm hover:shadow-md"
              >
                {showControls ? '▲' : '▼'} Controls
              </button>

              {/* Dark Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 transition-all duration-200"
                aria-label="Toggle dark mode"
              >
                {darkMode ? '🌙' : '☀️'}
              </button>

              {/* Configuration Button */}
              <button
                onClick={() => navigate('/config')}
                className="px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-600 hover:from-gray-200 hover:to-gray-300 dark:hover:from-slate-600 dark:hover:to-slate-500 rounded-lg text-gray-700 dark:text-gray-200 font-medium transition-all text-sm shadow-sm hover:shadow-md"
              >
                <span className="hidden sm:inline">⚙️ </span>Config
              </button>

              {/* Mode Selector */}
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs font-medium text-gray-600 dark:text-gray-400">Mode:</span>
                <motion.div
                  className="flex rounded-xl bg-gray-100 dark:bg-slate-800 p-1 shadow-inner"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {modes.map((m) => (
                    <motion.button
                      key={m}
                      onClick={() => setMode(m)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
                        mode === m
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {m}
                    </motion.button>
                  ))}
                </motion.div>
              </div>
            </div>
          </div>

          {/* Expandable Controls */}
          <motion.div
            initial={false}
            animate={{
              height: showControls ? 'auto' : 0,
              opacity: showControls ? 1 : 0
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="pt-4 mt-4 border-t border-gray-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Weather Slider */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                  Weather Factor: {Math.round(weatherFactor * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={weatherFactor}
                  onChange={(e) => setWeatherFactor(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Adjusts solar & wind generation (0-100%)
                </p>
              </div>

              {/* Simulation Speed */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                  Simulation Speed: {simulationSpeed}x
                </label>
                <div className="flex gap-2">
                  {[1, 2, 4].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => setSimulationSpeed(speed)}
                      className={`flex-1 px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                        simulationSpeed === speed
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                          : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </header>
    </>
  );
}
