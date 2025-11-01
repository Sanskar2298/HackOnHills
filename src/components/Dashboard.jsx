import { useEffect } from 'react';
import { motion } from 'framer-motion';
import useEnergyStore from '../store/energyStore';
import { generateRealisticEnergyData } from '../utils/simulator';
import Header from './Header';
import StatusCards from './StatusCards';
import WeatherWidget from './WeatherWidget';
import ChartsSection from './ChartsSection';
import SwitchingLogTable from './SwitchingLogTable';
import SimulationControl from './SimulationControl';
import Toast from './Toast';
import Footer from './Footer';

export default function Dashboard() {
  const { currentStatus, demandData, addDataPoint, weatherFactor } = useEnergyStore();

  // Initialize with multiple data points if empty (for charts to display)
  useEffect(() => {
    if (demandData.length === 0) {
      const store = useEnergyStore.getState();
      // Generate 5 initial data points so charts have something to display
      for (let i = 0; i < 5; i++) {
        const initialData = generateRealisticEnergyData(store.config, store.mode, i, store.weatherFactor);
        addDataPoint(initialData);
      }
    }
  }, [demandData.length, addDataPoint]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900 -z-10" />
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-30 dark:opacity-10" />
      
      <Header />
      <Toast />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Status Cards and Weather Widget */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-5 gap-6"
        >
          <div className="lg:col-span-4">
            <StatusCards />
          </div>
          <div>
            <WeatherWidget />
          </div>
        </motion.div>

        {/* Charts Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <ChartsSection />
        </motion.div>

        {/* Switching Log Table and Control Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-2">
            <SwitchingLogTable />
          </div>
          <div>
            <SimulationControl />
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
