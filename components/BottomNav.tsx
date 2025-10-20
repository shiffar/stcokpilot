import React from 'react';
import { useAppContext } from '../context/AppContext';

const BottomNav: React.FC = () => {
    const { view, navigate } = useAppContext();

    const navItems: { name: 'dashboard' | 'products' | 'orders' | 'accounting' | 'profile'; icon: string; label: string }[] = [
        { name: 'dashboard', icon: 'fa-duotone fa-house', label: 'Home' },
        { name: 'products', icon: 'fa-duotone fa-boxes-stacked', label: 'Products' },
        { name: 'orders', icon: 'fa-duotone fa-receipt', label: 'Orders' },
        { name: 'accounting', icon: 'fa-duotone fa-chart-pie', label: 'Accounting' },
        { name: 'profile', icon: 'fa-duotone fa-user', label: 'Profile' }
    ];

    return (
        <div className="lg:hidden absolute bottom-4 inset-x-4 z-50">
            <div className="bg-white/60 dark:bg-slate-800/70 backdrop-blur-xl border border-white/20 dark:border-slate-300/10 rounded-full shadow-glass">
                <div className="flex justify-around items-center h-16">
                    {navItems.map((item) => {
                        const isActive = view.page === item.name;
                        return (
                            <div key={item.name} className="flex-1 flex justify-center items-center h-full">
                                <div
                                    className={`
                                    relative flex flex-col items-center 
                                    transition-transform duration-300 ease-in-out
                                    ${isActive ? '-translate-y-4' : 'translate-y-0'}
                                `}
                                    style={{ willChange: 'transform' }}
                                >
                                    <button
                                        onClick={() => navigate({ page: item.name })}
                                        className={`
                                            rounded-full flex items-center justify-center
                                            transition-all duration-300 ease-in-out
                                            ${isActive
                                                ? 'w-16 h-16 bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white shadow-lg border-4 border-slate-50 dark:border-[#072A2B]'
                                                : 'w-12 h-12 text-slate-500 dark:text-slate-400 hover:text-primary bg-transparent'
                                            }
                                        `}
                                        aria-label={item.label}
                                        aria-current={isActive ? 'page' : undefined}
                                    >
                                        <i className={`${item.icon} transition-all duration-300 ${isActive ? 'text-3xl' : 'text-2xl'}`}></i>
                                    </button>
                                    <span
                                        className={`
                                            absolute top-full inset-x-0 text-center text-xs font-semibold text-primary dark:text-primary mt-1.5
                                            transition-opacity duration-300
                                            ${isActive ? 'opacity-100' : 'opacity-0'}
                                        `}
                                        aria-hidden={!isActive}
                                    >
                                        {item.label}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default BottomNav;