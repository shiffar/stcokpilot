import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import { Product } from '../types';
import ConfirmationDialog from '../components/ConfirmationDialog';
import ImageWithLoader from '../components/ImageWithLoader';
import SkeletonPlaceholder from '../components/skeletons/SkeletonPlaceholder';

const ProductDetailPage: React.FC = () => {
    const { view, getProductById, deleteProduct, navigate, isLoading } = useAppContext();
    const [isZoomed, setIsZoomed] = useState(false);
    const [dialogState, setDialogState] = useState<{ isOpen: boolean; title: string; message: React.ReactNode; onConfirm: () => void; confirmVariant?: 'primary' | 'danger'; confirmText?: string; } | null>(null);


    if (view.page !== 'productDetail') return null;

    if (isLoading) {
        return (
            <div className="min-h-full">
                <Header title="" />
                <div className="p-4 lg:p-6 xl:p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <SkeletonPlaceholder className="w-full aspect-square rounded-xl" />
                        <div className="space-y-4">
                            <SkeletonPlaceholder className="h-9 w-4/5 mb-2" />
                            <SkeletonPlaceholder className="h-5 w-1/4" />
                            <SkeletonPlaceholder className="h-9 w-1/3" />
                             <div className="space-y-2 pt-4">
                                <SkeletonPlaceholder className="h-5 w-full" />
                                <SkeletonPlaceholder className="h-5 w-full" />
                                <SkeletonPlaceholder className="h-5 w-3/4" />
                            </div>
                            <div className="flex space-x-4 pt-4">
                                <SkeletonPlaceholder className="h-12 flex-1 rounded-full" />
                                <SkeletonPlaceholder className="h-12 flex-1 rounded-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
    
    const product = getProductById(view.productId) as Product;

    if (!product) {
        return (
            <div>
                <Header title="Product Not Found" onBack={() => navigate({ page: 'products' })} />
                <p className="p-4">The product you are looking for does not exist.</p>
            </div>
        );
    }

    const profit = product.sellingPrice - product.costPrice;
    const margin = product.sellingPrice > 0 ? (profit / product.sellingPrice) * 100 : 0;
    const marginColor = margin > 25 ? 'text-green-500' : margin > 10 ? 'text-yellow-500' : 'text-red-500';
    
    const handleDelete = () => {
        setDialogState({
            isOpen: true,
            title: 'Delete Product',
            message: (
                <>
                    <p>Are you sure you want to permanently delete "{product.name}"?</p>
                    <p className="mt-2 text-sm text-yellow-600 dark:text-yellow-400">This action cannot be undone.</p>
                </>
            ),
            onConfirm: () => {
                deleteProduct(product.id);
                navigate({ page: 'products' });
            },
            confirmText: 'Yes, Delete',
            confirmVariant: 'danger'
        });
    }

    return (
        <div className="min-h-full">
            <Header title={product.name} onBack={() => navigate({ page: 'products' })} />
            <div className="md:grid md:grid-cols-2 md:gap-8 lg:gap-12 p-4 lg:p-6 xl:p-8">
                {/* Image Section */}
                <div className="cursor-zoom-in mb-4 md:mb-0" onClick={() => setIsZoomed(true)}>
                    <ImageWithLoader 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-full aspect-square object-cover rounded-2xl shadow-lg"
                        category={product.category}
                    />
                </div>

                {/* Details Section */}
                <div className="space-y-6">
                     <div className="bg-slate-50 dark:bg-slate-800/70 backdrop-blur-lg p-6 rounded-2xl border border-white/20 dark:border-slate-300/10 shadow-glass space-y-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm text-slate-500 dark:text-slate-300 -mt-1">{product.category}</p>
                                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">{product.name}</h2>
                            </div>
                            <p className="text-3xl font-bold text-slate-900 dark:text-white">Rs{product.sellingPrice.toFixed(2)}</p>
                        </div>
                         <p className={`font-semibold text-lg ${product.stock < 10 ? 'text-red-500' : 'text-slate-700 dark:text-slate-300'}`}>{product.stock} units available</p>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/70 backdrop-blur-lg p-6 rounded-2xl border border-white/20 dark:border-slate-300/10 shadow-glass">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 mb-2">Description</h3>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{product.description}</p>
                    </div>

                     <div className="bg-slate-50 dark:bg-slate-800/70 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 p-6 rounded-2xl shadow-glass">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
                            <i className="fa-duotone fa-calculator text-lg text-primary"></i>
                            <span>Financials</span>
                        </h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600 dark:text-slate-300">Cost Price</span>
                                <span className="font-semibold text-slate-700 dark:text-slate-300">Rs{product.costPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600 dark:text-slate-300">Profit per Unit</span>
                                <span className="font-semibold text-slate-700 dark:text-slate-300">Rs{profit.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600 dark:text-slate-300">Profit Margin</span>
                                <span className={`font-bold ${marginColor}`}>{margin.toFixed(1)}%</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3 pt-4">
                         <button 
                            onClick={() => navigate({ page: 'orderForm', initialProductId: product.id })}
                            className="w-full bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white py-4 rounded-full font-bold shadow-lg hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to transition-all duration-300 flex items-center justify-center space-x-2"
                        >
                            <i className="fa-duotone fa-cart-plus text-lg"></i>
                            <span>Add to Order</span>
                        </button>
                        <div className="flex space-x-4">
                            <button 
                                onClick={() => navigate({ page: 'productForm', productId: product.id })}
                                className="flex-1 bg-yellow-400 text-yellow-900 py-3.5 rounded-full font-semibold shadow-lg hover:bg-yellow-500 transition flex items-center justify-center space-x-2"
                            >
                                <i className="fa-duotone fa-pencil text-xl"></i>
                                <span>Edit</span>
                            </button>
                            <button 
                                onClick={handleDelete}
                                className="flex-1 bg-red-500 text-white py-3.5 rounded-full font-semibold shadow-lg hover:bg-red-600 transition flex items-center justify-center space-x-2"
                            >
                                <i className="fa-duotone fa-trash text-xl"></i>
                                <span>Delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {isZoomed && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-sm"
                    onClick={() => setIsZoomed(false)}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Product image zoomed in"
                >
                    <button
                        className="absolute top-5 right-5 text-white w-12 h-12 bg-black/40 rounded-full flex items-center justify-center hover:bg-black/60 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsZoomed(false);
                        }}
                        aria-label="Close zoomed image view"
                    >
                        <i className="fa-duotone fa-xmark text-3xl"></i>
                    </button>
                    <div className="relative w-full h-full flex items-center justify-center p-4" onClick={e => e.stopPropagation()}>
                         <ImageWithLoader
                            src={product.imageUrl}
                            alt={`${product.name} - zoomed`}
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                            category={product.category}
                        />
                    </div>
                </div>
            )}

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

export default ProductDetailPage;
