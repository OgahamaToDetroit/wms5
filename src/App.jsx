// src/App.jsx
import React, { useState, useEffect, createContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar';
import Homepage from './components/Homepage';
import LoginPage from './components/Login';
import SettingsPage from './components/Settings';
import ResetPasswordPage from './components/ResetPassword';
import Inventory from './components/Inventory';
import Products from './components/Products';
import Reports from './components/Reports';
import UserManagement from './components/UserManagement';

export const AuthContext = createContext();

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = sessionStorage.getItem('token');
  const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
  const userRole = currentUser.role || 'Operator';

  if (!token) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    alert(`การเข้าถึงถูกจำกัด: สิทธิ์ของคุณ (${userRole}) ไม่สามารถเข้าหน้านี้ได้`);
    return <Navigate to="/homepage" replace />;
  }
  return children;
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!sessionStorage.getItem('token'));

  // 🛡️ ลบส่วน beforeunload ออกไปเลยครับ 
  // เพราะ sessionStorage จะล้างตัวเองให้อัตโนมัติเมื่อปิด Browser/Tab อยู่แล้ว
  // การใส่ beforeunload จะไปทำให้ระบบทำงานผิดพลาดเวลา Refresh ครับ

  return (
    <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated }}>
      <div className="min-h-screen flex flex-col bg-base-200/30 transition-colors duration-300">
        <Navbar />
        <div className="relative flex-1">
          <main className="h-full p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            <Routes>
              <Route path="/" element={<Navigate to="/homepage" replace />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

              <Route path="/homepage" element={<ProtectedRoute><Homepage /></ProtectedRoute>} />
              <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              
              <Route path="/products" element={
                <ProtectedRoute allowedRoles={['Admin', 'Manager']}><Products /></ProtectedRoute>
              } />
              <Route path="/reports" element={
                <ProtectedRoute allowedRoles={['Admin', 'Manager']}><Reports /></ProtectedRoute>
              } />
              <Route path="/users" element={
                <ProtectedRoute allowedRoles={['Admin']}><UserManagement /></ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/homepage" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </AuthContext.Provider>
  );
}