# EnerSwitch AI - Smart Multi-Source Energy Management Simulator

A hackathon MVP web application that simulates and visualizes real-time energy generation and consumption from multiple renewable sources (solar, wind, hydro, grid) and dynamically switches sources based on cost and availability.

## 🚀 Features

- **Real-time Energy Simulation**: Simulates energy generation from multiple sources (Solar, Wind, Hydro, Grid)
- **Three Operating Modes**: 
  - **Economy**: Prioritizes cheapest sources
  - **Eco**: Maximizes renewable sources, minimizes grid usage
  - **Balanced**: Mix of cost and environmental considerations
- **Interactive Dashboard**: 
  - Real-time status cards showing demand, active sources, cost, and CO₂ savings
  - Multiple chart visualizations (Line, Stacked Area, Pie charts)
  - Switching log table showing source transitions
  - Simulation controls (Start, Pause, Step Once, Reset)
- **Configuration Page**: Adjust source capacities, costs, and switching thresholds

## 🛠️ Tech Stack

- **React 18** + **Vite** - Modern React development
- **TailwindCSS** - Utility-first CSS framework
- **Recharts** - Composable charting library
- **Zustand** - Lightweight state management
- **React Router** - Client-side routing
- **Axios** - HTTP client (ready for backend integration)

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## 🎯 Usage

1. **Start the Simulation**: Click "Start Simulation" to begin generating real-time energy data
2. **Change Mode**: Use the mode selector in the header to switch between Economy, Eco, and Balanced modes
3. **View Charts**: Monitor demand vs supply, power contribution by source, and current source mix
4. **Check Logs**: View the switching log table to see when and why sources are switched
5. **Configure Settings**: Click the Configuration button to adjust source capacities, costs, and thresholds

## 📊 Data Simulation

The app generates mock data that simulates:
- **Demand**: Varies throughout the day (peaks in morning and evening)
- **Solar**: Depends on time of day (peak at noon, zero at night)
- **Wind**: Random variation between 20-80% capacity
- **Hydro**: Constant generation
- **Grid**: Used as fallback to meet demand

Data updates every 2 seconds when simulation is running, or can be stepped manually.

## 🔧 Configuration

In the Configuration page, you can adjust:
- **Source Capacities**: Maximum generation capacity for each source (kW)
- **Cost per kWh**: Cost for each energy source (₹)
- **Switching Thresholds**: 
  - Cost difference threshold for switching sources
  - Minimum availability threshold to consider a source

Configuration is saved to localStorage and persists across sessions.

## 📁 Project Structure

```
src/
├── components/
│   ├── Dashboard.jsx          # Main dashboard page
│   ├── Header.jsx              # App header with mode selector
│   ├── StatusCards.jsx        # Current status display cards
│   ├── ChartsSection.jsx      # All chart visualizations
│   ├── SwitchingLogTable.jsx  # Source switching log table
│   ├── SimulationControl.jsx # Simulation control panel
│   └── Configuration.jsx     # Configuration settings page
├── store/
│   └── energyStore.js        # Zustand store for state management
├── utils/
│   └── mockDataGenerator.js  # Mock data generation logic
├── App.jsx                    # Main app component with routing
└── main.jsx                   # Application entry point
```

## 🎨 Customization

The app uses TailwindCSS for styling. Customize colors, spacing, and other design tokens in `tailwind.config.js`.

## 📝 License

This project is created for hackathon purposes.



