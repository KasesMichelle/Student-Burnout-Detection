import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

/**
 * Wraps all authenticated routes.
 * If there is no token, sends the user to /login.
 * If loading (restoring session), shows nothing to avoid flash.
 */
export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user)   return <Navigate to="/login" replace />;

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
    </>
  );
}
