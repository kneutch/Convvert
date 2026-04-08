import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth.store';
import AuthLayout from './layouts/AuthLayout';
import AppLayout from './layouts/AppLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SchemasPage from './pages/SchemasPage';
import SchemaNewPage from './pages/SchemaNewPage';
import SchemaDetailPage from './pages/SchemaDetailPage';
import MappingsPage from './pages/MappingsPage';
import MappingNewPage from './pages/MappingNewPage';
import MappingDetailPage from './pages/MappingDetailPage';
import ConvertPage from './pages/ConvertPage';
import ConversionsPage from './pages/ConversionsPage';
import ConversionDetailPage from './pages/ConversionDetailPage';
import SettingsPage from './pages/SettingsPage';
import TeamPage from './pages/TeamPage';
import ApiKeysPage from './pages/ApiKeysPage';
import BillingPage from './pages/BillingPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        </Route>
        <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/schemas" element={<SchemasPage />} />
          <Route path="/schemas/new" element={<SchemaNewPage />} />
          <Route path="/schemas/:id" element={<SchemaDetailPage />} />
          <Route path="/mappings" element={<MappingsPage />} />
          <Route path="/mappings/new" element={<MappingNewPage />} />
          <Route path="/mappings/:id" element={<MappingDetailPage />} />
          <Route path="/convert" element={<ConvertPage />} />
          <Route path="/conversions" element={<ConversionsPage />} />
          <Route path="/conversions/:id" element={<ConversionDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/api-keys" element={<ApiKeysPage />} />
          <Route path="/billing" element={<BillingPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
