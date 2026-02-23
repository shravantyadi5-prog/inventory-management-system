import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './components/DashboardLayout';
import InventoryPage from './pages/InventoryPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import MobileScannerPage from './pages/MobileScannerPage';
import ItemDetailsPage from './pages/ItemDetailsPage';

const ProtectedLayout = () => {
  // Mock Auth Check
  const isAuthenticated = true;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LandingPage />} />

        {/* Protected Routes */}
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Navigate to="/inventory" />} /> {/* Redirect Dashboard to Inventory for now */}
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/inventory/:id" element={<ItemDetailsPage />} />
          <Route path="/suppliers" element={<div className="text-2xl font-bold">Suppliers Coming Soon...</div>} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/scanner" element={<MobileScannerPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
