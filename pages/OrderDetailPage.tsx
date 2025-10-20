import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import { Order, OrderStatus, OrderHistoryEntry, PaymentStatus, ShippingMethod } from '../types';
import ConfirmationDialog from '../components/ConfirmationDialog';
import ImageWithLoader from '../components/ImageWithLoader';
import SkeletonPlaceholder from '../components/skeletons/SkeletonPlaceholder';

const getStatusColor = (status: OrderStatus) => {
    switch (status) {
        case OrderStatus.Completed: return 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400';
        case OrderStatus.Processing: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-400';
        case OrderStatus.Cancelled: return 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400';
    }
};

const getPaymentStatusStyle = (status: PaymentStatus) => {
    switch (status) {
        case PaymentStatus.Paid: return 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400';
        case PaymentStatus.Unpaid: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400';
    }
};

const formatHistoryDate = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
};

const getStatusIcon = (status: OrderStatus) => {
    const iconClass = "text-2xl mr-3 flex-shrink-0";
    switch (status) {
        case OrderStatus.Completed: return <i className={`fa-duotone fa-circle-check ${iconClass} text-green-500`}></i>;
        case OrderStatus.Processing: return <i className={`fa-duotone fa-clock ${iconClass} text-yellow-500`}></i>;
        case OrderStatus.Cancelled: return <i className={`fa-duotone fa-circle-xmark ${iconClass} text-red-500`}></i>;
    }
};

const OrderDetailPage: React.FC = () => {
    const { view, getOrderById, getProductById, updateOrderStatus, navigate, deleteOrder, isLoading } = useAppContext();
    const [dialogState, setDialogState] = useState<{ isOpen: boolean; title: string; message: React.ReactNode; onConfirm: () => void; confirmVariant?: 'primary' | 'danger'; confirmText?: string; } | null>(null);

    if (view.page !== 'orderDetail') return null;
    
    if (isLoading) {
        return (
           <div className="min-h-full">
               <Header title="" />
               <div className="px-4 pb-4 space-y-4">
                   <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-white/50 dark:border-slate-300/10 shadow-lg shadow-glass p-5 rounded-2xl">
                       <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-700">
                           <div>
                               <SkeletonPlaceholder className="h-4 w-20 mb-2" />
                               <SkeletonPlaceholder className="h-6 w-36" />
                           </div>
                           <SkeletonPlaceholder className="h-4 w-24" />
                       </div>
                       <div className="flex justify-between items-center pt-4">
                           <SkeletonPlaceholder className="h-5 w-32" />
                           <div className="text-right">
                              <SkeletonPlaceholder className="h-4 w-12 mb-2" />
                              <SkeletonPlaceholder className="h-7 w-24" />
                           </div>
                       </div>
                   </div>

                   <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-white/50 dark:border-slate-300/10 shadow-lg shadow-glass p-5 rounded-2xl">
                       <SkeletonPlaceholder className="h-6 w-28 mb-3" />
                       <div className="space-y-3">
                           {Array.from({ length: 2 }).map((_, i) => (
                               <div key={i} className="flex justify-between items-center">
                                   <div className="flex items-center space-x-3">
                                       <SkeletonPlaceholder className="w-12 h-12 rounded-lg" />
                                       <div>
                                           <SkeletonPlaceholder className="h-5 w-32 mb-2" />
                                           <SkeletonPlaceholder className="h-4 w-24" />
                                       </div>
                                   </div>
                                   <SkeletonPlaceholder className="h-5 w-16" />
                               </div>
                           ))}
                       </div>
                   </div>
               </div>
           </div>
       );
    }
    
    const order = getOrderById(view.orderId) as Order;

    if (!order) {
        return (
            <div>
                <Header title="Order Not Found" onBack={() => navigate({ page: 'orders' })} />
                <p className="p-4">The order you are looking for does not exist.</p>
            </div>
        );
    }

    const handleStatusChange = (status: OrderStatus) => {
        if (order.status === status) return;
        setDialogState({
            isOpen: true,
            title: 'Confirm Status Change',
            message: `Are you sure you want to change the order status to "${status}"?`,
            onConfirm: () => {
                updateOrderStatus(order.id, status);
            },
            confirmText: 'Yes, Update',
            confirmVariant: 'primary'
        });
    };
    
    const handleDelete = () => {
        setDialogState({
            isOpen: true,
            title: 'Delete Order',
            message: (
                <>
                    <p>Are you sure you want to permanently delete this order?</p>
                    <p className="mt-2 text-sm text-yellow-600 dark:text-yellow-400">This action can only be performed on cancelled orders and cannot be undone.</p>
                </>
            ),
            onConfirm: () => {
                deleteOrder(order.id);
                navigate({ page: 'orders' });
            },
            confirmText: 'Delete Forever',
            confirmVariant: 'danger'
        });
    }

    const cardClass = "bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-5 rounded-2xl";

    return (
        <div className="min-h-full">
            <Header title={`Order #${order.id.slice(-6).toUpperCase()}`} onBack={() => navigate({ page: 'orders' })} />
            <div className="px-4 pb-4 space-y-4">
                <div className={cardClass}>
                    <div className="flex justify-between items-start pb-4 border-b border-slate-200/50 dark:border-slate-700/50">
                        <div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">Order Status</p>
                            <p className={`text-lg font-bold ${getStatusColor(order.status).split(' ')[1]} ${getStatusColor(order.status).split(' ')[3]}`}>{order.status}</p>
                        </div>
                         <p className="text-sm text-slate-600 dark:text-slate-400">{new Date(order.date).toLocaleDateString()}</p>
                    </div>
                    <div className="flex justify-between items-center pt-4">
                        <div className="text-sm text-slate-600 dark:text-slate-400">
                           Payment: <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusStyle(order.paymentStatus)}`}>{order.paymentStatus}</span>
                        </div>
                        <div className="text-right">
                           <p className="text-sm text-slate-600 dark:text-slate-400">Total</p>
                           <p className="font-bold text-xl text-slate-900 dark:text-slate-100">Rs{order.total.toFixed(2)}</p>
                        </div>
                    </div>
                </div>

                <div className={cardClass}>
                    <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                         <i className="fa-duotone fa-user-circle text-lg text-primary"></i>
                        <span>Customer Details</span>
                    </h3>
                    <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        <p><strong>Name:</strong> {order.customerName}</p>
                        <p><strong>Address:</strong> {order.customerAddress}</p>
                        <p><strong>Phone:</strong> {order.customerPhone}</p>
                        {order.customerWhatsApp && <p><strong>WhatsApp:</strong> {order.customerWhatsApp}</p>}
                    </div>
                </div>

                <div className={cardClass}>
                    <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                        <i className="fa-duotone fa-truck-fast text-lg text-primary"></i>
                        <span>Shipping Details</span>
                    </h3>
                    <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        <p><strong>Method:</strong> {order.shippingMethod}</p>
                        {order.trackingNumber && <p><strong>Tracking #:</strong> {order.trackingNumber}</p>}
                    </div>
                </div>


                <div className={cardClass}>
                    <h3 className="font-bold text-lg mb-3">Items ({order.items.length})</h3>
                    <ul className="space-y-3">
                        {order.items.map(item => {
                            const product = getProductById(item.productId);
                            return (
                                <li key={item.productId} className="flex justify-between items-center">
                                    <div className="flex items-center space-x-3">
                                        <ImageWithLoader 
                                            src={product?.imageUrl} 
                                            alt={product?.name} 
                                            className="w-12 h-12 rounded-lg object-cover"
                                            category={product?.category}
                                        />
                                        <div>
                                            <p className="font-semibold">{product?.name || 'Unknown Product'}</p>
                                            <p className="text-sm text-slate-600 dark:text-slate-400">{item.quantity} x Rs{item.price.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <p className="font-semibold text-slate-800 dark:text-slate-200">Rs{(item.quantity * item.price).toFixed(2)}</p>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className={cardClass}>
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <i className="fa-duotone fa-timeline text-lg text-primary"></i>
                        <span>Order History</span>
                    </h3>
                    <div className="relative pl-4">
                        <div className="absolute left-7 top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                        <ul className="space-y-6">
                            {[...order.history].reverse().map((entry: OrderHistoryEntry, index: number) => (
                                <li key={index} className="flex items-start relative">
                                    <div className="absolute left-0 top-0 -translate-x-1/2 bg-white/50 dark:bg-slate-800/50 p-1 rounded-full">
                                        {getStatusIcon(entry.status)}
                                    </div>
                                    <div className="pl-8">
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                                            Status changed to "{entry.status}"
                                        </p>
                                        <p className="text-sm text-slate-600 dark:text-slate-400">
                                            {formatHistoryDate(entry.timestamp)}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className={cardClass}>
                    <h3 className="font-bold text-lg mb-3">Actions</h3>
                    <div className="flex flex-col space-y-3">
                        {order.status === OrderStatus.Processing && (
                            <button
                                onClick={() => navigate({ page: 'orderForm', orderId: order.id })}
                                className="w-full bg-yellow-400 text-yellow-900 py-2.5 text-sm font-semibold rounded-lg transition hover:bg-yellow-500 flex items-center justify-center space-x-2"
                            >
                                <i className="fa-duotone fa-pencil text-base"></i>
                                <span>Edit Order</span>
                            </button>
                        )}
                        
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 pt-1">Update Status</p>
                        {Object.values(OrderStatus).map(status => (
                            <button
                                key={status}
                                onClick={() => handleStatusChange(status)}
                                disabled={order.status === status}
                                className={`w-full py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${order.status === status ? 'bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white' : 'bg-white/60 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80'}`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {order.status === OrderStatus.Cancelled && (
                     <div className="pt-2">
                        <button 
                            onClick={handleDelete}
                            className="w-full bg-red-500 text-white py-3 rounded-full font-semibold shadow-lg hover:bg-red-600 transition"
                        >
                            Delete Order
                        </button>
                    </div>
                )}
            </div>
            <ConfirmationDialog
                isOpen={!!dialogState?.isOpen}
                onClose={() => setDialogState(null)}
                onConfirm={dialogState?.onConfirm || (() => {})}
                title={dialogState?.title || ''}
                message={dialogState?.message || ''}
                confirmText={dialogState?.confirmText}
                confirmVariant={dialogState?.confirmVariant}
            />
        </div>
    );
};

export default OrderDetailPage;