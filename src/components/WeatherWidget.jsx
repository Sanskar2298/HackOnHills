import useEnergyStore from '../store/energyStore';

export default function WeatherWidget() {
  const { currentStatus } = useEnergyStore();
  const weather = currentStatus.weather || {
    condition: "Sunny",
    temperature: 25,
    windSpeed: 10
  };

  // Get weather icon based on condition
  const getWeatherIcon = (condition) => {
    const icons = {
      "Sunny": "☀️",
      "Cloudy": "☁️",
      "Windy": "💨",
      "Rainy": "🌧️",
      "Night": "🌙"
    };
    return icons[condition] || "☀️";
  };

  // Get weather color gradient based on condition
  const getWeatherColor = (condition) => {
    const gradients = {
      "Sunny": "from-yellow-400 via-orange-400 to-amber-400",
      "Cloudy": "from-gray-400 via-slate-500 to-gray-500",
      "Windy": "from-blue-300 via-sky-400 to-blue-400",
      "Rainy": "from-blue-400 via-indigo-600 to-blue-600",
      "Night": "from-indigo-800 via-purple-900 to-indigo-900"
    };
    return gradients[condition] || "from-yellow-400 to-orange-400";
  };

  return (
    <div className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-all duration-300 animate-slide-up shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Weather
        </h2>
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
          LIVE
        </span>
      </div>

      <div className="space-y-4">
        {/* Weather Condition */}
        <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-white/50 to-white/30 dark:from-slate-800/50 dark:to-slate-700/30 backdrop-blur-sm">
          <div className="text-5xl transform hover:scale-110 transition-transform duration-300">
            {getWeatherIcon(weather.condition)}
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100">
              {weather.condition}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Current Condition
            </p>
          </div>
        </div>

        {/* Temperature */}
        <div className={`relative overflow-hidden rounded-xl p-5 text-white shadow-lg bg-gradient-to-r ${getWeatherColor(weather.condition)}`}>
          <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-xs font-medium opacity-90 uppercase tracking-wide mb-1">Temperature</p>
              <p className="text-3xl sm:text-4xl font-bold number-display drop-shadow-lg">
                {weather.temperature}°C
              </p>
            </div>
            <span className="text-4xl sm:text-5xl opacity-80 drop-shadow-lg">🌡️</span>
          </div>
        </div>

        {/* Wind Speed */}
        <div className="rounded-xl p-5 bg-gradient-to-r from-blue-50/80 via-sky-50/80 to-blue-50/80 dark:from-blue-900/30 dark:via-sky-900/30 dark:to-blue-900/30 border border-blue-200/50 dark:border-blue-700/50 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-1">Wind Speed</p>
              <p className="text-2xl sm:text-3xl font-bold number-display text-gray-800 dark:text-gray-100">
                {weather.windSpeed} <span className="text-sm font-normal">m/s</span>
              </p>
            </div>
            <span className="text-4xl animate-pulse">💨</span>
          </div>
        </div>

        {/* Weather Impact Info */}
        <div className="border-t border-gray-200 dark:border-slate-700 pt-4 mt-4">
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-3 uppercase tracking-wide">
            Impact on Generation
          </p>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-2 rounded-lg bg-gray-50 dark:bg-slate-800/50">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Solar:</span>
              <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                {weather.condition === "Sunny" ? "✓ Optimal" : 
                 weather.condition === "Cloudy" ? "⚠ Reduced (40-70%)" :
                 weather.condition === "Rainy" ? "⚠ Low (20-40%)" :
                 weather.condition === "Windy" ? "✓ Good (60-90%)" : "✗ None (Night)"}
              </span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-gray-50 dark:bg-slate-800/50">
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Wind:</span>
              <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                {weather.windSpeed >= 15 ? "✓ High" : weather.windSpeed >= 10 ? "→ Moderate" : "⚠ Low"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
