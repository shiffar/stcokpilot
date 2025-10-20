import React, { useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import { OrderStatus, Product, Category, Order, PaymentStatus } from '../types';
import StatCardSkeleton from '../components/skeletons/StatCardSkeleton';
import SkeletonPlaceholder from '../components/skeletons/SkeletonPlaceholder';
import TransactionRowSkeleton from '../components/skeletons/TransactionRowSkeleton';
import ChartCard from '../components/ChartCard';

type TimePeriod = 'last_7_days' | 'last_30_days' | 'all_time';

type ProductSummaryItem = {
    product: Product;
    quantitySold: number;
    totalRevenue: number;
    totalCOGS: number;
    totalProfit: number;
};


const escapeCsvField = (field: any): string => {
    const str = String(field ?? '');
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

const getPaymentStatusStyle = (status: PaymentStatus) => {
    switch (status) {
        case PaymentStatus.Paid: return 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400';
        case PaymentStatus.Unpaid: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400';
    }
};

const AccountingPage: React.FC = () => {
    const { orders, getProductById, isLoading, theme, navigate, addToast } = useAppContext();
    const [timePeriod, setTimePeriod] = useState<TimePeriod>('all_time');

    const categoryColors: Record<Category, string> = {
        'Dresses': '#fb7185', // rose-400
        'Clothing': '#60a5fa', // blue-400
        'Handbags': '#a78bfa', // violet-400
        'Accessories': '#facc15', // yellow-400
        'Skincare': '#38bdf8', // sky-400
        'Makeup': '#f472b6', // pink-400
        'Other': '#94a3b8' // slate-400
    };

    const getCategoryColor = (category: Category) => categoryColors[category] || '#94a3b8';

    const filteredOrders = useMemo(() => {
        const completedOrders = orders.filter(o => o.status === OrderStatus.Completed);
        if (timePeriod === 'all_time') return completedOrders;
        const now = new Date();
        const daysToSubtract = timePeriod === 'last_7_days' ? 7 : 30;
        const startDate = new Date(new Date().setDate(now.getDate() - daysToSubtract));
        return completedOrders.filter(order => new Date(order.date) >= startDate);
    }, [orders, timePeriod]);

    const financialStats = useMemo(() => {
        const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
        const totalCOGS = filteredOrders.reduce((orderSum, order) => orderSum + order.items.reduce((itemSum, item) => itemSum + ((getProductById(item.productId)?.costPrice || 0) * item.quantity), 0), 0);
        const grossProfit = totalRevenue - totalCOGS;
        return { totalRevenue, totalCOGS, grossProfit, transactions: filteredOrders.length };
    }, [filteredOrders, getProductById]);

    const productSummary = useMemo(() => {
        const summary: { [key: string]: ProductSummaryItem } = {};
        filteredOrders.forEach(order => {
            order.items.forEach(item => {
                const product = getProductById(item.productId);
                if (product) {
                    if (!summary[product.id]) {
                        summary[product.id] = { product, quantitySold: 0, totalRevenue: 0, totalCOGS: 0, totalProfit: 0 };
                    }
                    const revenue = item.price * item.quantity;
                    const cogs = product.costPrice * item.quantity;
                    summary[product.id].quantitySold += item.quantity;
                    summary[product.id].totalRevenue += revenue;
                    summary[product.id].totalCOGS += cogs;
                    summary[product.id].totalProfit += revenue - cogs;
                }
            });
        });
        return summary;
    }, [filteredOrders, getProductById]);

    const salesChartData = useMemo(() => {
        const dataMap: { [key: string]: { revenue: number, cogs: number, profit: number } } = {};
        const now = new Date();
        const days = timePeriod === 'last_7_days' ? 7 : (timePeriod === 'last_30_days' ? 30 : 0);
        const dateArray: string[] = [];
        if (days > 0) {
            for (let i = days - 1; i >= 0; i--) {
                const date = new Date();
                date.setDate(now.getDate() - i);
                const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                dateArray.push(formattedDate);
                dataMap[formattedDate] = { revenue: 0, cogs: 0, profit: 0 };
            }
        }
        filteredOrders.forEach(order => {
            const date = new Date(order.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (dataMap[date] === undefined && timePeriod === 'all_time') {
                 dataMap[date] = { revenue: 0, cogs: 0, profit: 0 };
            }
            if (dataMap[date]) {
                const orderCOGS = order.items.reduce((sum, item) => sum + ((getProductById(item.productId)?.costPrice || 0) * item.quantity), 0);
                dataMap[date].revenue += order.total;
                dataMap[date].cogs += orderCOGS;
                dataMap[date].profit += order.total - orderCOGS;
            }
        });
        const sortedKeys = timePeriod === 'all_time' ? Object.keys(dataMap).sort((a,b) => new Date(a).getTime() - new Date(b).getTime()) : dateArray;
        return sortedKeys.map(date => ({ name: date, Revenue: dataMap[date]?.revenue || 0, COGS: dataMap[date]?.cogs || 0, Profit: dataMap[date]?.profit || 0 }));
    }, [filteredOrders, getProductById, timePeriod]);
    
    const topProductsByProfit = useMemo(() => (Object.values(productSummary) as ProductSummaryItem[]).sort((a, b) => b.totalProfit - a.totalProfit).slice(0, 5), [productSummary]);
    const categoryPerformance = useMemo(() => {
        const categoryMap: { [key: string]: { profit: number } } = {};
        (Object.values(productSummary) as ProductSummaryItem[]).forEach(summary => {
            const category = summary.product.category;
            if(!categoryMap[category]){ categoryMap[category] = { profit: 0 }; }
            categoryMap[category].profit += summary.totalProfit;
        });
        return Object.entries(categoryMap).map(([category, data]) => ({ category: category as Category, ...data })).sort((a,b) => b.profit - a.profit);
    }, [productSummary]);

    const createAndDownloadCsv = (csvContent: string, reportType: 'orders' | 'products') => {
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `stockpilot_${reportType}_report_${timePeriod}_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleCopyToClipboard = (content: string) => {
        navigator.clipboard.writeText(content).then(() => {
            addToast({ title: 'Copied to Clipboard', message: 'Report data copied. You can now paste it into a spreadsheet.', type: 'success' });
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            addToast({ title: 'Copy Failed', message: 'Could not copy data to clipboard.', type: 'error' });
        });
    };

    const generateOrderReportData = (separator: ',' | '\t'): string => {
        const escapeFn = separator === ',' ? escapeCsvField : (val: any) => String(val ?? '');
        const headers = ["Order ID", "Date", "Customer Name", "Customer Address", "Customer Phone", "Payment Status", "Shipping Method", "Tracking Number", "Total Price", "Order COGS", "Order Profit"];
        let content = headers.map(escapeFn).join(separator) + "\n";
        let totalRevenueSum = 0, totalCogsSum = 0, totalProfitSum = 0;
        filteredOrders.forEach(order => {
            const orderCOGS = order.items.reduce((sum, item) => sum + ((getProductById(item.productId)?.costPrice || 0) * item.quantity), 0);
            const orderProfit = order.total - orderCOGS;
            totalRevenueSum += order.total; totalCogsSum += orderCOGS; totalProfitSum += orderProfit;
            const row = [order.id, new Date(order.date).toLocaleDateString(), order.customerName, order.customerAddress, order.customerPhone, order.paymentStatus, order.shippingMethod, order.trackingNumber || 'N/A', order.total.toFixed(2), orderCOGS.toFixed(2), orderProfit.toFixed(2)];
            content += row.map(escapeFn).join(separator) + "\n";
        });
        const totalRow = ["Total", "", "", "", "", "", "", "", totalRevenueSum.toFixed(2), totalCogsSum.toFixed(2), totalProfitSum.toFixed(2)];
        content += totalRow.map(escapeFn).join(separator) + "\n";
        return content;
    };
    
    const generateProductReportData = (separator: ',' | '\t'): string => {
        const escapeFn = separator === ',' ? escapeCsvField : (val: any) => String(val ?? '');
        const headers = ["SKU", "Product Name", "Category", "Cost Price", "Selling Price", "Quantity Sold", "Total Revenue", "Total COGS", "Total Profit"];
        let content = headers.map(escapeFn).join(separator) + "\n";
        let totalQuantity = 0, totalRevenue = 0, totalCOGS = 0, totalProfit = 0;
        (Object.values(productSummary) as ProductSummaryItem[]).forEach(summary => {
            totalQuantity += summary.quantitySold; totalRevenue += summary.totalRevenue; totalCOGS += summary.totalCOGS; totalProfit += summary.totalProfit;
            const row = [summary.product.sku, summary.product.name, summary.product.category, summary.product.costPrice.toFixed(2), summary.product.sellingPrice.toFixed(2), summary.quantitySold, summary.totalRevenue.toFixed(2), summary.totalCOGS.toFixed(2), summary.totalProfit.toFixed(2)];
            content += row.map(escapeFn).join(separator) + "\n";
        });
        const totalRow = ["Total", "", "", "", "", totalQuantity, totalRevenue.toFixed(2), totalCOGS.toFixed(2), totalProfit.toFixed(2)];
        content += totalRow.map(escapeFn).join(separator) + "\n";
        return content;
    };
    
    const handleExport = (type: 'orders' | 'products') => {
        const hasData = type === 'orders' ? filteredOrders.length > 0 : Object.keys(productSummary).length > 0;
        if (!hasData) {
            addToast({ title: 'No Data', message: `There is no ${type} data to export for the selected period.`, type: 'info' });
            return;
        }
        const generator = type === 'orders' ? generateOrderReportData : generateProductReportData;
        const csvContent = "data:text/csv;charset=utf-8," + generator(',');
        createAndDownloadCsv(csvContent, type);
    };

    const handleCopy = (type: 'orders' | 'products') => {
        const hasData = type === 'orders' ? filteredOrders.length > 0 : Object.keys(productSummary).length > 0;
        if (!hasData) {
            addToast({ title: 'No Data', message: `There is no ${type} data to copy for the selected period.`, type: 'info' });
            return;
        }
        const generator = type === 'orders' ? generateOrderReportData : generateProductReportData;
        const tsvContent = generator('\t');
        handleCopyToClipboard(tsvContent);
    };

    const timePeriodOptions: { id: TimePeriod; label: string }[] = [{ id: 'last_7_days', label: '7 Days' }, { id: 'last_30_days', label: '30 Days' }, { id: 'all_time', label: 'All Time' }];
    
    if (isLoading) {
        return (
            <div className="min-h-full">
                <Header title="Accounting" />
                <div className="px-4 lg:px-6 xl:px-8 pb-4 space-y-4">
                    <SkeletonPlaceholder className="h-10 w-full rounded-full" />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton />
                    </div>
                    <div className="bg-white/70 dark:bg-slate-800/60 p-4 rounded-xl shadow-lg mt-4"><SkeletonPlaceholder className="h-[300px] w-full" /></div>
                    <div className="bg-white/70 dark:bg-slate-800/60 p-4 rounded-2xl shadow-lg"><SkeletonPlaceholder className="h-6 w-1/3 mb-3" /><div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <TransactionRowSkeleton key={i} />)}</div></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full">
            <Header title="Accounting" />
            <div className="px-4 lg:px-6 xl:px-8 pb-4 space-y-4">
                <div className="bg-slate-100 dark:bg-slate-800/70 p-1.5 rounded-full grid grid-cols-3 gap-1.5 shadow-md border border-white/20 dark:border-slate-300/10">
                    {timePeriodOptions.map(opt => (
                        <button key={opt.id} onClick={() => setTimePeriod(opt.id)} className={`py-2 text-sm font-semibold rounded-full transition-colors ${timePeriod === opt.id ? 'bg-white dark:bg-slate-700 shadow text-primary' : 'text-slate-600 dark:text-slate-400'}`}>
                            {opt.label}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard title="Total Revenue" value={`Rs${financialStats.totalRevenue.toFixed(2)}`} icon={<i className="fa-duotone fa-rupee-sign text-2xl text-green-800"></i>} color="rgba(52, 211, 153, 0.2)" />
                    <StatCard title="Total COGS" value={`Rs${financialStats.totalCOGS.toFixed(2)}`} icon={<i className="fa-duotone fa-shopping-cart text-2xl text-red-800"></i>} color="rgba(248, 113, 113, 0.2)" />
                    <StatCard title="Gross Profit" value={`Rs${financialStats.grossProfit.toFixed(2)}`} icon={<i className="fa-duotone fa-chart-pie text-2xl text-blue-800" />} color="rgba(96, 165, 250, 0.2)" />
                    <StatCard title="Transactions" value={`${financialStats.transactions}`} icon={<i className="fa-duotone fa-file-lines text-2xl text-indigo-800"></i>} color="rgba(129, 140, 248, 0.2)" />
                </div>

                <ChartCard title="Financial Performance" data={salesChartData} type="line" config={{ dataKeyX: 'name', lines: [{ dataKey: 'Revenue', stroke: '#34D399' }, { dataKey: 'COGS', stroke: '#F87171' }, { dataKey: 'Profit', stroke: '#60A5FA' }], isDark: theme === 'dark' }} />
                
                <ChartCard
                    title="Profit by Category"
                    data={categoryPerformance}
                    type="bar"
                    config={{
                        dataKeyX: 'category',
                        bars: [{ 
                            dataKey: 'profit', 
                            fillByData: (entry: { category: Category }) => getCategoryColor(entry.category) 
                        }],
                        isDark: theme === 'dark'
                    }}
                />

                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-4 rounded-2xl">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Top Profitable Products</h3>
                        <div className="space-y-3">
                            {topProductsByProfit.length > 0 ? topProductsByProfit.map(({ product, totalProfit }) => (
                                <div key={product.id} className="items-center">
                                    <div className="flex justify-between items-center text-sm mb-1">
                                        <span className="font-semibold text-slate-700 dark:text-slate-300 truncate pr-2">{product.name}</span>
                                        <span className="font-bold text-green-600 dark:text-green-400">Rs{totalProfit.toFixed(2)}</span>
                                    </div>
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                        <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(totalProfit / (financialStats.grossProfit || 1)) * 100}%` }}></div>
                                    </div>
                                </div>
                            )) : <p className="text-center text-slate-500 dark:text-slate-400 py-4">No profitable products in this period.</p>}
                        </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-4 rounded-2xl">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Transactions</h3>
                        <div className="space-y-3 max-h-96 overflow-y-auto no-scrollbar">
                            {filteredOrders.length > 0 ? (
                                filteredOrders.map(order => (
                                    <div key={order.id} className="flex justify-between items-center p-3 bg-slate-100/50 dark:bg-slate-900/30 rounded-lg">
                                        <div>
                                            <p className="font-semibold text-slate-700 dark:text-slate-300">Order #{order.id.slice(-6).toUpperCase()}</p>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">{order.customerName} - {new Date(order.date).toLocaleDateString()}</p>
                                            <span className={`px-2 py-0.5 mt-1 inline-block text-xs font-semibold rounded-full ${getPaymentStatusStyle(order.paymentStatus)}`}>
                                                {order.paymentStatus}
                                            </span>
                                        </div>
                                        <div className="text-right flex items-center gap-4">
                                            <p className="font-bold text-lg text-slate-800 dark:text-slate-200">Rs{order.total.toFixed(2)}</p>
                                            <button 
                                                onClick={() => navigate({ page: 'orderDetail', orderId: order.id })}
                                                className="w-10 h-10 flex items-center justify-center text-slate-600 dark:text-slate-400 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-700/50 transition-colors"
                                                aria-label={`View details for order ${order.id.slice(-6).toUpperCase()}`}
                                            >
                                                <i className="fa-duotone fa-arrow-right text-xl"></i>
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-slate-500 dark:text-slate-400 py-4">No transactions in this period.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-4 rounded-2xl space-y-4">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Export Reports</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">Order Report</h4>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button onClick={() => handleExport('orders')} className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white font-semibold rounded-lg hover:bg-primary-focus transition-colors shadow-md">
                                    <i className="fa-duotone fa-file-csv text-xl"></i>
                                    <span>Download CSV</span>
                                </button>
                                <button onClick={() => handleCopy('orders')} className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors shadow-md">
                                    <i className="fa-duotone fa-clipboard text-xl"></i>
                                    <span>Copy for Sheets</span>
                                </button>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">Product Report</h4>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button onClick={() => handleExport('products')} className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white font-semibold rounded-lg hover:bg-primary-focus transition-colors shadow-md">
                                    <i className="fa-duotone fa-file-csv text-xl"></i>
                                    <span>Download CSV</span>
                                </button>
                                <button onClick={() => handleCopy('products')} className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors shadow-md">
                                    <i className="fa-duotone fa-clipboard text-xl"></i>
                                    <span>Copy for Sheets</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccountingPage;