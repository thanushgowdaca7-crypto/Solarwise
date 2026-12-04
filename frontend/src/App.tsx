import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AssessmentProvider } from './context/AssessmentContext'
import { ThemeProvider } from './context/ThemeContext'
import { ConsumptionPage } from './pages/ConsumptionPage'
import { DashboardPage } from './pages/DashboardPage'
import { FinancialPage } from './pages/FinancialPage'
import { LandingPage } from './pages/LandingPage'
import { LocationPage } from './pages/LocationPage'
import { ProvidersPage } from './pages/ProvidersPage'
import { RecommendationPage } from './pages/RecommendationPage'
import { RooftopPage } from './pages/RooftopPage'

export function App() {
  return (
    <ThemeProvider>
      <AssessmentProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
            <Route path="/workspace" element={<DashboardPage />} />
            <Route path="/assess/location" element={<LocationPage />} />
            <Route path="/assess/rooftop" element={<RooftopPage />} />
            <Route path="/assess/consumption" element={<ConsumptionPage />} />
            <Route path="/assess/recommendations" element={<RecommendationPage />} />
            <Route path="/assess/financial" element={<FinancialPage />} />
            <Route path="/providers" element={<ProvidersPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AssessmentProvider>
    </ThemeProvider>
  )
}

export default App
