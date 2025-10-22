import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import ResumeOptimizer from './pages/ResumeOptimizer';
import CoverLetterGenerator from './pages/CoverLetterGenerator';
import AIResponseWriter from './pages/AIResponseWriter';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import SalaryNegotiation from './pages/SalaryNegotiation';
import NetworkAutomation from './pages/NetworkAutomation';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="analytics" element={<AnalyticsDashboard />} />
          <Route path="resume" element={<ResumeOptimizer />} />
          <Route path="cover-letter" element={<CoverLetterGenerator />} />
          <Route path="ai-response" element={<AIResponseWriter />} />
          <Route path="salary" element={<SalaryNegotiation />} />
          <Route path="network" element={<NetworkAutomation />} />
        </Route>
      </Routes>
    </Router>
  );
}

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="analytics" element={<AnalyticsDashboard />} />
        <Route path="resume" element={<ResumeOptimizer />} />
        <Route path="cover-letter" element={<CoverLetterGenerator />} />
        <Route path="ai-response" element={<AIResponseWriter />} />
        <Route path="salary" element={<SalaryNegotiation />} />
        <Route path="network" element={<NetworkAutomation />} />
      </Routes>
    </div>
  );
}

function Navigation() {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/dashboard/analytics', label: 'Analytics', icon: '📈' },
    { path: '/dashboard/resume', label: 'Resume', icon: '📄' },
    { path: '/dashboard/cover-letter', label: 'Cover Letter', icon: '✉️' },
    { path: '/dashboard/ai-response', label: 'AI Response', icon: '💬' },
    { path: '/dashboard/salary', label: 'Salary', icon: '💰' },
    { path: '/dashboard/network', label: 'Network', icon: '🤝' },
  ];

  return (
    <nav className="bg-white shadow-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2 text-xl font-bold text-blue-600 hover:text-blue-700">
              <span className="text-2xl">🚀</span>
              <span>LinkedIn Automator</span>
            </Link>

            <div className="hidden md:flex space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center space-x-1 px-4 py-2 rounded-lg text-sm font-medium
                    transition-all duration-200
                    ${location.pathname === item.path
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    }
                  `}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center">
            <div className="flex items-center space-x-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Active</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default App;