// src/App.jsx
// Root component — sets up routing for the SIMS application.
//
// Public routes:  /  → Login
// Protected routes (require session login):
//   /dashboard  → Dashboard (home)
//   /sparepart  → Add spare parts
//   /stockin    → Record stock in
//   /stockout   → Manage stock out (CRUD)
//   /reports    → View reports & stock status

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SparePart from './pages/SparePart';
import StockIn from './pages/StockIn';
import StockOut from './pages/StockOut';
import Reports from './pages/Reports';

// Check if user is logged in via session storage
function ProtectedRoute({ children }) {
    const isLoggedIn = sessionStorage.getItem('sims_user');
    return isLoggedIn ? children : <Navigate to="/" replace />;
}

// Layout wrapper: sidebar (sticky 260px flex child) + main (flex-1 scrollable area)
function Layout({ children }) {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
            {/* Sidebar: sticky 260px on desktop, hidden on mobile */}
            <Navbar />
            {/* Main content: flex-1 fills the rest; top padding on mobile for the fixed header */}
            <main style={{ flex: 1, minWidth: 0, overflowX: 'hidden' }}
                className="pt-[57px] md:pt-0">
                <div className="p-5 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public */}
                <Route path="/" element={<Login />} />

                {/* Protected — all wrapped in Layout (sidebar) */}
                <Route path="/dashboard" element={
                    <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>
                } />
                <Route path="/sparepart" element={
                    <ProtectedRoute><Layout><SparePart /></Layout></ProtectedRoute>
                } />
                <Route path="/stockin" element={
                    <ProtectedRoute><Layout><StockIn /></Layout></ProtectedRoute>
                } />
                <Route path="/stockout" element={
                    <ProtectedRoute><Layout><StockOut /></Layout></ProtectedRoute>
                } />
                <Route path="/reports" element={
                    <ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>
                } />

                {/* Catch-all → login */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
