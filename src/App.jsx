import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Configuration from './components/Configuration';

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/config" element={<Configuration />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

