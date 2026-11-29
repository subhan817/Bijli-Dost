import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { AiBillAnalysis } from '@/pages/AiBillAnalysis';
import { BillHistory } from '@/pages/BillHistory';
import { BillScanner } from '@/pages/BillScanner';
import { ElectricityCalculator } from '@/pages/ElectricityCalculator';
import { LandingPage } from '@/pages/LandingPage';
import { MainDashboard } from '@/pages/MainDashboard';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<MainDashboard />} />
          <Route path="/scan" element={<BillScanner />} />
          <Route path="/analysis" element={<AiBillAnalysis />} />
          <Route path="/analysis/:id" element={<AiBillAnalysis />} />
          <Route path="/calculator" element={<ElectricityCalculator />} />
          <Route path="/history" element={<BillHistory />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
