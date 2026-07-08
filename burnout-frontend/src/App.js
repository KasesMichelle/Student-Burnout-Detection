import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import Login        from './pages/Login';
import Register     from './pages/Register';
import Dashboard    from './pages/Dashboard';
import Assessment   from './pages/Assessment';
import { HistoryList, HistoryDetail } from './pages/History';
import Notifications from './pages/Notifications';
import Wellness     from './pages/Wellness';
import Counsellor   from './pages/Counsellor';
import Settings     from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';

import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard"     element={<Dashboard />} />
            <Route path="/assessment"    element={<Assessment />} />
            <Route path="/history"       element={<HistoryList />} />
            <Route path="/history/:id"   element={<HistoryDetail />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/wellness"      element={<Wellness />} />
            <Route path="/counsellor"    element={<Counsellor />} />
            <Route path="/settings"      element={<Settings />} />

            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}