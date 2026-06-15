import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Pages
import Login        from './pages/Login';
import Register     from './pages/Register';
import Dashboard    from './pages/Dashboard';
import Assessment   from './pages/Assessment';
import { HistoryList, HistoryDetail } from './pages/History';
import Notifications from './pages/Notifications';

// Route guard
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes — all wrapped inside ProtectedRoute */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard"        element={<Dashboard />} />
            <Route path="/assessment"       element={<Assessment />} />
            <Route path="/history"          element={<HistoryList />} />
            <Route path="/history/:id"      element={<HistoryDetail />} />
            <Route path="/notifications"    element={<Notifications />} />
          </Route>

          {/* Catch-all: send to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
