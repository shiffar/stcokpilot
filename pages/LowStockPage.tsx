import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import { Product } from '../types';
import LowStockCardSkeleton from '../components/skeletons/LowStockCardSkeleton';

// Modal component inside LowStockPage
const AdjustStockModal: React.FC<{
    product: Product | null;
    onClose: () => void;
    onSave: (productId: string, newStock: number) => void;
    addToast: (toast: any) => void;
}> = ({ product, onClose, onSave, addToast }) => {
    const [newStock, setNewStock] = useState<number | string>('');

    React.useEffect(() => {
        if (product) {
            setNewStock(product.stock);
        }
    }, [product]);

    if (!product) return null;

    const handleSave = () => {
        const stockValue = Number(newStock);
        if (!isNaN(stockValue) && stockValue >= 0) {
            onSave(product.id, stockValue);
        } else {
            addToast({ title: 'Invalid Input', message: 'Please enter a valid, non-negative number for the stock.', type: 'error' });
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-xl shadow-glass w-full max-w-sm m-4 p-6" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Adjust Stock</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200">
                        <i className="fa-duotone fa-xmark text-2xl"></i>
                    </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mb-2">Product: <span className="font-semibold">{product.name}</span></p>
                <p className="text-slate-600 dark:text-slate-300 mb-4">Current Stock: <span className="font-semibold">{product.stock}</span></p>
                
                <div>
                    <label htmlFor="stock-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">New Stock Quantity</label>
                    <input
                        id="stock-input"
                        type="number"
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        className="mt-1 block w-full bg-white/60 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-700/50 text-slate-800 dark:text-slate-200 rounded-lg shadow-sm py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-200/70 dark:bg-slate-600/70 text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-300/70 dark:hover:bg-slate-500/70 transition-colors">
                        Cancel
                    </button>
                    <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary-focus transition-colors">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};


const LowStockPage: React.FC = () => {
    const { products, navigate, updateProduct, user, isLoading, addToast } = useAppContext();
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const lowStockProducts = products.filter(p => p.stock < user.lowStockThreshold)
                                  .sort((a,b) => a.stock - b.stock);

    const handleOpenModal = (product: Product) => {
        setSelectedProduct(product);
    };

    const handleCloseModal = () => {
        setSelectedProduct(null);
    };

    const handleSaveStock = (productId: string, newStock: number) => {
        const product = products.find(p => p.id === productId);
        if (product) {
            updateProduct({ ...product, stock: newStock });
        }
        handleCloseModal();
    };

    if (isLoading) {
        return (
            <div className="min-h-full">
                <Header title="Low Stock Items" onBack={() => navigate({ page: 'dashboard' })} />
                <div className="px-4 pb-4">
                    <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <LowStockCardSkeleton key={index} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full">
            <Header title="Low Stock Items" onBack={() => navigate({ page: 'dashboard' })} />

            <div className="px-4 pb-4">
                {lowStockProducts.length > 0 ? (
                    <div className="space-y-3">
                        {lowStockProducts.map(product => (
                            <div key={product.id} className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-3 rounded-2xl flex items-center space-x-4">
                                <img src={product.imageUrl} alt={product.name} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
                                <div className="flex-grow">
                                    <p className="font-bold text-slate-800 dark:text-slate-200">{product.name}</p>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">SKU: {product.sku}</p>
                                    <p className="text-lg font-extrabold text-red-500">{product.stock} <span className="text-sm font-medium text-slate-600 dark:text-slate-400">in stock</span></p>
                                </div>
                                <div className="flex flex-col space-y-2">
                                    <button onClick={() => handleOpenModal(product)} className="px-3 py-1.5 text-xs font-semibold bg-yellow-400/80 text-yellow-900 rounded-full hover:bg-yellow-400 transition-colors">
                                        Adjust
                                    </button>
                                    <button onClick={() => navigate({ page: 'productDetail', productId: product.id })} className="px-3 py-1.5 text-xs font-semibold bg-slate-200/70 dark:bg-slate-600/70 text-slate-700 dark:text-slate-200 rounded-full hover:bg-slate-300/70 dark:hover:bg-slate-500/70 transition-colors">
                                        Details
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 flex flex-col items-center">
                        <i className="fa-duotone fa-triangle-exclamation text-6xl text-slate-400 dark:text-slate-600"></i>
                        <h3 className="mt-4 text-xl font-semibold text-slate-800 dark:text-slate-200">No Low Stock Items</h3>
                        <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-xs">
                            All your products are above the {user.lowStockThreshold} unit threshold. Great job!
                        </p>
                    </div>
                )}
            </div>
            
            <AdjustStockModal 
                product={selectedProduct}
                onClose={handleCloseModal}
                onSave={handleSaveStock}
                addToast={addToast}
            />

        </div>
    );
};

export default LowStockPage;