// Mock data generator for energy simulation
import { generateWeather, getWeatherImpact } from './weatherGenerator';

export function generateMockData(config, mode, step) {
  // Simulate time of day (24-hour cycle over 48 steps)
  const hour = (step * 0.5) % 24;
  const hours = Math.floor(hour);
  const minutes = Math.floor((hour % 1) * 60);
  const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

  // Generate weather data
  const weather = generateWeather(step, hour);
  const weatherImpact = getWeatherImpact(weather);

  // Base demand: varies throughout the day (peak in morning and evening)
  const baseDemand = 80 + 40 * Math.sin((hour - 6) * Math.PI / 12);
  const demand = Math.max(80, Math.min(120, baseDemand + (Math.random() * 20 - 10)));

  // Solar: depends on hour AND weather conditions
  const solarFactor = hour >= 6 && hour <= 18 
    ? Math.max(0, Math.sin((hour - 6) * Math.PI / 12))
    : 0;
  const solar = Math.min(
    config.capacities.solar,
    solarFactor * config.capacities.solar * weatherImpact.solarMultiplier
  );

  // Wind: depends on weather conditions (wind speed)
  const wind = Math.min(
    config.capacities.wind,
    weatherImpact.windMultiplier * config.capacities.wind
  );

  // Hydro: constant
  const hydro = config.capacities.hydro;

  // Determine active sources based on mode
  const sources = {
    solar: { available: solar, cost: config.costs.solar },
    wind: { available: wind, cost: config.costs.wind },
    hydro: { available: hydro, cost: config.costs.hydro },
    grid: { available: config.capacities.grid, cost: config.costs.grid }
  };

  const activeSources = selectSources(sources, demand, mode, config);

  // Calculate actual generation from active sources
  let remainingDemand = demand;
  let totalGeneration = 0;
  let totalCost = 0;
  let totalCO2 = 0;

  const actualGeneration = {
    solar: 0,
    wind: 0,
    hydro: 0,
    grid: 0
  };

  // Priority order based on mode
  const priorityOrder = getPriorityOrder(mode, sources);

  for (const sourceName of priorityOrder) {
    if (activeSources.includes(sourceName) && remainingDemand > 0) {
      const source = sources[sourceName];
      const use = Math.min(source.available, remainingDemand);
      actualGeneration[sourceName] = use;
      totalGeneration += use;
      totalCost += use * source.cost;
      totalCO2 += use * config.co2Factors[sourceName];
      remainingDemand -= use;
    }
  }

  const costPerKWh = totalGeneration > 0 ? totalCost / totalGeneration : 0;
  
  // CO2 saved vs using only grid
  const gridCO2 = demand * config.co2Factors.grid;
  const co2Saved = gridCO2 - totalCO2;

  return {
    time: timeString,
    demand: Math.round(demand * 10) / 10,
    solar: Math.round(actualGeneration.solar * 10) / 10,
    wind: Math.round(actualGeneration.wind * 10) / 10,
    hydro: Math.round(actualGeneration.hydro * 10) / 10,
    grid: Math.round(actualGeneration.grid * 10) / 10,
    activeSources,
    cost: Math.round(costPerKWh * 100) / 100,
    co2Saved: Math.round(co2Saved * 10) / 10,
    weather // Include weather data in the return value
  };
}

function selectSources(sources, demand, mode, config) {
  const available = Object.entries(sources)
    .filter(([name, data]) => data.available >= config.switchThresholds.availabilityThreshold)
    .map(([name, data]) => ({ name, ...data }));

  if (mode === "Economy") {
    // Use cheapest available sources first
    const sorted = available.sort((a, b) => a.cost - b.cost);
    const selected = [];
    let remaining = demand;

    for (const source of sorted) {
      if (remaining > 0 && source.available > 0) {
        selected.push(source.name);
        remaining -= Math.min(source.available, remaining);
      }
    }

    // Always include grid as fallback
    if (!selected.includes('grid') && sources.grid.available > 0) {
      selected.push('grid');
    }

    return selected.length > 0 ? selected : ['grid'];
  } else if (mode === "Eco") {
    // Prioritize renewable sources (avoid grid)
    const renewable = available.filter(s => s.name !== 'grid')
      .sort((a, b) => a.cost - b.cost);
    const selected = [];
    let remaining = demand;

    // Use renewables first
    for (const source of renewable) {
      if (remaining > 0 && source.available > 0) {
        selected.push(source.name);
        remaining -= Math.min(source.available, remaining);
      }
    }
    
    // Only use grid if absolutely necessary
    const renewableCapacity = renewable.reduce((sum, s) => sum + s.available, 0);
    if (renewableCapacity < demand && sources.grid.available > 0) {
      selected.push('grid');
    }

    return selected.length > 0 ? selected : ['grid'];
  } else {
    // Balanced: Mix of cost and eco considerations
    const renewable = available.filter(s => s.name !== 'grid')
      .sort((a, b) => a.cost - b.cost);
    const selected = [];
    let remaining = demand;

    // Try to fill with renewables
    for (const source of renewable) {
      if (remaining > 0 && source.available > 0) {
        selected.push(source.name);
        remaining -= Math.min(source.available, remaining);
      }
    }

    // Use grid if needed, but try to minimize
    if (remaining > 0 && sources.grid.available > 0) {
      const gridCost = sources.grid.cost;
      const avgRenewableCost = renewable.length > 0
        ? renewable.reduce((sum, s) => sum + s.cost, 0) / renewable.length
        : 0;
      
      // Only use grid if cost difference is acceptable or we need substantial power
      if (gridCost - avgRenewableCost < config.switchThresholds.costDifference * 2 || remaining > demand * 0.3) {
        selected.push('grid');
      }
    }

    return selected.length > 0 ? selected : ['grid'];
  }
}

function getPriorityOrder(mode, sources) {
  if (mode === "Economy") {
    // Cheapest first
    return Object.entries(sources)
      .sort(([, a], [, b]) => a.cost - b.cost)
      .map(([name]) => name);
  } else if (mode === "Eco") {
    // Renewables first (excluding grid)
    const renewable = Object.entries(sources)
      .filter(([name]) => name !== 'grid')
      .sort(([, a], [, b]) => a.cost - b.cost);
    const grid = [['grid', sources.grid]];
    return [...renewable, ...grid].map(([name]) => name);
  } else {
    // Balanced: renewables first, then grid
    const renewable = Object.entries(sources)
      .filter(([name]) => name !== 'grid')
      .sort(([, a], [, b]) => a.cost - b.cost);
    return [...renewable.map(([name]) => name), 'grid'];
  }
}

