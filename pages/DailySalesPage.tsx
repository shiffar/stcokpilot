import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import { Order, OrderStatus } from '../types';
import StatCardSkeleton from '../components/skeletons/StatCardSkeleton';
import ChartCardSkeleton from '../components/skeletons/ChartCardSkeleton';
import OrderCardSkeleton from '../components/skeletons/OrderCardSkeleton';

const escapeCsvField = (field: any): string => {
    const str = String(field ?? '');
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

const DailySalesPage: React.FC = () => {
    const { orders, navigate, getProductById, theme, isLoading } = useAppContext();

    const today = new Date().toISOString().slice(0, 10);

    const todaysCompletedOrders = useMemo(() => {
        return orders.filter(o => 
            o.status === OrderStatus.Completed && 
            o.date.slice(0, 10) === today
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [orders, today]);

    const stats = useMemo(() => {
        const totalSales = todaysCompletedOrders.reduce((sum, order) => sum + order.total, 0);
        const totalProfit = todaysCompletedOrders.reduce((sum, order) => sum + order.profit, 0);
        const orderCount = todaysCompletedOrders.length;
        const averageOrderValue = orderCount > 0 ? totalSales / orderCount : 0;
        
        return { totalSales, totalProfit, orderCount, averageOrderValue };
    }, [todaysCompletedOrders]);

    const hourlySalesData = useMemo(() => {
        const hourlyData: { [key: number]: { sales: number } } = {};
        for(let i=0; i<24; i++) {
            hourlyData[i] = { sales: 0 };
        }
        
        todaysCompletedOrders.forEach(order => {
            const hour = new Date(order.date).getHours();
            hourlyData[hour].sales += order.total;
        });

        return Object.keys(hourlyData).map(hour => ({
            name: `${parseInt(hour, 10).toString().padStart(2, '0')}:00`,
            Sales: hourlyData[parseInt(hour, 10)].sales,
        }));
    }, [todaysCompletedOrders]);
    
    const topProductsToday = useMemo(() => {
        const productSales: { [key: string]: { name: string, quantity: number } } = {};
        todaysCompletedOrders.forEach(order => {
            order.items.forEach(item => {
                const product = getProductById(item.productId);
                if (product) {
                    if (!productSales[product.id]) {
                        productSales[product.id] = { name: product.name, quantity: 0 };
                    }
                    productSales[product.id].quantity += item.quantity;
                }
            });
        });

        return Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);
    }, [todaysCompletedOrders, getProductById]);

    const generateDailyReportData = (separator: ',' | '\t'): string => {
        const escapeFn = separator === ',' ? escapeCsvField : (val: any) => String(val ?? '');
        const headers = ["Order ID", "Time", "Customer Name", "Items Sold", "Payment Status", "Total", "Profit"];
        let content = headers.map(escapeFn).join(separator) + "\n";
        
        todaysCompletedOrders.forEach(order => {
            const itemsSummary = order.items
                .map(item => {
                    const product = getProductById(item.productId);
                    return `${product?.name || 'Unknown'} (x${item.quantity})`;
                })
                .join('; ');

            const row = [
                order.id.slice(-6).toUpperCase(),
                new Date(order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                order.customerName,
                itemsSummary,
                order.paymentStatus,
                order.total.toFixed(2),
                order.profit.toFixed(2)
            ];
            content += row.map(escapeFn).join(separator) + "\n";
        });

        const totalRow = ["Total", "", "", "", "", stats.totalSales.toFixed(2), stats.totalProfit.toFixed(2)];
        content += totalRow.map(escapeFn).join(separator) + "\n";

        return content;
    };

    const createAndDownloadCsv = (csvContent: string) => {
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `stockpilot_daily_sales_${today}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleCopyToClipboard = (content: string) => {
        navigator.clipboard.writeText(content).then(() => {
            alert('Report data copied to clipboard. You can now paste it into Google Sheets or other spreadsheet software.');
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            alert('Failed to copy report data. Please try again.');
        });
    };

    const handleExport = () => {
        if (todaysCompletedOrders.length === 0) {
            alert("No sales data to export for today.");
            return;
        }
        const csvContent = "data:text/csv;charset=utf-8," + generateDailyReportData(',');
        createAndDownloadCsv(csvContent);
    };
    
    const handleCopy = () => {
        if (todaysCompletedOrders.length === 0) {
            alert("No sales data to copy for today.");
            return;
        }
        const tsvContent = generateDailyReportData('\t');
        handleCopyToClipboard(tsvContent);
    };


    if (isLoading) {
        return (
            <div>
                <Header title="Daily Sales" onBack={() => navigate({ page: 'dashboard' })} />
                <div className="px-4 lg:px-6 xl:px-8 pb-4 space-y-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton />
                    </div>
                    <ChartCardSkeleton />
                    <div className="space-y-3">
                        {Array.from({ length: 3 }).map((_, index) => <OrderCardSkeleton key={index} />)}
                    </div>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-full">
            <Header title="Daily Sales" onBack={() => navigate({ page: 'dashboard' })} />
            <div className="px-4 lg:px-6 xl:px-8 pb-4 space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard 
                        title="Total Sales" 
                        value={`Rs${stats.totalSales.toFixed(2)}`}
                        icon={<i className="fa-duotone fa-sack-dollar text-2xl text-green-800"></i>}
                        color="rgba(52, 211, 153, 0.2)"
                    />
                    <StatCard 
                        title="Total Profit" 
                        value={`Rs${stats.totalProfit.toFixed(2)}`}
                        icon={<i className="fa-duotone fa-chart-line text-2xl text-blue-800"></i>}
                        color="rgba(96, 165, 250, 0.2)"
                    />
                    <StatCard 
                        title="Orders" 
                        value={`${stats.orderCount}`}
                        icon={<i className="fa-duotone fa-file-invoice-dollar text-2xl text-purple-800"></i>}
                        color="rgba(167, 139, 250, 0.2)"
                    />
                    <StatCard 
                        title="Avg. Order Value" 
                        value={`Rs${stats.averageOrderValue.toFixed(2)}`}
                        icon={<i className="fa-duotone fa-calculator text-2xl text-orange-800"></i>}
                        color="rgba(251, 146, 60, 0.2)"
                    />
                </div>

                <ChartCard
                    title="Sales by Hour"
                    data={hourlySalesData}
                    type="bar"
                    config={{
                        dataKeyX: 'name',
                        bars: [{ dataKey: 'Sales', fill: '#34D399' }],
                        isDark: theme === 'dark'
                    }}
                />

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-4 rounded-2xl">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Today's Orders</h3>
                        <div className="space-y-3 max-h-96 overflow-y-auto no-scrollbar">
                            {todaysCompletedOrders.length > 0 ? todaysCompletedOrders.map(order => (
                                <div key={order.id} onClick={() => navigate({ page: 'orderDetail', orderId: order.id })} className="flex justify-between items-center p-3 bg-slate-100/50 dark:bg-slate-900/30 rounded-lg cursor-pointer hover:bg-slate-200/50 dark:hover:bg-slate-700/30">
                                    <div>
                                        <p className="font-semibold text-slate-700 dark:text-slate-300">#{order.id.slice(-6).toUpperCase()}</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">{order.customerName}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-slate-800 dark:text-slate-200">Rs{order.total.toFixed(2)}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(order.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                    </div>
                                </div>
                            )) : <p className="text-center text-slate-500 dark:text-slate-400 py-4">No sales yet today.</p>}
                        </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-4 rounded-2xl">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Top Products Today</h3>
                        <div className="space-y-3">
                            {topProductsToday.length > 0 ? topProductsToday.map(p => (
                                <div key={p.name} className="flex justify-between items-center p-2 rounded-lg">
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">{p.name}</span>
                                    <span className="font-bold text-primary">{p.quantity} sold</span>
                                </div>
                            )) : <p className="text-center text-slate-500 dark:text-slate-400 py-4">No products sold yet today.</p>}
                        </div>
                    </div>
                </div>


                <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-4 rounded-2xl">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Export Daily Report</h3>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button 
                            onClick={handleExport}
                            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white font-semibold rounded-lg hover:bg-primary-focus transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={todaysCompletedOrders.length === 0}
                        >
                            <i className="fa-duotone fa-file-csv text-xl"></i>
                            <span>Download CSV</span>
                        </button>
                        <button 
                            onClick={handleCopy}
                            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={todaysCompletedOrders.length === 0}
                        >
                            <i className="fa-duotone fa-clipboard text-xl"></i>
                            <span>Copy for Sheets</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DailySalesPage;
