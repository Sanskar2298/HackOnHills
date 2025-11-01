import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useEnergyStore from '../store/energyStore';

export default function Configuration() {
  const navigate = useNavigate();
  const { config, updateConfig } = useEnergyStore();
  const [localConfig, setLocalConfig] = useState(config);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    updateConfig(localConfig);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      navigate('/');
    }, 1500);
  };

  const updateCapacity = (source, value) => {
    setLocalConfig({
      ...localConfig,
      capacities: {
        ...localConfig.capacities,
        [source]: parseFloat(value) || 0
      }
    });
  };

  const updateCost = (source, value) => {
    setLocalConfig({
      ...localConfig,
      costs: {
        ...localConfig.costs,
        [source]: parseFloat(value) || 0
      }
    });
  };

  const updateThreshold = (type, value) => {
    setLocalConfig({
      ...localConfig,
      switchThresholds: {
        ...localConfig.switchThresholds,
        [type]: parseFloat(value) || 0
      }
    });
  };

  const sourceConfigs = {
    solar: { icon: '☀️', gradient: 'from-yellow-400 to-orange-500', color: 'yellow' },
    wind: { icon: '💨', gradient: 'from-green-400 to-emerald-500', color: 'green' },
    hydro: { icon: '💧', gradient: 'from-blue-400 to-cyan-500', color: 'blue' },
    grid: { icon: '🔌', gradient: 'from-gray-400 to-slate-500', color: 'gray' }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900 -z-10" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b border-white/20 dark:border-slate-700/30 backdrop-blur-xl">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Configuration Settings
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium mt-1">
                Customize energy source parameters
              </p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-600 hover:from-gray-200 hover:to-gray-300 dark:hover:from-slate-600 dark:hover:to-slate-500 rounded-lg text-gray-700 dark:text-gray-200 font-medium transition-all shadow-sm hover:shadow-md"
            >
              ← Back
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-5xl">
        <div className="glass-card rounded-2xl p-6 sm:p-8 space-y-8 animate-fade-in">
          {/* Success Message */}
          {showSuccess && (
            <div className="fixed top-20 right-4 z-50 animate-slide-down">
              <div className="glass-card rounded-xl p-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-xl">
                <p className="font-semibold">✓ Configuration saved successfully!</p>
              </div>
            </div>
          )}

          {/* Source Capacities */}
          <section className="animate-slide-up">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500">
                <span className="text-2xl">⚡</span>
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Source Capacities (kW)
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['solar', 'wind', 'hydro', 'grid'].map((source) => {
                const sourceConfig = sourceConfigs[source];
                return (
                  <div 
                    key={source}
                    className="p-4 rounded-xl bg-gradient-to-r from-white/50 to-white/30 dark:from-slate-800/50 dark:to-slate-700/30 border border-gray-200/50 dark:border-slate-700/50 hover:shadow-lg transition-all"
                  >
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                      <span className="mr-2">{sourceConfig.icon}</span>
                      {source}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={localConfig.capacities[source]}
                        onChange={(e) => updateCapacity(source, e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-lg border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all number-display"
                      />
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">kW</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Cost per kWh */}
          <section className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500">
                <span className="text-2xl">💰</span>
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                Cost per kWh (₹)
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['solar', 'wind', 'hydro', 'grid'].map((source) => {
                const sourceConfig = sourceConfigs[source];
                return (
                  <div 
                    key={source}
                    className="p-4 rounded-xl bg-gradient-to-r from-white/50 to-white/30 dark:from-slate-800/50 dark:to-slate-700/30 border border-gray-200/50 dark:border-slate-700/50 hover:shadow-lg transition-all"
                  >
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                      <span className="mr-2">{sourceConfig.icon}</span>
                      {source}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={localConfig.costs[source]}
                        onChange={(e) => updateCost(source, e.target.value)}
                        className="flex-1 px-4 py-2.5 rounded-lg border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 font-semibold focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all number-display"
                      />
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">₹/kWh</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Switching Thresholds */}
          <section className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500">
                <span className="text-2xl">⚙️</span>
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Switching Thresholds
              </h2>
            </div>
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200/50 dark:border-blue-700/50">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Cost Difference Threshold
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={localConfig.switchThresholds.costDifference}
                    onChange={(e) => updateThreshold('costDifference', e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-lg border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all number-display"
                  />
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">₹/kWh</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Switch sources if cost difference exceeds this threshold
                </p>
              </div>

              <div className="p-5 rounded-xl bg-gradient-to-r from-purple-50/50 to-pink-50/50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200/50 dark:border-purple-700/50">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Availability Threshold
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={localConfig.switchThresholds.availabilityThreshold}
                    onChange={(e) => updateThreshold('availabilityThreshold', e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-lg border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all number-display"
                  />
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">kW</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Minimum available power required to consider a source
                </p>
              </div>
            </div>
          </section>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200 dark:border-slate-700 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={handleSave}
              className="flex-1 px-6 py-3.5 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
            >
              <span className="flex items-center justify-center gap-2">
                <span>💾</span>
                <span>Save Configuration</span>
              </span>
            </button>
            <button
              onClick={() => setLocalConfig(config)}
              className="flex-1 px-6 py-3.5 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-600 hover:from-gray-300 hover:to-gray-400 dark:hover:from-slate-600 dark:hover:to-slate-500 text-gray-700 dark:text-gray-200 font-semibold rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
            >
              <span className="flex items-center justify-center gap-2">
                <span>🔄</span>
                <span>Reset to Defaults</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
