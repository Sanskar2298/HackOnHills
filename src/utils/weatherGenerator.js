// Weather data generator for energy simulation

export function generateWeather(step, hour) {
  // Determine base weather condition based on time of day and step
  // More likely to be sunny during day, night at night
  const isDaytime = hour >= 6 && hour <= 18;
  
  // Create some weather patterns (cycling through conditions)
  const weatherCycle = step % 48; // Cycle every 48 steps (24 hours)
  
  let condition;
  let baseWindSpeed;
  
  if (!isDaytime) {
    // Night conditions
    condition = "Night";
    baseWindSpeed = 5 + Math.random() * 10; // Lower wind at night
  } else {
    // Daytime conditions - weighted random
    const random = Math.random();
    if (random < 0.4) {
      condition = "Sunny";
      baseWindSpeed = 5 + Math.random() * 8; // Lower wind on sunny days
    } else if (random < 0.6) {
      condition = "Cloudy";
      baseWindSpeed = 8 + Math.random() * 10;
    } else if (random < 0.8) {
      condition = "Windy";
      baseWindSpeed = 15 + Math.random() * 10; // Higher wind
    } else {
      condition = "Rainy";
      baseWindSpeed = 10 + Math.random() * 12;
    }
  }
  
  // Temperature varies by time of day and condition
  let baseTemp = 20 + (hour - 6) * 0.5; // Base temp peaks around noon
  if (baseTemp < 20) baseTemp = 20;
  if (baseTemp > 35) baseTemp = 35;
  
  // Adjust temperature based on condition
  const tempAdjustments = {
    "Sunny": 5,
    "Cloudy": -2,
    "Windy": -3,
    "Rainy": -5,
    "Night": -8
  };
  
  const temperature = Math.max(20, Math.min(38, 
    baseTemp + (tempAdjustments[condition] || 0) + (Math.random() * 4 - 2)
  ));
  
  // Wind speed based on condition and random variation
  const windSpeed = Math.max(5, Math.min(25, 
    baseWindSpeed + (Math.random() * 6 - 3)
  ));
  
  return {
    condition,
    temperature: Math.round(temperature * 10) / 10,
    windSpeed: Math.round(windSpeed * 10) / 10
  };
}

// Get weather impact on energy generation
export function getWeatherImpact(weather) {
  const { condition, windSpeed } = weather;
  
  // Solar impact
  let solarMultiplier = 1.0;
  if (condition === "Sunny") {
    solarMultiplier = 1.0; // Full capacity
  } else if (condition === "Cloudy") {
    solarMultiplier = 0.4 + Math.random() * 0.3; // 40-70% capacity
  } else if (condition === "Rainy") {
    solarMultiplier = 0.2 + Math.random() * 0.2; // 20-40% capacity
  } else if (condition === "Windy") {
    solarMultiplier = 0.6 + Math.random() * 0.3; // 60-90% capacity (some clouds)
  } else {
    solarMultiplier = 0; // Night
  }
  
  // Wind impact - higher wind speed = more generation
  // Normalize wind speed (5-25) to a multiplier (0.3-1.5)
  const windMultiplier = 0.3 + ((windSpeed - 5) / 20) * 1.2;
  // Cap wind multiplier to reasonable range
  const cappedWindMultiplier = Math.min(1.5, Math.max(0.3, windMultiplier));
  
  // Extra boost for "Windy" condition
  const windyBonus = condition === "Windy" ? 1.2 : 1.0;
  
  return {
    solarMultiplier: Math.min(1.0, solarMultiplier),
    windMultiplier: Math.min(1.5, cappedWindMultiplier * windyBonus)
  };
}



