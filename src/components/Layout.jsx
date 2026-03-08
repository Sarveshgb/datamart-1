import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Database } from 'lucide-react';
import './Layout.css';

const Layout = () => {
    return (
        <div className="layout-container">
            <header className="layout-header">
                <div className="layout-header-content">
                    <Link to="/" className="logo-link">
                        <Database className="logo-icon" />
                        <span className="logo-text">DataMart</span>
                    </Link>
                    <div className="header-subtitle">High-Performance Dashboard</div>
                </div>
            </header>

            <main className="layout-main">
                {/* The Outlet renders the child routes. Suspense handles the lazy loading of page components. */}
                <React.Suspense fallback={
                    <div className="loading-container">
                        <div className="spinner"></div>
                    </div>
                }>
                    <Outlet />
                </React.Suspense>
            </main>

            <footer className="layout-footer">
                <div className="footer-content">
                    <p>© 2026 DataMart Dashboard.</p>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
