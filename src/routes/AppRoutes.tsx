import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';
import DashboardPage from '../pages/DashboardPage';
import SettingsPage from '../pages/SettingsPage';
import InventoryPage from '../pages/InventoryPage';
import ItemDetailsPage from '../pages/ItemDetailsPage';
import MobileScannerPage from '../pages/MobileScannerPage';
const TeamPage = React.lazy(() => import('../pages/TeamPage'));
const ReportsPage = React.lazy(() => import('../pages/ReportsPage'));
import SuppliersPage from '../pages/SuppliersPage';
import ForecastingPage from '../pages/ForecastingPage';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuthStore } from '../store/authStore';

// Wrapper for pages that require authentication
const ProtectedLayout = () => {
    // In a real app, check auth token here
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    if (!isAuthenticated) return <Navigate to="/login" replace />;

    return (
        <DashboardLayout>
            <Outlet />
        </DashboardLayout>
    );
};

export function AppRoutes() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Protected Dashboard Routes */}
            <Route element={<ProtectedLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/forecasting" element={<ForecastingPage />} />

                {/* Placeholders for future modules */}
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/inventory/:id" element={<ItemDetailsPage />} />
                <Route path="/suppliers" element={<SuppliersPage />} />
                <Route path="team" element={<TeamPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="/scanner" element={<MobileScannerPage />} />
                <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
