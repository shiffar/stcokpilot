import React from 'react';
import { useAppContext } from '../context/AppContext';

interface SideNavProps {
    isCollapsed: boolean;
    onToggle: () => void;
}

const SideNav: React.FC<SideNavProps> = ({ isCollapsed, onToggle }) => {
    const { view, navigate, user, logout, appName, systemLogoUrl } = useAppContext();

    const navItems: { name: 'dashboard' | 'products' | 'orders' | 'accounting' | 'profile'; icon: string; label: string }[] = [
        { name: 'dashboard', icon: 'fa-duotone fa-house', label: 'Home' },
        { name: 'products', icon: 'fa-duotone fa-boxes-stacked', label: 'Products' },
        { name: 'orders', icon: 'fa-duotone fa-receipt', label: 'Orders' },
        { name: 'accounting', icon: 'fa-duotone fa-chart-pie', label: 'Accounting' },
        { name: 'profile', icon: 'fa-duotone fa-user', label: 'Profile' }
    ];

    return (
        <aside className={`hidden lg:flex flex-col h-screen fixed top-0 left-0 z-50 p-4 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-24' : 'w-64'}`}>
            <div className="flex-grow bg-white/60 dark:bg-slate-800/70 backdrop-blur-xl border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-glass flex flex-col">
                <div className={`flex items-center p-6 border-b border-slate-200/50 dark:border-slate-700/50 ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
                     <div className="w-10 h-10 bg-primary text-white rounded-lg flex items-center justify-center flex-shrink-0">
                        {systemLogoUrl ? (
                            <img src={systemLogoUrl} alt="System Logo" className="w-full h-full object-contain p-1" />
                        ) : (
                            <i className="fa-duotone fa-cube text-2xl"></i>
                        )}
                    </div>
                    <h1 className={`text-xl font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0' : 'max-w-md'}`}>{appName}</h1>
                </div>

                <nav className={`flex-grow space-y-2 transition-all duration-300 ${isCollapsed ? 'p-2' : 'p-4'}`}>
                    {navItems.map(item => {
                        const isActive = view.page === item.name;
                        return (
                            <button
                                key={item.name}
                                onClick={() => navigate({ page: item.name })}
                                title={isCollapsed ? item.label : undefined}
                                className={`w-full flex items-center text-left transition-all duration-200 font-semibold rounded-xl
                                    ${isCollapsed ? 'h-12 justify-center' : 'py-3 px-4 gap-4'}
                                    ${isActive
                                        ? 'bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white shadow-lg shadow-primary/30'
                                        : 'text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'
                                    }
                                `}
                            >
                                <i className={`${item.icon} text-2xl w-7 text-center flex-shrink-0`}></i>
                                <span className={`whitespace-nowrap overflow-hidden transition-all duration-200 ${isCollapsed ? 'max-w-0' : 'max-w-xs'}`}>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>
                
                <div className={`border-t border-slate-200/50 dark:border-slate-700/50 transition-all duration-300 ${isCollapsed ? 'p-2' : 'p-4'}`}>
                    <button
                        onClick={onToggle}
                        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className={`w-full flex items-center py-3 rounded-lg text-left transition-all duration-200 font-semibold text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 ${isCollapsed ? 'justify-center' : 'px-4 gap-4'}`}
                    >
                        <i className={`fa-duotone ${isCollapsed ? 'fa-chevrons-right' : 'fa-chevrons-left'} text-2xl w-7 text-center flex-shrink-0`}></i>
                        <span className={`whitespace-nowrap overflow-hidden transition-all duration-200 ${isCollapsed ? 'max-w-0' : 'max-w-xs'}`}>Collapse</span>
                    </button>
                </div>

                <div className={`border-t border-slate-200/50 dark:border-slate-700/50 transition-all duration-300 p-4`}>
                    <div className={`flex items-center transition-all duration-300 ${isCollapsed ? 'flex-col' : ''}`}>
                        <div className={`flex-shrink-0 transition-all duration-300 ${isCollapsed ? 'w-10 h-10' : 'w-11 h-11'}`}>
                            <img 
                                src={user.avatarUrl} 
                                alt="User Avatar" 
                                className="w-full h-full rounded-full object-cover" 
                            />
                        </div>
                        <div className={`flex-grow overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0 opacity-0 h-0' : 'ml-3 opacity-100 max-w-xs h-auto'}`}>
                            <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                        </div>
                        <button 
                            onClick={logout} 
                            title="Logout" 
                            className={`flex-shrink-0 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all duration-300 ${isCollapsed ? 'w-10 h-10 mt-2' : 'w-10 h-10 ml-auto'}`}
                            aria-label="Logout"
                        >
                            <i className="fa-duotone fa-right-from-bracket text-xl"></i>
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default SideNav;