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
import PurchaseOrdersPage from '../pages/PurchaseOrdersPage';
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

const LoadingScreen = () => (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
);

export const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route element={<ProtectedLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/inventory/:id" element={<ItemDetailsPage />} />
                <Route path="/scanner" element={<MobileScannerPage />} />
                <Route path="/suppliers" element={<SuppliersPage />} />
                <Route path="/purchase-orders" element={<PurchaseOrdersPage />} /> {/* Keep this route */}
                <Route path="/team" element={
                    <React.Suspense fallback={<LoadingScreen />}>
                        <TeamPage />
                    </React.Suspense>
                } />
                <Route path="/reports" element={
                    <React.Suspense fallback={<LoadingScreen />}>
                        <ReportsPage />
                    </React.Suspense>
                } />
                <Route path="/forecasting" element={<ForecastingPage />} />
                <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Support root path on deployed sites */}
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            {/* Fallback for unmatched routes */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};
