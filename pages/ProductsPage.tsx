import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import { Product, Category } from '../types';
import ConfirmationDialog from '../components/ConfirmationDialog';
import ImageWithLoader from '../components/ImageWithLoader';
import Pagination from '../components/Pagination';
import ProductCardSkeleton from '../components/skeletons/ProductCardSkeleton';

const ProductCard: React.FC<{ product: Product; onCardClick: () => void; onAddClick: () => void; }> = ({ product, onCardClick, onAddClick }) => {
    
    const handleAdd = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card click from firing
        onAddClick();
    };
    
    return (
        <div onClick={onCardClick} style={{ willChange: 'transform' }} className="text-left bg-slate-50 dark:bg-slate-800/80 border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-glass overflow-hidden cursor-pointer transform hover:scale-105 transition-transform duration-300 w-full flex flex-col h-full">
            <div className="relative w-full aspect-square bg-slate-100 dark:bg-slate-900/40 flex items-center justify-center p-2">
                <ImageWithLoader 
                    src={product.imageUrl} 
                    alt={product.name} 
                    className="max-h-full max-w-full object-contain"
                    category={product.category}
                />
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <div>
                    <h3 title={product.name} className="text-lg font-bold text-slate-800 dark:text-slate-100 h-14 line-clamp-2 leading-tight">{product.name}</h3>
                    <p title={product.description} className="text-sm text-slate-600 dark:text-slate-300 mb-3 h-10 line-clamp-2">{product.description}</p>
                </div>
                <div className="flex-grow"></div> {/* Spacer */}
                <div className="flex justify-between items-center">
                    <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                        Rs{product.sellingPrice.toFixed(2)}
                        <span className="text-sm font-normal text-slate-500 dark:text-slate-400">/{product.unit}</span>
                    </p>
                    <button onClick={handleAdd} className="w-10 h-10 bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white rounded-full flex items-center justify-center shadow-lg hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to transition-all duration-300 transform hover:scale-110 flex-shrink-0">
                        <i className="fa-solid fa-plus text-xl"></i>
                    </button>
                </div>
            </div>
        </div>
    );
};


const ProductsPage: React.FC = () => {
    const { products, navigate, bulkDeleteProducts, isLoading, categories } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
    const [dialogState, setDialogState] = useState<{ isOpen: boolean; title: string; message: React.ReactNode; onConfirm: () => void; confirmVariant?: 'primary' | 'danger'; confirmText?: string; } | null>(null);
    const [isCategoryFilterOpen, setIsCategoryFilterOpen] = useState(false);
    const categoryFilterRef = useRef<HTMLDivElement>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;


    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
            setCurrentPage(1);
        }, 300); // 300ms debounce delay

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (categoryFilterRef.current && !categoryFilterRef.current.contains(event.target as Node)) {
                setIsCategoryFilterOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category);
            const matchesSearch = product.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                                  product.sku.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, debouncedSearchTerm, selectedCategories]);

    const paginatedProducts = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredProducts.slice(startIndex, endIndex);
    }, [filteredProducts, currentPage]);

    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

    const handleCategoryToggle = (category: string) => {
        setSelectedCategories(prev => {
            if (prev.includes(category)) {
                return prev.filter(c => c !== category);
            } else {
                return [...prev, category];
            }
        });
        setCurrentPage(1);
    };

    const getCategoryButtonText = () => {
        if (selectedCategories.length === 0) return 'All Categories';
        if (selectedCategories.length === 1) return selectedCategories[0];
        return `${selectedCategories.length} Categories Selected`;
    };

    const toggleSelectionMode = () => {
        setIsSelectionMode(!isSelectionMode);
        setSelectedProductIds([]);
    };

    const toggleProductSelection = (productId: string) => {
        setSelectedProductIds(prev =>
            prev.includes(productId)
                ? prev.filter(id => id !== productId)
                : [...prev, productId]
        );
    };

    const handleSelectAll = () => {
        const pageProductIds = paginatedProducts.map(p => p.id);
        const allOnPageSelected = pageProductIds.length > 0 && pageProductIds.every(id => selectedProductIds.includes(id));
    
        if (allOnPageSelected) {
            setSelectedProductIds(prev => prev.filter(id => !pageProductIds.includes(id)));
        } else {
            setSelectedProductIds(prev => [...new Set([...prev, ...pageProductIds])]);
        }
    };

    const handleDeleteSelected = () => {
        setDialogState({
            isOpen: true,
            title: 'Delete Products',
            message: `Are you sure you want to permanently delete ${selectedProductIds.length} selected product(s)? This action cannot be undone.`,
            onConfirm: () => {
                bulkDeleteProducts(selectedProductIds);
                toggleSelectionMode();
            },
            confirmText: `Delete (${selectedProductIds.length})`,
            confirmVariant: 'danger'
        });
    };

    const iconButtonClass = "w-10 h-10 flex items-center justify-center text-slate-800 dark:text-slate-200 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors";

    const allOnPageSelected = paginatedProducts.length > 0 && paginatedProducts.every(p => selectedProductIds.includes(p.id));

    if (isLoading) {
        return (
            <div className="min-h-full">
                <Header title="Products" />
                <div className="px-4 lg:px-6 xl:px-8 pb-4">
                    <div className="h-12 bg-slate-200/80 dark:bg-slate-700/60 rounded-full animate-pulse mb-4"></div>
                    <div className="flex space-x-2 pb-4 -mx-4 px-4 no-scrollbar">
                        <div className="h-9 w-16 bg-slate-200/80 dark:bg-slate-700/60 rounded-full animate-pulse"></div>
                        <div className="h-9 w-24 bg-slate-200/80 dark:bg-slate-700/60 rounded-full animate-pulse"></div>
                        <div className="h-9 w-20 bg-slate-200/80 dark:bg-slate-700/60 rounded-full animate-pulse"></div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                        {Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
                            <ProductCardSkeleton key={index} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full">
            <Header
                title={isSelectionMode ? `${selectedProductIds.length} Selected` : "Products"}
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
                                {products.length > 0 && (
                                    <button onClick={toggleSelectionMode} className={iconButtonClass}>
                                        <i className="fa-duotone fa-square-check text-2xl"></i>
                                    </button>
                                )}
                                <button onClick={() => navigate({ page: 'productForm' })} className={iconButtonClass}>
                                    <i className="fa-duotone fa-plus text-2xl"></i>
                                </button>
                            </div>
                        )}
                    </div>
                }
            />
            <div className="px-4 lg:px-6 xl:px-8 pb-4">
                <div className="flex flex-col md:flex-row gap-4 mb-4">
                    <div className="relative flex-grow">
                        <input
                            type="text"
                            placeholder="Search by name or SKU..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white/60 dark:bg-slate-800/70 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 text-slate-700 dark:text-slate-200 rounded-full shadow-glass focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <i className="fa-duotone fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400 dark:text-slate-500 pointer-events-none"></i>
                    </div>
                    
                     <div className="relative md:w-64" ref={categoryFilterRef}>
                        <button
                            onClick={() => setIsCategoryFilterOpen(prev => !prev)}
                            className="w-full pl-4 pr-10 py-3 bg-white/60 dark:bg-slate-800/70 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 text-slate-700 dark:text-slate-200 rounded-full shadow-glass appearance-none focus:outline-none focus:ring-2 focus:ring-primary flex justify-between items-center text-left"
                        >
                            <span className="truncate">
                                <span className="font-semibold">{getCategoryButtonText()}</span>
                            </span>
                            <i className={`fa-duotone fa-chevron-down text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 transition-transform duration-200 ${isCategoryFilterOpen ? 'rotate-180' : ''}`}></i>
                        </button>
                        
                        <div className={`absolute top-full mt-2 w-full z-20 origin-top transition-all duration-200 ease-out ${isCategoryFilterOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                            <div className="bg-white/70 dark:bg-slate-800/80 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 rounded-2xl shadow-xl shadow-glass p-2 max-h-60 overflow-y-auto no-scrollbar">
                                <button
                                    onClick={() => { setSelectedCategories([]); setCurrentPage(1); }}
                                    className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center justify-between transition-colors text-slate-700 dark:text-slate-200 ${selectedCategories.length === 0 ? 'bg-primary/20 font-semibold' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
                                >
                                    <span>All Categories</span>
                                    {selectedCategories.length === 0 && <i className="fa-duotone fa-check text-primary"></i>}
                                </button>
                                {categories.map(category => {
                                    const isSelected = selectedCategories.includes(category);
                                    return (
                                        <button
                                            key={category}
                                            onClick={() => handleCategoryToggle(category)}
                                            className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center justify-between transition-colors text-slate-700 dark:text-slate-200 ${isSelected ? 'bg-primary/10' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
                                        >
                                            <span>{category}</span>
                                            <div className={`w-5 h-5 flex-shrink-0 rounded-md flex items-center justify-center border-2 ${isSelected ? 'bg-primary border-primary' : 'bg-transparent border-slate-300 dark:border-slate-600'}`}>
                                                {isSelected && <i className="fa-solid fa-check text-xs text-white"></i>}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                 {products.length > 0 ? (
                    filteredProducts.length > 0 ? (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                                {paginatedProducts.map(product => {
                                    const isSelected = selectedProductIds.includes(product.id);
                                    return (
                                        <div key={product.id} className="relative">
                                            <ProductCard 
                                                product={product} 
                                                onCardClick={() => isSelectionMode 
                                                    ? toggleProductSelection(product.id)
                                                    : navigate({ page: 'productDetail', productId: product.id })}
                                                onAddClick={() => navigate({ page: 'orderForm', initialProductId: product.id })}
                                            />
                                            {isSelectionMode && (
                                                <div 
                                                    onClick={() => toggleProductSelection(product.id)}
                                                    className={`absolute inset-0 rounded-2xl transition-all duration-200 cursor-pointer ${isSelected ? 'ring-4 ring-primary bg-primary/20' : ''}`}
                                                >
                                                    <div className="absolute top-3 right-3 w-6 h-6 bg-white/50 backdrop-blur-sm rounded-full flex items-center justify-center pointer-events-none border border-slate-300">
                                                        {isSelected && <i className="fa-duotone fa-check text-base text-primary"></i>}
                                                    </div>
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
                            <i className="fa-duotone fa-magnifying-glass text-6xl text-slate-400 dark:text-slate-600"></i>
                            <h3 className="mt-4 text-xl font-semibold text-slate-800 dark:text-slate-200">No Results Found</h3>
                            <p className="mt-2 text-slate-500 dark:text-slate-400">Your search and filter combination did not match any products.</p>
                        </div>
                    )
                ) : (
                    <div className="text-center py-20 flex flex-col items-center">
                        <i className="fa-duotone fa-cube text-6xl text-slate-400 dark:text-slate-600"></i>
                        <h3 className="mt-4 text-xl font-semibold text-slate-800 dark:text-slate-200">Your inventory is empty</h3>
                        <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-xs">Tap the button below to add your first product and start selling.</p>
                        <button
                            onClick={() => navigate({ page: 'productForm' })}
                            className="mt-6 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-300"
                        >
                            <i className="fa-duotone fa-plus text-xl mr-2 -ml-1"></i>
                            Add First Product
                        </button>
                    </div>
                )}
            </div>

            {isSelectionMode && selectedProductIds.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-fade-in-up lg:left-auto lg:right-6 lg:translate-x-0">
                    <div className="bg-white/60 dark:bg-slate-800/70 backdrop-blur-xl p-3 rounded-2xl shadow-glass flex justify-center items-center border border-white/20 dark:border-slate-300/10">
                        <button
                            onClick={handleDeleteSelected}
                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-colors"
                        >
                            <i className="fa-duotone fa-trash text-xl"></i>
                            <span>Delete ({selectedProductIds.length})</span>
                        </button>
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

export default ProductsPage;
