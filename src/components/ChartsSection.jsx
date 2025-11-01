import {
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { motion } from 'framer-motion';
import useEnergyStore from '../store/energyStore';

const COLORS = {
  solar: '#F59E0B',
  wind: '#10B981',
  hydro: '#3B82F6',
  grid: '#EF4444',
  demand: '#6366F1'
};

export default function ChartsSection() {
  const { demandData, generationData, currentStatus } = useEnergyStore();

  // Prepare data for line chart (Demand vs Supply)
  const lineChartData = (demandData || []).map((point) => ({
    time: point.time || '',
    demand: point.demand || 0,
    supply: (point.solar || 0) + (point.wind || 0) + (point.hydro || 0) + (point.grid || 0)
  }));

  // Prepare data for stacked area chart
  const areaChartData = (demandData || []).map((point) => ({
    time: point.time || '',
    solar: point.solar || 0,
    wind: point.wind || 0,
    hydro: point.hydro || 0,
    grid: point.grid || 0
  }));

  // Prepare data for pie chart (current source mix)
  const totalGeneration = 
    (currentStatus.solar || 0) +
    (currentStatus.wind || 0) +
    (currentStatus.hydro || 0) +
    (currentStatus.grid || 0);

  const pieData = [
    { name: 'Solar', value: Math.max(0, currentStatus.solar || 0), percentage: totalGeneration > 0 ? ((currentStatus.solar || 0) / totalGeneration * 100).toFixed(1) : 0 },
    { name: 'Wind', value: Math.max(0, currentStatus.wind || 0), percentage: totalGeneration > 0 ? ((currentStatus.wind || 0) / totalGeneration * 100).toFixed(1) : 0 },
    { name: 'Hydro', value: Math.max(0, currentStatus.hydro || 0), percentage: totalGeneration > 0 ? ((currentStatus.hydro || 0) / totalGeneration * 100).toFixed(1) : 0 },
    { name: 'Grid', value: Math.max(0, currentStatus.grid || 0), percentage: totalGeneration > 0 ? ((currentStatus.grid || 0) / totalGeneration * 100).toFixed(1) : 0 }
  ].filter(item => item.value > 0);

  // If no data, show placeholder message
  const hasNoData = demandData.length === 0 || totalGeneration === 0;

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card rounded-xl p-3 shadow-xl border border-white/20 dark:border-slate-700/50">
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm font-semibold">
              {`${entry.name}: ${entry.value?.toFixed(1)} kW`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const isDark = document.documentElement.classList.contains('dark');

  return (
    <div className="space-y-6">
      {/* Line Chart: Demand vs Supply */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card rounded-2xl p-6 hover:shadow-xl transition-shadow duration-300"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Demand vs Supply Over Time
          </h2>
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse" />
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={lineChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#475569' : '#e2e8f0'} opacity={0.5} />
            <XAxis 
              dataKey="time" 
              stroke={isDark ? '#94a3b8' : '#64748b'}
              tick={{ fill: isDark ? '#cbd5e1' : '#475569', fontSize: 12 }}
            />
            <YAxis 
              stroke={isDark ? '#94a3b8' : '#64748b'}
              tick={{ fill: isDark ? '#cbd5e1' : '#475569', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ color: isDark ? '#cbd5e1' : '#475569' }}
            />
            <Line
              type="monotone"
              dataKey="demand"
              stroke={COLORS.demand}
              strokeWidth={3}
              name="Demand"
              dot={{ fill: COLORS.demand, r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="supply"
              stroke={COLORS.solar}
              strokeWidth={3}
              name="Supply"
              dot={{ fill: COLORS.solar, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Stacked Area Chart */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="glass-card rounded-2xl p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Power Contribution by Source
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={areaChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#475569' : '#e2e8f0'} opacity={0.5} />
              <XAxis 
                dataKey="time" 
                stroke={isDark ? '#94a3b8' : '#64748b'}
                tick={{ fill: isDark ? '#cbd5e1' : '#475569', fontSize: 12 }}
              />
              <YAxis 
                stroke={isDark ? '#94a3b8' : '#64748b'}
                tick={{ fill: isDark ? '#cbd5e1' : '#475569', fontSize: 12 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ color: isDark ? '#cbd5e1' : '#475569' }}
              />
              <Area
                type="monotone"
                dataKey="solar"
                stackId="1"
                stroke={COLORS.solar}
                fill={COLORS.solar}
                fillOpacity={0.7}
                name="Solar"
              />
              <Area
                type="monotone"
                dataKey="wind"
                stackId="1"
                stroke={COLORS.wind}
                fill={COLORS.wind}
                fillOpacity={0.7}
                name="Wind"
              />
              <Area
                type="monotone"
                dataKey="hydro"
                stackId="1"
                stroke={COLORS.hydro}
                fill={COLORS.hydro}
                fillOpacity={0.7}
                name="Hydro"
              />
              <Area
                type="monotone"
                dataKey="grid"
                stackId="1"
                stroke={COLORS.grid}
                fill={COLORS.grid}
                fillOpacity={0.7}
                name="Grid"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="glass-card rounded-2xl p-6 hover:shadow-xl transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Current Source Mix
            </h2>
          </div>
          {hasNoData || pieData.length === 0 ? (
            <div className="flex items-center justify-center h-80 text-center">
              <div>
                <span className="text-6xl opacity-30 mb-4 block">📊</span>
                <p className="text-gray-500 dark:text-gray-400 font-medium">
                  No generation data yet
                </p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                  Start the simulation to see the source mix
                </p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                  stroke={isDark ? '#1e293b' : '#ffffff'}
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => {
                    const colorMap = {
                      'Solar': COLORS.solar,
                      'Wind': COLORS.wind,
                      'Hydro': COLORS.hydro,
                      'Grid': COLORS.grid
                    };
                    return <Cell key={`cell-${index}`} fill={colorMap[entry.name] || COLORS.grid} />;
                  })}
                </Pie>
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="glass-card rounded-xl p-3 shadow-xl border border-white/20 dark:border-slate-700/50">
                          <p className="text-sm font-semibold" style={{ color: payload[0].payload.fill }}>
                            {`${payload[0].name}: ${payload[0].value?.toFixed(1)} kW (${payload[0].payload.percentage}%)`}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
