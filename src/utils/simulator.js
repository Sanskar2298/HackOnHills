// Realistic energy simulation utility

// Note: Costs are now passed from config, these are fallbacks
const DEFAULT_COSTS = {
  solar: 2,
  wind: 2.5,
  hydro: 3,
  grid: 6
};

const CO2_FACTORS = {
  solar: 0,
  wind: 0,
  hydro: 0,
  grid: 0.82 // kg CO2 per kWh
};

// Previous wind value for smooth variation
let previousWind = 50;

export function generateRealisticEnergyData(config, mode, step, weatherFactor = 1.0) {
  // Simulate time of day (24-hour cycle over 48 steps = 30 min intervals)
  const hour = (step * 0.5) % 24;
  const hours = Math.floor(hour);
  const minutes = Math.floor((hour % 1) * 60);
  const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

  // 1. Demand: oscillates sinusoidally between 80-130 kW
  // Base oscillation with daily pattern (higher in morning/evening)
  const dailyBase = 105; // Center around 105 kW
  const amplitude = 25; // ±25 kW variation
  const demandCycle = Math.sin((hour / 24) * Math.PI * 2);
  const demandOffset = Math.sin((hour - 6) * Math.PI / 12) * 15; // Morning/evening peaks
  const demand = Math.max(80, Math.min(130, 
    dailyBase + (demandCycle * amplitude) + demandOffset + (Math.random() * 10 - 5)
  ));

  // 2. Solar: peaks at noon (12:00), zero at night
  // Formula: solar = max(0, capacity * sin((hour / 24) * π))
  // Adjusted to peak at noon and be active 6 AM - 6 PM
  let solarRaw = 0;
  if (hour >= 6 && hour <= 18) {
    const solarHour = hour - 6; // Normalize to 0-12
    solarRaw = Math.max(0, Math.sin((solarHour / 12) * Math.PI));
  }
  const solar = Math.round(solarRaw * config.capacities.solar * weatherFactor * (0.85 + Math.random() * 0.15));

  // 3. Wind: random but smooth variation (previous ± small delta)
  const windChange = (Math.random() - 0.5) * 10; // ±5 kW change
  previousWind = Math.max(20, Math.min(80, previousWind + windChange));
  const wind = Math.round(previousWind * (config.capacities.wind / 80) * weatherFactor * (0.9 + Math.random() * 0.2));

  // 4. Hydro: mostly stable (40-60 kW range)
  const hydroBase = 50;
  const hydro = Math.round(hydroBase + (Math.random() * 10 - 5));

  // 5. Grid: balance to meet demand
  const renewableTotal = solar + wind + hydro;
  const grid = Math.max(0, Math.round(demand - renewableTotal));

  // Determine active sources based on mode (use config costs, not hardcoded)
  const sources = {
    solar: { available: solar, cost: config.costs?.solar || DEFAULT_COSTS.solar, name: 'Solar' },
    wind: { available: wind, cost: config.costs?.wind || DEFAULT_COSTS.wind, name: 'Wind' },
    hydro: { available: hydro, cost: config.costs?.hydro || DEFAULT_COSTS.hydro, name: 'Hydro' },
    grid: { available: grid, cost: config.costs?.grid || DEFAULT_COSTS.grid, name: 'Grid' }
  };

  const activeSources = selectActiveSources(sources, demand, mode, config);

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
      totalCO2 += use * CO2_FACTORS[sourceName];
      remainingDemand -= use;
    }
  }

  // 6. Cost: weighted average
  // Calculate cost per kWh based on the mix of sources actually used
  const cost = totalGeneration > 0 ? totalCost / totalGeneration : 0;
  
  // Ensure cost varies realistically (add small random variation for realism)
  const costVariation = cost * 0.02 * (Math.random() - 0.5); // ±1% variation
  const finalCost = Math.max(0, cost + costVariation);

  // 7. CO2: calculate saved vs using only grid
  const gridCO2 = demand * CO2_FACTORS.grid;
  const co2 = gridCO2 - totalCO2;

  // 8. Switch reason
  const switchReason = determineSwitchReason(activeSources, sources, demand, renewableTotal);

  return {
    time: timeString,
    demand: Math.round(demand * 10) / 10,
    solar: Math.round(actualGeneration.solar * 10) / 10,
    wind: Math.round(actualGeneration.wind * 10) / 10,
    hydro: Math.round(actualGeneration.hydro * 10) / 10,
    grid: Math.round(actualGeneration.grid * 10) / 10,
    activeSources,
    cost: Math.round(finalCost * 100) / 100,
    co2: Math.round(co2 * 10) / 10,
    switchReason,
    weather: {
      condition: getWeatherCondition(hour, step),
      temperature: 20 + Math.sin((hour / 24) * Math.PI * 2) * 10 + Math.random() * 5,
      windSpeed: 5 + (previousWind / 80) * 20
    }
  };
}

function selectActiveSources(sources, demand, mode, config) {
  const available = Object.entries(sources)
    .filter(([name, data]) => name === 'grid' || data.available >= config.switchThresholds.availabilityThreshold)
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

    return selected.length > 0 ? selected : ['grid'];
  } else if (mode === "Eco") {
    // Prioritize renewable sources (avoid grid)
    const renewable = available.filter(s => s.name !== 'grid')
      .sort((a, b) => a.cost - b.cost);
    const selected = [];
    let remaining = demand;

    for (const source of renewable) {
      if (remaining > 0 && source.available > 0) {
        selected.push(source.name);
        remaining -= Math.min(source.available, remaining);
      }
    }

    // Only use grid if absolutely necessary
    const renewableCapacity = renewable.reduce((sum, s) => sum + s.available, 0);
    if (renewableCapacity < demand) {
      selected.push('grid');
    }

    return selected.length > 0 ? selected : ['grid'];
  } else {
    // Balanced: Mix of cost and eco considerations
    const renewable = available.filter(s => s.name !== 'grid')
      .sort((a, b) => a.cost - b.cost);
    const selected = [];
    let remaining = demand;

    for (const source of renewable) {
      if (remaining > 0 && source.available > 0) {
        selected.push(source.name);
        remaining -= Math.min(source.available, remaining);
      }
    }

    if (remaining > 0 && sources.grid.available > 0) {
      const gridCost = sources.grid.cost;
      const avgRenewableCost = renewable.length > 0
        ? renewable.reduce((sum, s) => sum + s.cost, 0) / renewable.length
        : 0;

      if (gridCost - avgRenewableCost < config.switchThresholds.costDifference * 2 || remaining > demand * 0.3) {
        selected.push('grid');
      }
    }

    return selected.length > 0 ? selected : ['grid'];
  }
}

function getPriorityOrder(mode, sources) {
  if (mode === "Economy") {
    return Object.entries(sources)
      .sort(([, a], [, b]) => a.cost - b.cost)
      .map(([name]) => name);
  } else if (mode === "Eco") {
    const renewable = Object.entries(sources)
      .filter(([name]) => name !== 'grid')
      .sort(([, a], [, b]) => a.cost - b.cost);
    return [...renewable.map(([name]) => name), 'grid'];
  } else {
    const renewable = Object.entries(sources)
      .filter(([name]) => name !== 'grid')
      .sort(([, a], [, b]) => a.cost - b.cost);
    return [...renewable.map(([name]) => name), 'grid'];
  }
}

function determineSwitchReason(activeSources, sources, demand, renewableTotal) {
  if (!activeSources || activeSources.length === 0) {
    return 'No active sources';
  }
  
  // Check if grid is being used
  const isUsingGrid = activeSources.includes('grid');
  
  // High demand scenario
  if (demand > renewableTotal * 1.2 && isUsingGrid) {
    return 'High demand';
  }
  
  // Low renewable availability
  if (isUsingGrid && renewableTotal < demand * 0.8) {
    return 'Low renewable availability';
  }
  
  // Single optimal source
  if (activeSources.length === 1 && !isUsingGrid) {
    const sourceName = activeSources[0];
    return `Optimal ${sourceName} available`;
  }
  
  // Safely get costs from active sources
  const costs = activeSources
    .map(s => sources[s]?.cost)
    .filter(cost => cost !== undefined);
  
  if (costs.length === 0) {
    return 'Balanced load';
  }
  
  const avgCost = costs.reduce((a, b) => a + b, 0) / costs.length;
  
  // High cost scenario
  if (avgCost > 4.5 && isUsingGrid) {
    return 'High cost detected';
  }
  
  // Low cost scenario
  if (avgCost < 2.5 && !isUsingGrid) {
    return 'Optimal renewable mix';
  }
  
  // Time-based reasons
  const now = new Date();
  const hour = now.getHours();
  if (hour >= 10 && hour <= 14) {
    return 'Peak solar generation';
  }
  if (hour >= 18 && hour <= 22) {
    return 'Evening demand peak';
  }
  
  return 'Balanced load';
}

function getWeatherCondition(hour, step) {
  const isDaytime = hour >= 6 && hour <= 18;
  if (!isDaytime) return "Night";
  
  const cycle = (step % 48) / 48;
  if (cycle < 0.3) return "Sunny";
  if (cycle < 0.5) return "Cloudy";
  if (cycle < 0.7) return "Windy";
  return "Rainy";
}

