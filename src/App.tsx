import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SupplierProfile from './pages/SupplierProfile';
import Buyers from './pages/Buyers';
import Products from './pages/Products';
import CreateInvoice from './pages/CreateInvoice';
import Reports from './pages/Reports';
import InvoiceView from './pages/InvoiceView';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="supplier" element={<SupplierProfile />} />
              <Route path="buyers" element={<Buyers />} />
              <Route path="products" element={<Products />} />
              <Route path="create-invoice" element={<CreateInvoice />} />
              <Route path="reports" element={<Reports />} />
              <Route path="invoice/:id" element={<InvoiceView />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;