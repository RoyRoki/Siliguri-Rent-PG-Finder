import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { AppProvider } from '../contexts/AppContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { WishlistProvider } from '../contexts/WishlistContext';
import { OnboardingProvider } from '../contexts/OnboardingContext';

// Public pages 
import HomePage from '../pages/user/HomePage';
import PropertyListings from '../pages/user/PropertyListings';
import PropertyDetails from '../pages/user/PropertyDetails';
import AboutPage from '../pages/user/AboutPage';
import ContactPage from '../pages/user/ContactPage';

// Admin pages
import AdminLogin from '../pages/admin/AdminLogin';
import AdminDashboard from '../pages/admin/AdminDashboard';
import RentManagement from '../pages/admin/RentManagement';
import PGManagement from '../pages/admin/PGManagement';
import CRMManagement from '../pages/admin/CRMManagement';
import DataSheet from '../pages/admin/DataSheet';

// Components
import ProtectedRoute from '../components/common/ProtectedRoute';
import Layout from '../components/common/Layout';
import AdminLayout from '../components/common/AdminLayout';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import NotificationContainer from '../components/ui/NotificationContainer';
import ErrorBoundary from '../components/common/ErrorBoundary';

const AppRouter = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ThemeProvider>
          <OnboardingProvider>
            <WishlistProvider>
              <AuthProvider>
                <AppProvider>
            <div className="min-h-screen bg-gray-50">
              <LoadingSpinner />
              <NotificationContainer />
              
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="properties" element={<PropertyListings />} />
                  <Route path="rent" element={<PropertyListings type="rent" />} />
                  <Route path="pg" element={<PropertyListings type="pg" />} />
                  <Route path="property/:id" element={<PropertyDetails />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="contact" element={<ContactPage />} />
                </Route>

                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute requireAdmin>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="rent" element={<RentManagement />} />
                  <Route path="pg" element={<PGManagement />} />
                  <Route path="crm" element={<CRMManagement />} />
                  <Route path="datasheet" element={<DataSheet />} />
                </Route>

                {/* Catch all route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
                </AppProvider>
              </AuthProvider>
            </WishlistProvider>
          </OnboardingProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default AppRouter;