import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import { Order, OrderStatus } from '../types';
import StatCardSkeleton from '../components/skeletons/StatCardSkeleton';
import ChartCardSkeleton from '../components/skeletons/ChartCardSkeleton';

const OrderSummaryDisplay: React.FC<{ orders: Order[] }> = ({ orders }) => {
    const summary = useMemo(() => {
        const initial = { [OrderStatus.Completed]: 0, [OrderStatus.Processing]: 0, [OrderStatus.Cancelled]: 0 };
        return orders.reduce((acc, order) => {
            acc[order.status]++;
            return acc;
        }, initial);
    }, [orders]);

    return (
        <div className="bg-slate-50 dark:bg-slate-800/70 p-4 rounded-2xl shadow-glass border border-white/20 dark:border-slate-300/10 h-full flex flex-col justify-center">
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">Orders Summary</p>
            <div className="space-y-2">
                <div className="flex items-center">
                    <i className="fa-duotone fa-circle-check text-xl text-green-500 mr-2"></i>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{summary.Completed} Completed</span>
                </div>
                <div className="flex items-center">
                    <i className="fa-duotone fa-clock text-xl text-yellow-500 mr-2"></i>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{summary.Processing} Processing</span>
                </div>
                <div className="flex items-center">
                    <i className="fa-duotone fa-circle-xmark text-xl text-red-500 mr-2"></i>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{summary.Cancelled} Cancelled</span>
                </div>
            </div>
        </div>
    );
};


const DashboardPage: React.FC = () => {
    const { user, products, orders, navigate, theme, notifications, isLoading } = useAppContext();
    const isDark = theme === 'dark';
    const hasUnread = useMemo(() => notifications.some(n => !n.read), [notifications]);

    const stats = useMemo(() => {
        const completedOrders = orders.filter(o => o.status === OrderStatus.Completed);
        const totalProfit = completedOrders.reduce((sum, order) => sum + order.profit, 0);
        
        const today = new Date().toISOString().slice(0, 10);
        const todaysSales = completedOrders
            .filter(o => o.date.slice(0, 10) === today)
            .reduce((sum, order) => sum + order.total, 0);

        const lowStockCount = products.filter(p => p.stock < user.lowStockThreshold).length;

        return {
            totalProfit,
            todaysSales,
            lowStockCount
        };
    }, [orders, products, user.lowStockThreshold]);

    const salesData = useMemo(() => {
        const data: { [key: string]: { sales: number, profit: number } } = {};
        const sortedOrders = [...orders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        sortedOrders.forEach(order => {
            if (order.status === OrderStatus.Completed) {
                const date = new Date(order.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                if (!data[date]) {
                    data[date] = { sales: 0, profit: 0 };
                }
                data[date].sales += order.total;
                data[date].profit += order.profit;
            }
        });

        return Object.keys(data).map(date => ({
            name: date,
            Sales: data[date].sales,
            Profit: data[date].profit
        })).slice(-15); // Show more data on larger screens
    }, [orders]);

    const topProducts = useMemo(() => {
        const productSales: { [key: string]: { name: string, quantity: number } } = {};
        orders.forEach(order => {
            if(order.status === OrderStatus.Completed) {
                order.items.forEach(item => {
                    const product = products.find(p => p.id === item.productId);
                    if (product) {
                        if (!productSales[product.id]) {
                            productSales[product.id] = { name: product.name, quantity: 0 };
                        }
                        productSales[product.id].quantity += item.quantity;
                    }
                });
            }
        });

        return Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5)
            .map(p => ({ name: p.name, Quantity: p.quantity }));

    }, [orders, products]);

    if (isLoading) {
        return (
            <div>
                <Header title="Dashboard" />
                <div className="px-4 lg:px-6 xl:px-8 pb-4">
                    <div className="mb-4">
                        <div className="w-3/4 h-9 bg-slate-200/80 dark:bg-slate-700/60 rounded-md animate-pulse mb-2"></div>
                        <div className="w-1/2 h-6 bg-slate-200/80 dark:bg-slate-700/60 rounded-md animate-pulse"></div>
                    </div>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <StatCardSkeleton />
                            <StatCardSkeleton />
                            <StatCardSkeleton />
                            <StatCardSkeleton />
                        </div>
                        <ChartCardSkeleton />
                        <ChartCardSkeleton />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full">
            <Header 
                title="Dashboard"
                action={
                    <div className="flex items-center space-x-2 pr-1">
                        <button 
                            onClick={() => navigate({ page: 'notifications' })} 
                            className="relative w-10 h-10 flex items-center justify-center text-slate-800 dark:text-slate-200 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            aria-label="View notifications"
                        >
                            <i className="fa-duotone fa-bell text-2xl"></i>
                            {hasUnread && (
                                <span className="absolute top-1.5 right-1.5 block w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-50 dark:border-slate-900" />
                            )}
                        </button>
                        <button onClick={() => navigate({ page: 'profile' })} className="w-11 h-11 rounded-full shadow-md border border-slate-200/50 dark:border-slate-600/50 overflow-hidden hover:ring-2 hover:ring-primary/50 transition-all hidden lg:block">
                            <img src={user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                        </button>
                    </div>
                } 
            />
            <div className="px-4 lg:px-6 xl:px-8 pb-4">
                <div className="mb-4">
                    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                        Hello, {user.name.split(' ')[0]}
                    </h1>
                    <p className="text-md text-slate-500 dark:text-slate-400 mt-1">
                        Welcome back!
                    </p>
                </div>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <StatCard 
                            title="Today's Sales" 
                            value={`Rs${stats.todaysSales.toFixed(2)}`}
                            icon={<i className="fa-duotone fa-rupee-sign text-2xl text-green-800"></i>}
                            color="rgba(52, 211, 153, 0.2)"
                            onClick={() => navigate({ page: 'dailySales' })}
                        />
                         <StatCard 
                            title="Total Profit" 
                            value={`Rs${stats.totalProfit.toFixed(2)}`}
                            icon={<i className="fa-duotone fa-chart-pie text-2xl text-blue-800" />}
                            color="rgba(96, 165, 250, 0.2)"
                        />
                        <StatCard 
                            title="Low Stock Alert" 
                            value={`${stats.lowStockCount} items`}
                            icon={<i className="fa-duotone fa-triangle-exclamation text-2xl text-yellow-800"></i>}
                            color="rgba(252, 211, 77, 0.2)"
                            onClick={() => navigate({ page: 'lowStock' })}
                        />
                        <OrderSummaryDisplay orders={orders} />
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <ChartCard
                            title="Sales Trend"
                            data={salesData}
                            type="line"
                            config={{
                                dataKeyX: 'name',
                                lines: [
                                    { dataKey: 'Sales', stroke: '#34D399' },
                                    { dataKey: 'Profit', stroke: '#60A5FA' }
                                ],
                                isDark
                            }}
                        />
                        
                        <ChartCard
                            title="Top Selling Products"
                            data={topProducts}
                            type="bar"
                            config={{
                                dataKeyX: 'name',
                                bars: [
                                    { dataKey: 'Quantity', fill: '#818cf8' }
                                ],
                                isDark
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;