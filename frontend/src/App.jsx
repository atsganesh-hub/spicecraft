import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { RestaurantProvider } from './context/RestaurantContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';

import WelcomePage from './pages/WelcomePage';
import UserLoginPage from './pages/UserLoginPage';
import UserSignupPage from './pages/UserSignupPage';
import AdminLoginPage from './pages/AdminLoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

import UserLayout from './layouts/UserLayout';
import UserHome from './user/UserHome';
import UserExplore from './user/UserExplore';
import UserCart from './user/UserCart';
import UserProfile from './user/UserProfile';
import UserOrders from './user/UserOrders';

import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './admin/AdminDashboard';
import AdminFoods from './admin/AdminFoods';
import AdminOrders from './admin/AdminOrders';
import AdminTables from './admin/AdminTables';
import AdminReports from './admin/AdminReports';
import AdminCustomers from './admin/AdminCustomers';
import AdminOffers from './admin/AdminOffers';
import AdminReviews from './admin/AdminReviews';
import AdminBills from './admin/AdminBills';
import AdminSettings from './admin/AdminSettings';

const App = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <RestaurantProvider>
          <AuthProvider>
            <CartProvider>
              <Routes>
                {/* Public & Separate Authentication Routes */}
                <Route path="/" element={<WelcomePage />} />
                <Route path="/user/login" element={<UserLoginPage />} />
                <Route path="/user/signup" element={<UserSignupPage />} />
                <Route
                  path="/user/forgot-password"
                  element={<ForgotPasswordPage portal="USER" />}
                />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin/forgot-password"
                  element={<ForgotPasswordPage portal="ADMIN" />}
                />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />

                {/* Protected Customer Routes (USER role only) */}
                <Route
                  path="/user"
                  element={
                    <ProtectedRoute allowedRole="USER">
                      <UserLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/user/home" replace />} />
                  <Route path="home" element={<UserHome />} />
                  <Route path="explore" element={<UserExplore />} />
                  <Route path="cart" element={<UserCart />} />
                  <Route path="profile" element={<UserProfile />} />
                  <Route path="orders" element={<UserOrders />} />
                </Route>

                {/* Protected Administrator Routes (ADMIN role only) */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRole="ADMIN">
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="foods" element={<AdminFoods />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="tables" element={<AdminTables />} />
                  <Route path="reports" element={<AdminReports />} />
                  <Route path="customers" element={<AdminCustomers />} />
                  <Route path="offers" element={<AdminOffers />} />
                  <Route path="reviews" element={<AdminReviews />} />
                  <Route path="bills" element={<AdminBills />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </CartProvider>
          </AuthProvider>
        </RestaurantProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
