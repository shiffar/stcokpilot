import React, { useEffect, useState } from 'react';
import { useAppContext } from './context/AppContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import OrdersPage from './pages/OrdersPage';
import BottomNav from './components/BottomNav';
import ProductFormPage from './pages/ProductFormPage';
import OrderFormPage from './pages/OrderFormPage';
import ProductDetailPage from './pages/ProductDetailPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProfilePage from './pages/ProfilePage';
import LowStockPage from './pages/LowStockPage';
import AccountingPage from './pages/AccountingPage';
import NotificationsPage from './pages/NotificationsPage';
import OfflinePage from './pages/OfflinePage';
import DailySalesPage from './pages/DailySalesPage';
import SideNav from './components/SideNav';
import ToastContainer from './components/ToastContainer';

const App: React.FC = () => {
    const { isAuthenticated, view, theme, primaryColor } = useAppContext();
    const [isOffline, setIsOffline] = useState(!navigator.onLine);
    const [isSideNavCollapsed, setIsSideNavCollapsed] = useState(false);

    useEffect(() => {
        const handleOffline = () => setIsOffline(true);
        const handleOnline = () => setIsOffline(false);

        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);

        return () => {
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnline);
        };
    }, []);

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);

     useEffect(() => {
        const adjustColor = (color: string, amount: number) => {
            return '#' + color.replace(/^#/, '').replace(/../g, c => ('0'+Math.min(255, Math.max(0, parseInt(c, 16) + amount)).toString(16)).substr(-2));
        };

        const gradientFromColor = adjustColor(primaryColor, 25);
        const gradientToColor = adjustColor(primaryColor, -25);
        const gradientHoverFromColor = adjustColor(primaryColor, -15);
        const gradientHoverToColor = adjustColor(primaryColor, -45);
        const focusColor = adjustColor(primaryColor, -25);

        const styleId = 'dynamic-primary-color';
        let styleTag = document.getElementById(styleId);
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.id = styleId;
            document.head.appendChild(styleTag);
        }
        styleTag.innerHTML = `
            :root {
                --color-primary: ${primaryColor};
                --color-primary-focus: ${focusColor};
                --color-primary-gradient-from: ${gradientFromColor};
                --color-primary-gradient-to: ${gradientToColor};
                --color-primary-gradient-hover-from: ${gradientHoverFromColor};
                --color-primary-gradient-hover-to: ${gradientHoverToColor};
            }
        `;
    }, [primaryColor]);


    const renderPage = () => {
        switch (view.page) {
            case 'dashboard':
                return <DashboardPage />;
            case 'products':
                return <ProductsPage />;
            case 'productDetail':
                return <ProductDetailPage />;
            case 'productForm':
                return <ProductFormPage />;
            case 'orders':
                return <OrdersPage />;
            case 'orderDetail':
                return <OrderDetailPage />;
            case 'orderForm':
                return <OrderFormPage />;
            case 'profile':
                return <ProfilePage />;
            case 'lowStock':
                return <LowStockPage />;
            case 'accounting':
                return <AccountingPage />;
            case 'dailySales':
                return <DailySalesPage />;
            case 'notifications':
                return <NotificationsPage />;
            default:
                return <DashboardPage />;
        }
    };

    return (
        <div className="font-sans antialiased text-slate-800 dark:text-slate-100 min-h-screen">
            <ToastContainer />
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-gray-100 to-sky-100 dark:from-emerald-950 dark:via-slate-900 dark:to-black"></div>
                <div className="absolute top-0 left-0 h-96 w-96 rounded-full bg-gradient-to-br from-primary/20 to-teal-400/20 blur-3xl opacity-50 animate-blob"></div>
                <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-gradient-to-br from-sky-400/20 to-blue-500/20 blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-gradient-to-br from-green-400/20 to-emerald-500/20 blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
            </div>

            {isOffline ? (
                <OfflinePage />
            ) : isAuthenticated ? (
                <div className="lg:flex">
                    <SideNav 
                        isCollapsed={isSideNavCollapsed} 
                        onToggle={() => setIsSideNavCollapsed(prev => !prev)} 
                    />
                    <div className={`relative container mx-auto max-w-lg md:max-w-3xl lg:max-w-none flex-grow h-screen bg-transparent flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${isSideNavCollapsed ? 'lg:ml-24' : 'lg:ml-64'}`}>
                        <main className="flex-grow overflow-y-auto pb-28 lg:pb-4 no-scrollbar">
                            {renderPage()}
                        </main>
                        <BottomNav />
                    </div>
                </div>
            ) : (
                <LoginPage />
            )}
        </div>
    );
};

export default App;