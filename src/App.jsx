import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { UserProvider } from './contexts/UserContext'
import { AnalysisProvider } from './contexts/AnalysisContext'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import AnalysisPage from './pages/AnalysisPage'
import ProgressPage from './pages/ProgressPage'
import AuthPage from './pages/AuthPage'
import PricingPage from './pages/PricingPage'

function App() {
  return (
    <UserProvider>
      <AnalysisProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/analysis" element={<AnalysisPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/pricing" element={<PricingPage />} />
          </Routes>
        </Layout>
      </AnalysisProvider>
    </UserProvider>
  )
}

export default App