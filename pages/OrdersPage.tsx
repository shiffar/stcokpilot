import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import { Order, OrderStatus, PaymentStatus } from '../types';
import ConfirmationDialog from '../components/ConfirmationDialog';
import ImageWithLoader from '../components/ImageWithLoader';
import Pagination from '../components/Pagination';
import OrderCardSkeleton from '../components/skeletons/OrderCardSkeleton';

const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
        case OrderStatus.Completed: return 'text-green-600 dark:text-green-400';
        case OrderStatus.Processing: return 'text-yellow-600 dark:text-yellow-400';
        case OrderStatus.Cancelled: return 'text-red-600 dark:text-red-400';
    }
};

const getPaymentStatusStyle = (status: PaymentStatus) => {
    switch (status) {
        case PaymentStatus.Paid: return 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400';
        case PaymentStatus.Unpaid: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400';
    }
};

const BulkStatusUpdateModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onStatusSelect: (status: OrderStatus) => void;
    selectedCount: number;
}> = ({ isOpen, onClose, onStatusSelect, selectedCount }) => {
    if (!isOpen) return null;

    const statuses = Object.values(OrderStatus);

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[90] backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-xl shadow-glass w-full max-w-sm m-4 p-6" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Update Status</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200">
                        <i className="fa-duotone fa-xmark text-2xl"></i>
                    </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mb-6">
                    Select a new status for the {selectedCount} selected order(s).
                </p>
                <div className="space-y-3">
                    {statuses.map(status => (
                        <button
                            key={status}
                            onClick={() => onStatusSelect(status)}
                            className="w-full py-3 text-md font-semibold rounded-lg transition-colors bg-white/60 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80"
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};


const SingleStatusUpdateModal: React.FC<{
    order: Order | null;
    onClose: () => void;
    onConfirm: (status: OrderStatus) => void;
}> = ({ order, onClose, onConfirm }) => {
    if (!order) return null;

    const statuses = Object.values(OrderStatus);

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[90] backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-xl shadow-glass w-full max-w-sm m-4 p-6" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Update Status</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200">
                        <i className="fa-duotone fa-xmark text-2xl"></i>
                    </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mb-6">
                    Select a new status for order #{order.id.slice(-6)}.
                </p>
                <div className="space-y-3">
                    {statuses.map(status => (
                        <button
                            key={status}
                            onClick={() => onConfirm(status)}
                            disabled={order.status === status}
                            className={`w-full py-3 text-md font-semibold rounded-lg transition-colors disabled:opacity-50 ${order.status === status ? 'bg-primary/30' : 'bg-white/60 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/80'}`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};


const OrdersPage: React.FC = () => {
    const { orders, navigate, getProductById, bulkUpdateOrderStatus, updateOrderStatus, isLoading } = useAppContext();
    const [filterStatus, setFilterStatus] = useState<'All' | OrderStatus>('All');
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
    const [isBulkStatusModalOpen, setIsBulkStatusModalOpen] = useState(false);
    const [dialogState, setDialogState] = useState<{ isOpen: boolean; title: string; message: React.ReactNode; onConfirm: () => void; confirmVariant?: 'primary' | 'danger'; confirmText?: string; } | null>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [activeMenuOrderId, setActiveMenuOrderId] = useState<string | null>(null);
    const [statusUpdateTarget, setStatusUpdateTarget] = useState<Order | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 12;


    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            if (filterStatus === 'All') return true;
            return order.status === filterStatus;
        });
    }, [orders, filterStatus]);
    
    const paginatedOrders = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredOrders.slice(startIndex, endIndex);
    }, [filteredOrders, currentPage]);

    const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setActiveMenuOrderId(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleSelectionMode = () => {
        setIsSelectionMode(!isSelectionMode);
        setSelectedOrderIds([]);
    };

    const toggleOrderSelection = (orderId: string) => {
        setSelectedOrderIds(prev =>
            prev.includes(orderId)
                ? prev.filter(id => id !== orderId)
                : [...prev, orderId]
        );
    };

    const handleSelectAll = () => {
        const pageOrderIds = paginatedOrders.map(o => o.id);
        const allOnPageSelected = pageOrderIds.length > 0 && pageOrderIds.every(id => selectedOrderIds.includes(id));

        if (allOnPageSelected) {
            setSelectedOrderIds(prev => prev.filter(id => !pageOrderIds.includes(id)));
        } else {
            setSelectedOrderIds(prev => [...new Set([...prev, ...pageOrderIds])]);
        }
    };

    const handleBulkUpdate = (status: OrderStatus) => {
        setDialogState({
            isOpen: true,
            title: 'Confirm Bulk Update',
            message: `Are you sure you want to mark ${selectedOrderIds.length} order(s) as ${status}?`,
            onConfirm: () => {
                bulkUpdateOrderStatus(selectedOrderIds, status);
                toggleSelectionMode();
            },
            confirmText: `Update (${selectedOrderIds.length})`,
            confirmVariant: 'primary'
        });
    };
    
    const handleBulkStatusSelect = (status: OrderStatus) => {
        setIsBulkStatusModalOpen(false);
        handleBulkUpdate(status);
    };

    const handleInitiateSingleStatusUpdate = (status: OrderStatus) => {
        if (!statusUpdateTarget) return;
        const orderToUpdate = statusUpdateTarget;
        setStatusUpdateTarget(null); // Close status modal

        if (orderToUpdate.status === status) return;

        setDialogState({
            isOpen: true,
            title: 'Confirm Status Change',
            message: `Change order #${orderToUpdate.id.slice(-6)} status to "${status}"?`,
            onConfirm: () => {
                updateOrderStatus(orderToUpdate.id, status);
            },
            confirmText: 'Update',
            confirmVariant: 'primary'
        });
    };

    const handleCancelOrder = (orderToCancel: Order) => {
        setActiveMenuOrderId(null);
        setDialogState({
            isOpen: true,
            title: 'Cancel Order',
            message: `Are you sure you want to cancel order #${orderToCancel.id.slice(-6)}? This will restock the items.`,
            onConfirm: () => {
                updateOrderStatus(orderToCancel.id, OrderStatus.Cancelled);
            },
            confirmText: 'Yes, Cancel Order',
            confirmVariant: 'danger'
        });
    };

    const iconButtonClass = "w-10 h-10 flex items-center justify-center text-slate-800 dark:text-slate-200 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors";

    const allOnPageSelected = paginatedOrders.length > 0 && paginatedOrders.every(o => selectedOrderIds.includes(o.id));

    if (isLoading) {
        return (
            <div className="min-h-full">
                <Header title="My Orders" />
                <div className="px-4 lg:px-6 xl:px-8 pb-4">
                    <div className="h-12 bg-slate-200/80 dark:bg-slate-700/60 rounded-full animate-pulse mb-4"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
                            <OrderCardSkeleton key={index} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full">
            <Header
                title={isSelectionMode ? `${selectedOrderIds.length} Selected` : "My Orders"}
                action={
                    <div className="flex items-center space-x-2">
                        {isSelectionMode ? (
                             <>
                                <button onClick={handleSelectAll} className="font-semibold text-primary text-sm px-2">
                                    {allOnPageSelected ? 'Deselect Page' : 'Select Page'}
                                </button>
                                <button onClick={toggleSelectionMode} className="font-semibold text-slate-700 dark:text-slate-300 text-sm px-2">Cancel</button>
                            </>
                        ) : (
                            <div className="flex items-center space-x-2 pr-1">
                                {orders.length > 0 && (
                                     <button onClick={toggleSelectionMode} className={iconButtonClass}>
                                        <i className="fa-duotone fa-square-check text-2xl"></i>
                                    </button>
                                )}
                                <button onClick={() => navigate({ page: 'orderForm' })} className={iconButtonClass}>
                                    <i className="fa-duotone fa-plus text-2xl"></i>
                                </button>
                            </div>
                        )}
                    </div>
                }
            />
            <div className="px-4 lg:px-6 xl:px-8 pb-4">
                 <div className="relative mb-4" ref={dropdownRef}>
                     <button
                        onClick={() => setIsDropdownOpen(prev => !prev)}
                        className="w-full md:w-64 pl-10 pr-4 py-3 bg-white/60 dark:bg-slate-800/70 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 text-slate-700 dark:text-slate-200 rounded-full shadow-glass appearance-none focus:outline-none focus:ring-2 focus:ring-primary flex justify-between items-center text-left"
                     >
                        <span>
                            <span className="text-slate-500">Status: </span>
                            <span className="font-semibold">{filterStatus}</span>
                        </span>
                        <i className={`fa-duotone fa-chevron-down text-slate-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}></i>
                     </button>
                     <i className="fa-duotone fa-filter absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400 dark:text-slate-500 pointer-events-none"></i>
                     
                     <div className={`absolute top-full mt-2 w-full md:w-64 z-20 origin-top transition-all duration-200 ease-out ${isDropdownOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                        <div className="bg-white/70 dark:bg-slate-800/80 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-xl p-2">
                            {(['All', ...Object.values(OrderStatus)] as const).map(status => (
                                <button
                                    key={status}
                                    onClick={() => {
                                        setFilterStatus(status);
                                        setIsDropdownOpen(false);
                                        setCurrentPage(1);
                                    }}
                                    className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center justify-between transition-colors text-slate-700 dark:text-slate-200 ${
                                        filterStatus === status
                                            ? 'bg-primary/20 font-semibold'
                                            : 'hover:bg-black/5 dark:hover:bg-white/10'
                                    }`}
                                >
                                    <span>{status}</span>
                                    {filterStatus === status && <i className="fa-duotone fa-check text-primary"></i>}
                                </button>
                            ))}
                        </div>
                     </div>

                </div>
                {orders.length > 0 ? (
                    filteredOrders.length > 0 ? (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {paginatedOrders.map(order => {
                                    const isSelected = selectedOrderIds.includes(order.id);
                                    const firstItem = order.items[0];
                                    const product = firstItem ? getProductById(firstItem.productId) : null;
                                    const isMenuOpen = activeMenuOrderId === order.id;
                                    return (
                                        <div
                                            key={order.id}
                                            onClick={() => isSelectionMode ? toggleOrderSelection(order.id) : navigate({ page: 'orderDetail', orderId: order.id })}
                                            className={`relative bg-slate-50 dark:bg-slate-800/70 border dark:border-slate-300/10 p-3 rounded-2xl shadow-glass flex items-center cursor-pointer transition-all duration-200 hover:scale-[1.02] ${isSelected ? 'ring-2 ring-primary' : 'border-white/20'}`}
                                        >
                                            {isSelectionMode && (
                                                <div className="mr-4">
                                                    <div className={`w-6 h-6 flex-shrink-0 rounded-md flex items-center justify-center border-2 ${isSelected ? 'bg-primary border-primary' : 'bg-white/30 dark:bg-slate-700/30 border-slate-300 dark:border-slate-600'}`}>
                                                        {isSelected && <i className="fa-duotone fa-check text-base text-white"></i>}
                                                    </div>
                                                </div>
                                            )}
                                            <div className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden mr-4">
                                                <ImageWithLoader 
                                                    src={product?.imageUrl} 
                                                    alt={product?.name} 
                                                    className="w-full h-full object-cover"
                                                    category={product?.category}
                                                />
                                            </div>
                                            <div className="flex-grow flex justify-between items-center">
                                                <div>
                                                    <p className="font-semibold text-slate-800 dark:text-slate-200">#{order.id.slice(-6).toUpperCase()}</p>
                                                    <p className="text-sm text-slate-600 dark:text-slate-400">{order.customerName}</p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getPaymentStatusStyle(order.paymentStatus)}`}>
                                                            {order.paymentStatus}
                                                        </span>
                                                        <span className={`font-semibold text-xs ${getStatusStyle(order.status)}`}>
                                                            {order.status}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-extrabold text-xl text-slate-900 dark:text-slate-100">Rs{order.total.toFixed(2)}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(order.date).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            
                                            {!isSelectionMode && (
                                                <div className="absolute top-2 right-2 z-20">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setActiveMenuOrderId(isMenuOpen ? null : order.id);
                                                        }}
                                                        className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                                                    >
                                                        <i className="fa-duotone fa-ellipsis-vertical text-slate-500 dark:text-slate-400"></i>
                                                    </button>
                                                    {isMenuOpen && (
                                                        <div ref={menuRef} className="absolute top-full right-0 mt-1 w-48 bg-white/70 dark:bg-slate-800/80 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-xl shadow-glass p-2 origin-top-right animate-scale-in">
                                                            <button onClick={(e) => { e.stopPropagation(); navigate({ page: 'orderDetail', orderId: order.id }); setActiveMenuOrderId(null); }} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left rounded-lg text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                                                                <i className="fa-duotone fa-eye w-5 text-center"></i> View Details
                                                            </button>
                                                            <button onClick={(e) => { e.stopPropagation(); setStatusUpdateTarget(order); setActiveMenuOrderId(null); }} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left rounded-lg text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                                                                <i className="fa-duotone fa-pen-to-square w-5 text-center"></i> Update Status
                                                            </button>
                                                            {order.status !== OrderStatus.Cancelled && (
                                                                <button onClick={(e) => { e.stopPropagation(); handleCancelOrder(order); }} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left rounded-lg text-red-500 hover:bg-red-500/10 transition-colors">
                                                                    <i className="fa-duotone fa-ban w-5 text-center"></i> Cancel Order
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            {totalPages > 1 && (
                                <Pagination 
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={setCurrentPage}
                                />
                            )}
                        </>
                    ) : (
                         <div className="text-center py-10 flex flex-col items-center">
                            <i className="fa-duotone fa-file-lines text-6xl text-slate-400 dark:text-slate-600"></i>
                            <h3 className="mt-4 text-xl font-semibold text-slate-800 dark:text-slate-200">No Orders Found</h3>
                            <p className="mt-2 text-slate-500 dark:text-slate-400">There are no orders with the status "{filterStatus}".</p>
                        </div>
                    )
                ) : (
                    <div className="text-center py-20 flex flex-col items-center">
                        <i className="fa-duotone fa-file-lines text-6xl text-slate-400 dark:text-slate-600"></i>
                        <h3 className="mt-4 text-xl font-semibold text-slate-800 dark:text-slate-200">You have no orders</h3>
                        <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-xs">When a new order is created, it will appear here.</p>
                        <button
                            onClick={() => navigate({ page: 'orderForm' })}
                            className="mt-6 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-300"
                        >
                            <i className="fa-duotone fa-plus text-xl mr-2 -ml-1"></i>
                            Create First Order
                        </button>
                    </div>
                )}
            </div>
            {isSelectionMode && selectedOrderIds.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-fade-in-up lg:left-auto lg:right-6 lg:translate-x-0">
                    <div className="bg-white/60 dark:bg-slate-800/70 backdrop-blur-xl p-3 rounded-2xl shadow-glass flex justify-center items-center border border-white/20 dark:border-slate-300/10">
                        <button
                            onClick={() => setIsBulkStatusModalOpen(true)}
                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-primary text-white font-semibold rounded-lg hover:bg-primary-focus transition-colors"
                        >
                            <i className="fa-duotone fa-pen-to-square text-xl"></i>
                            <span>Update Status ({selectedOrderIds.length})</span>
                        </button>
                    </div>
                </div>
            )}
            <BulkStatusUpdateModal
                isOpen={isBulkStatusModalOpen}
                onClose={() => setIsBulkStatusModalOpen(false)}
                onStatusSelect={handleBulkStatusSelect}
                selectedCount={selectedOrderIds.length}
            />
            <SingleStatusUpdateModal
                order={statusUpdateTarget}
                onClose={() => setStatusUpdateTarget(null)}
                onConfirm={handleInitiateSingleStatusUpdate}
            />
            <ConfirmationDialog
                isOpen={!!dialogState?.isOpen}
                onClose={() => setDialogState(null)}
                onConfirm={dialogState?.onConfirm || (() => {})}
                title={dialogState?.title || ''}
                message={dialogState?.message || ''}
                confirmText={dialogState?.confirmText}
                confirmVariant={dialogState?.confirmVariant}
            />
             <style>{`
                @keyframes scale-in { 0% { opacity: 0; transform: scale(0.95); } 100% { opacity: 1; transform: scale(1); } }
                .animate-scale-in { animation: scale-in 0.15s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default OrdersPage;