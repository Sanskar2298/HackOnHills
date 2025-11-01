import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { generateRealisticEnergyData } from '../utils/simulator';

const useEnergyStore = create(
  persist(
    (set, get) => ({
      // Simulation state
      simulationRunning: false,
      currentStep: 0,
      simulationInterval: null,

      // Mode: "Economy", "Eco", "Balanced"
      mode: "Balanced",

      // Weather factor (0-1, affects solar & wind)
      weatherFactor: 1.0,

      // Simulation speed (1x, 2x, 4x)
      simulationSpeed: 1,

      // Data arrays (keep last 20 data points for charts)
      demandData: [],
      generationData: {
        solar: [],
        wind: [],
        hydro: [],
        grid: []
      },

      // Current status
      currentStatus: {
        demand: 0,
        solar: 0,
        wind: 0,
        hydro: 0,
        grid: 0,
        activeSources: [],
        cost: 0,
        co2: 0,
        time: "00:00",
        weather: {
          condition: "Sunny",
          temperature: 25,
          windSpeed: 10
        },
        switchReason: ""
      },

      // Switching logs
      logs: [],

      // Toast notifications
      toast: null,

      // Configuration
      config: {
        capacities: {
          solar: 100,
          wind: 80,
          hydro: 40,
          grid: 200
        },
        costs: {
          solar: 2,
          wind: 2.5,
          hydro: 3,
          grid: 6
        },
        co2Factors: {
          solar: 0,
          wind: 0,
          hydro: 0,
          grid: 0.82
        },
        switchThresholds: {
          costDifference: 0.5,
          availabilityThreshold: 10
        }
      },

      // Actions
      setMode: (mode) => {
        set({ mode });
        get().showToast(`Switched to ${mode} Mode`);
      },

      setWeatherFactor: (factor) => set({ weatherFactor: Math.max(0, Math.min(1, factor)) }),

      setSimulationSpeed: (speed) => {
        const state = get();
        const wasRunning = state.simulationRunning;
        
        // If simulation is running, restart it with new speed
        if (wasRunning) {
          get().pauseSimulation();
          set({ simulationSpeed: speed });
          setTimeout(() => {
            get().startSimulation();
          }, 100);
        } else {
          set({ simulationSpeed: speed });
        }
      },

      showToast: (message) => {
        set({ toast: message });
        setTimeout(() => set({ toast: null }), 3000);
      },

      updateConfig: (newConfig) => set((state) => ({
        config: { ...state.config, ...newConfig }
      })),

      addDataPoint: (dataPoint) => {
        const state = get();
        const newDemandData = [...state.demandData, dataPoint].slice(-20);
        const newGenerationData = {
          solar: [...state.generationData.solar, dataPoint.solar].slice(-20),
          wind: [...state.generationData.wind, dataPoint.wind].slice(-20),
          hydro: [...state.generationData.hydro, dataPoint.hydro].slice(-20),
          grid: [...state.generationData.grid, dataPoint.grid].slice(-20)
        };

        set({
          demandData: newDemandData,
          generationData: newGenerationData,
          currentStatus: {
            demand: dataPoint.demand,
            solar: dataPoint.solar,
            wind: dataPoint.wind,
            hydro: dataPoint.hydro,
            grid: dataPoint.grid,
            activeSources: dataPoint.activeSources,
            cost: dataPoint.cost,
            co2: dataPoint.co2,
            time: dataPoint.time,
            weather: dataPoint.weather || {
              condition: "Sunny",
              temperature: 25,
              windSpeed: 10
            },
            switchReason: dataPoint.switchReason || ""
          },
          currentStep: state.currentStep + 1
        });
      },

      addLog: (logEntry) => {
        set((state) => ({
          logs: [logEntry, ...state.logs].slice(0, 50)
        }));
      },

      startSimulation: () => {
        const state = get();
        if (state.simulationRunning) return;

        set({ simulationRunning: true });

        // Generate initial data point
        const initialData = generateRealisticEnergyData(
          state.config,
          state.mode,
          state.currentStep,
          state.weatherFactor
        );
        get().addDataPoint(initialData);

        // Set up interval based on simulation speed
        const intervalMs = 2000 / state.simulationSpeed; // Base 2s, divided by speed

        const interval = setInterval(() => {
          const currentState = get();
          const newData = generateRealisticEnergyData(
            currentState.config,
            currentState.mode,
            currentState.currentStep,
            currentState.weatherFactor
          );

          // Check if source switch occurred
          const prevSources = (currentState.currentStatus.activeSources || []).sort().join(',');
          const newSources = (newData.activeSources || []).sort().join(',');
          
          if (prevSources !== newSources && prevSources !== '') {
            currentState.addLog({
              timestamp: newData.time,
              activeSources: newData.activeSources.join(' + '),
              reason: newData.switchReason || `Switched to ${newSources.replace(/,/g, ' + ')} based on ${currentState.mode} mode`,
              cost: `₹${newData.cost.toFixed(2)}`
            });
          }

          currentState.addDataPoint(newData);
        }, intervalMs);

        set({ simulationInterval: interval });
      },

      pauseSimulation: () => {
        const state = get();
        if (state.simulationInterval) {
          clearInterval(state.simulationInterval);
        }
        set({ simulationRunning: false, simulationInterval: null });
      },

      stepOnce: () => {
        const state = get();
        const newData = generateRealisticEnergyData(
          state.config,
          state.mode,
          state.currentStep,
          state.weatherFactor
        );
        
        const prevSources = (state.currentStatus.activeSources || []).sort().join(',');
        const newSources = (newData.activeSources || []).sort().join(',');
        
        if (prevSources !== newSources && prevSources !== '') {
          state.addLog({
            timestamp: newData.time,
            activeSources: newData.activeSources.join(' + '),
            reason: newData.switchReason || `Switched to ${newSources.replace(/,/g, ' + ')} based on ${state.mode} mode`,
            cost: `₹${newData.cost.toFixed(2)}`
          });
        }

        state.addDataPoint(newData);
      },

      reset: () => {
        const state = get();
        if (state.simulationInterval) {
          clearInterval(state.simulationInterval);
        }
        set({
          simulationRunning: false,
          currentStep: 0,
          simulationInterval: null,
          demandData: [],
          generationData: {
            solar: [],
            wind: [],
            hydro: [],
            grid: []
          },
          logs: []
        });
      }
    }),
    {
      name: 'enerswitch-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        config: state.config,
        mode: state.mode,
        weatherFactor: state.weatherFactor,
        simulationSpeed: state.simulationSpeed
      })
    }
  )
);

export default useEnergyStore;
