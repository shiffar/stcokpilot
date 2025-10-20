import React, { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import { OrderItem, Product, OrderStatus, PaymentStatus, ShippingMethod } from '../types';
import SkeletonPlaceholder from '../components/skeletons/SkeletonPlaceholder';

interface CartItem extends OrderItem {
    name: string;
    imageUrl: string;
    stock: number;
}

const OrderFormPage: React.FC = () => {
    const { products, addOrder, navigate, view, getProductById, getOrderById, updateOrder, isLoading } = useAppContext();
    
    const isEditMode = view.page === 'orderForm' && !!view.orderId;
    const orderToEdit = isEditMode ? getOrderById(view.orderId!) : null;

    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        customerName: '',
        customerAddress: '',
        customerPhone: '',
        customerWhatsApp: '',
        paymentStatus: PaymentStatus.Unpaid,
        shippingMethod: ShippingMethod.NotApplicable,
        trackingNumber: '',
    });

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const addToCart = useCallback((product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.productId === product.id);
            if (existing) {
                if (existing.quantity < product.stock) {
                   return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
                }
                alert(`Cannot add more than the available stock of ${product.stock}.`);
                return prev;
            }
            return [...prev, { productId: product.id, name: product.name, quantity: 1, price: product.sellingPrice, imageUrl: product.imageUrl, stock: product.stock }];
        });
    }, []);

    useEffect(() => {
        if (isEditMode && orderToEdit) {
            setFormData({
                customerName: orderToEdit.customerName,
                customerAddress: orderToEdit.customerAddress,
                customerPhone: orderToEdit.customerPhone,
                customerWhatsApp: orderToEdit.customerWhatsApp || '',
                paymentStatus: orderToEdit.paymentStatus,
                shippingMethod: orderToEdit.shippingMethod,
                trackingNumber: orderToEdit.trackingNumber || '',
            });
            const initialCart: CartItem[] = orderToEdit.items.map(item => {
                const product = getProductById(item.productId);
                return {
                    ...item,
                    name: product?.name || 'Unknown',
                    imageUrl: product?.imageUrl || '',
                    stock: (product?.stock || 0) + item.quantity, // Temporarily add back stock for editing
                };
            }).filter(item => item.name !== 'Unknown');
            setCart(initialCart);
        }
    }, [isEditMode, orderToEdit, getProductById]);

    useEffect(() => {
        if (!isEditMode && view.page === 'orderForm' && view.initialProductId && cart.length === 0) {
            const product = getProductById(view.initialProductId);
            if (product && product.stock > 0) {
                addToCart(product);
            }
        }
    }, [view, cart.length, getProductById, addToCart, isEditMode]);


    const updateQuantity = (productId: string, newQuantity: number) => {
        const cartItem = cart.find(item => item.productId === productId);
        if (!cartItem) return;
        
        if (newQuantity <= 0) {
            setCart(prev => prev.filter(item => item.productId !== productId));
        } else if (newQuantity <= cartItem.stock) {
            setCart(prev => prev.map(item => item.productId === productId ? { ...item, quantity: newQuantity } : item));
        } else {
            alert(`Cannot add more than the available stock of ${cartItem.stock}.`);
        }
    };
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.customerName.trim()) {
            alert('Please provide a customer name.');
            return;
        }
        if (cart.length === 0) {
            alert('Please add at least one item to the cart.');
            return;
        }
        
        const finalCartItems = cart.map(({productId, quantity, price}) => ({productId, quantity, price}));
        
        const orderData = {
            ...formData,
            status: orderToEdit?.status || OrderStatus.Processing, // Keep status on edit
            items: finalCartItems
        }

        if (isEditMode && orderToEdit) {
            updateOrder(orderToEdit.id, orderData);
            navigate({ page: 'orderDetail', orderId: orderToEdit.id });
        } else {
            addOrder(orderData);
            navigate({ page: 'orders' });
        }
    };

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.stock > 0 && !cart.find(item => item.productId === p.id));
    const formInputClass = "block w-full bg-white/60 dark:bg-slate-900/50 border border-white/30 dark:border-slate-300/10 text-slate-800 dark:text-slate-200 rounded-lg shadow-sm py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary";
    const formLabelClass = "text-sm font-medium text-slate-700 dark:text-slate-300";
    const formSectionClass = "bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-4 rounded-2xl";
    
    if (isLoading && isEditMode) {
        return (
            <div className="min-h-full flex flex-col">
                <Header title={`Edit Order`} />
                <div className="flex-grow overflow-y-auto px-4 pb-4 space-y-4 no-scrollbar">
                    <div className={formSectionClass}>
                        <SkeletonPlaceholder className="h-5 w-24 mb-2" />
                        <SkeletonPlaceholder className="h-12 w-full rounded-lg" />
                    </div>
                    <div className="space-y-3">
                        {Array.from({ length: 2 }).map((_, i) => (
                            <div key={i} className="flex items-center justify-between bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-white/50 dark:border-slate-300/10 shadow-lg shadow-glass p-3 rounded-2xl">
                                <div className="flex items-center space-x-3">
                                    <SkeletonPlaceholder className="w-16 h-16 rounded-lg" />
                                    <div>
                                        <SkeletonPlaceholder className="w-32 h-5 mb-2" />
                                        <SkeletonPlaceholder className="w-20 h-5" />
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <SkeletonPlaceholder className="w-7 h-7 rounded-full" />
                                    <SkeletonPlaceholder className="w-4 h-6" />
                                    <SkeletonPlaceholder className="w-7 h-7 rounded-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full flex flex-col">
            <Header title={isEditMode ? `Edit Order #${orderToEdit?.id.slice(-6).toUpperCase()}` : 'Create Order'} onBack={() => isEditMode && orderToEdit ? navigate({ page: 'orderDetail', orderId: orderToEdit.id }) : navigate({ page: 'orders' })} />
            <form onSubmit={handleSubmit} className="flex-grow flex flex-col">
                <div className="flex-grow overflow-y-auto px-4 pb-4 space-y-4 no-scrollbar">
                    
                    <div className={`${formSectionClass} space-y-4`}>
                        <h3 className="font-bold text-lg">Customer Information</h3>
                        <div>
                            <label className={formLabelClass}>Full Name</label>
                            <input type="text" name="customerName" value={formData.customerName} onChange={handleFormChange} className={`mt-1 ${formInputClass}`} required />
                        </div>
                        <div>
                            <label className={formLabelClass}>Shipping Address</label>
                            <textarea name="customerAddress" value={formData.customerAddress} onChange={handleFormChange} rows={3} className={`mt-1 ${formInputClass}`} required></textarea>
                        </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={formLabelClass}>Mobile Number</label>
                                <input type="tel" name="customerPhone" value={formData.customerPhone} onChange={handleFormChange} className={`mt-1 ${formInputClass}`} required />
                            </div>
                            <div>
                                <label className={formLabelClass}>WhatsApp (Optional)</label>
                                <input type="tel" name="customerWhatsApp" value={formData.customerWhatsApp} onChange={handleFormChange} className={`mt-1 ${formInputClass}`} />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="font-bold text-lg px-2">Items in Cart</h3>
                        {cart.length === 0 ? (
                            <p className="text-slate-600 dark:text-slate-400 text-center py-8">Cart is empty</p>
                        ) : (
                            cart.map(item => (
                                <div key={item.productId} className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/60 border border-white/20 dark:border-slate-300/10 shadow-glass p-3 rounded-2xl">
                                    <div className="flex items-center space-x-3">
                                        <img src={item.imageUrl} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />
                                        <div>
                                            <p className="font-semibold text-slate-800 dark:text-slate-100">{item.name}</p>
                                            <p className="text-md font-bold text-slate-900 dark:text-slate-100">Rs{item.price.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <button type="button" onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="w-7 h-7 bg-white/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 rounded-full font-bold flex items-center justify-center hover:bg-white/70 dark:hover:bg-slate-900/70 transition-colors"><i className="fa-duotone fa-minus text-base"></i></button>
                                        <span className="font-semibold w-4 text-center">{item.quantity}</span>
                                        <button type="button" onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="w-7 h-7 bg-white/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 rounded-full font-bold flex items-center justify-center hover:bg-white/70 dark:hover:bg-slate-900/70 transition-colors"><i className="fa-duotone fa-plus text-base"></i></button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    
                    <div className={`${formSectionClass} space-y-4`}>
                        <h3 className="font-bold text-lg">Payment & Shipping</h3>
                        <div>
                            <label className={formLabelClass}>Payment Status</label>
                            <div className="mt-2 grid grid-cols-2 gap-2 p-1 bg-slate-200/60 dark:bg-slate-900/40 rounded-full">
                                {(Object.values(PaymentStatus)).map(status => (
                                    <button type="button" key={status} onClick={() => setFormData(p => ({...p, paymentStatus: status}))} className={`py-2 text-sm font-semibold rounded-full transition-colors ${formData.paymentStatus === status ? 'bg-white dark:bg-slate-700 shadow' : 'text-slate-600 dark:text-slate-400'}`}>
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                         <div>
                            <label className={formLabelClass}>Shipping Method</label>
                            <div className="mt-2 grid grid-cols-3 gap-2 p-1 bg-slate-200/60 dark:bg-slate-900/40 rounded-full">
                                {(Object.values(ShippingMethod)).map(method => (
                                    <button type="button" key={method} onClick={() => setFormData(p => ({...p, shippingMethod: method}))} className={`py-2 text-sm font-semibold rounded-full transition-colors ${formData.shippingMethod === method ? 'bg-white dark:bg-slate-700 shadow' : 'text-slate-600 dark:text-slate-400'}`}>
                                        {method}
                                    </button>
                                ))}
                            </div>
                        </div>
                         {formData.shippingMethod !== ShippingMethod.NotApplicable && (
                            <div>
                                <label className={formLabelClass}>Tracking Number</label>
                                <input type="text" name="trackingNumber" value={formData.trackingNumber} onChange={handleFormChange} className={`mt-1 ${formInputClass}`} />
                            </div>
                        )}
                    </div>

                    <div>
                        <input type="text" placeholder="Search to add products..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className={formInputClass} />
                    </div>

                    <div className="space-y-2 pb-24">
                        {searchTerm && filteredProducts.map(product => (
                            <div key={product.id} className="bg-slate-100 dark:bg-slate-800/60 border border-white/20 dark:border-slate-300/10 shadow-glass p-3 rounded-lg flex items-center justify-between">
                               <div className="flex items-center space-x-3">
                                   <img src={product.imageUrl} alt={product.name} className="w-12 h-12 rounded-md object-cover"/>
                                   <div>
                                       <p className="font-semibold text-slate-800 dark:text-slate-100">{product.name}</p>
                                       <p className="text-sm text-slate-600 dark:text-slate-400">Rs{product.sellingPrice.toFixed(2)} ({product.stock} left)</p>
                                   </div>
                               </div>
                                <button type="button" onClick={() => addToCart(product)} className="flex-shrink-0 bg-gradient-to-br from-green-400 to-green-600 text-white w-9 h-9 rounded-full flex items-center justify-center shadow hover:from-green-500 hover:to-green-700 transition-transform transform hover:scale-110">
                                    <i className="fa-duotone fa-plus text-xl"></i>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="absolute bottom-24 inset-x-0 p-4 bg-white/60 dark:bg-slate-800/70 backdrop-blur-xl border-t border-white/20 dark:border-slate-300/10 rounded-t-2xl">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-medium text-slate-600 dark:text-slate-300">Total Cost</span>
                        <span className="text-2xl font-bold text-primary">Rs{total.toFixed(2)}</span>
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white py-3.5 font-semibold rounded-full shadow-lg hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to transition-all duration-300">
                        {isEditMode ? 'Save Changes' : 'Create Order'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default OrderFormPage;