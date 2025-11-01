import { motion } from 'framer-motion';
import useEnergyStore from '../store/energyStore';

export default function StatusCards() {
  const { currentStatus } = useEnergyStore();

  const cards = [
    {
      title: 'Current Total Demand',
      value: `${currentStatus.demand || 0}`,
      unit: 'kW',
      icon: '⚡',
      gradient: 'from-yellow-400 via-orange-500 to-red-500',
      bgGradient: 'from-yellow-50/50 to-orange-50/50 dark:from-yellow-900/20 dark:to-orange-900/20',
      borderColor: 'border-yellow-300/30 dark:border-yellow-600/30',
      glow: 'shadow-yellow-500/20'
    },
    {
      title: 'Active Energy Sources',
      value: currentStatus.activeSources?.length > 0 
        ? currentStatus.activeSources.join(' + ') 
        : 'None',
      unit: '',
      icon: '🔋',
      gradient: 'from-green-400 via-emerald-500 to-teal-500',
      bgGradient: 'from-green-50/50 to-emerald-50/50 dark:from-green-900/20 dark:to-emerald-900/20',
      borderColor: 'border-green-300/30 dark:border-green-600/30',
      glow: 'shadow-green-500/20'
    },
    {
      title: 'Current Cost per kWh',
      value: `₹${currentStatus.cost?.toFixed(2) || '0.00'}`,
      unit: '',
      icon: '💰',
      gradient: 'from-blue-400 via-cyan-500 to-sky-500',
      bgGradient: 'from-blue-50/50 to-cyan-50/50 dark:from-blue-900/20 dark:to-cyan-900/20',
      borderColor: 'border-blue-300/30 dark:border-blue-600/30',
      glow: 'shadow-blue-500/20'
    },
    {
      title: 'CO₂ Saved',
      value: `${currentStatus.co2?.toFixed(1) || currentStatus.co2Saved?.toFixed(1) || '0.0'}`,
      unit: 'kg',
      icon: '🌱',
      gradient: 'from-purple-400 via-pink-500 to-rose-500',
      bgGradient: 'from-purple-50/50 to-pink-50/50 dark:from-purple-900/20 dark:to-pink-900/20',
      borderColor: 'border-purple-300/30 dark:border-purple-600/30',
      glow: 'shadow-purple-500/20'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    }
  };

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {cards.map((card, index) => (
        <motion.div
          key={index}
          variants={itemVariants}
          whileHover={{ scale: 1.02, y: -5 }}
          className={`group glass-card rounded-2xl p-6 transition-all duration-300 ${card.bgGradient} border ${card.borderColor} ${card.glow}`}
        >
          {/* Header with icon and live badge */}
          <div className="flex items-center justify-between mb-4">
            <motion.div
              className="text-4xl"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              {card.icon}
            </motion.div>
            <motion.span
              className={`text-[10px] font-bold px-2.5 py-1 rounded-full bg-gradient-to-r ${card.gradient} text-white shadow-lg backdrop-blur-sm uppercase tracking-wider`}
              animate={{ scale: [1, 1.1, 1], opacity: [1, 0.8, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              LIVE
            </motion.span>
          </div>

          {/* Title */}
          <h3 className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 mb-3 uppercase tracking-wide">
            {card.title}
          </h3>

          {/* Value */}
          <div className="flex items-baseline gap-2">
            <motion.p
              key={card.value}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className={`text-3xl sm:text-4xl font-bold number-display bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent`}
            >
              {card.value}
            </motion.p>
            {card.unit && (
              <span className="text-sm sm:text-base text-gray-500 dark:text-gray-400 font-medium">
                {card.unit}
              </span>
            )}
          </div>

          {/* Decorative gradient line */}
          <motion.div
            className={`mt-4 h-1 rounded-full bg-gradient-to-r ${card.gradient} opacity-50`}
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}
