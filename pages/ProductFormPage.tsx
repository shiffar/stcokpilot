import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { Product, Category } from '../types';
import Header from '../components/Header';
import ImageWithLoader from '../components/ImageWithLoader';
import SkeletonPlaceholder from '../components/skeletons/SkeletonPlaceholder';

const ProductFormPage: React.FC = () => {
    const { view, getProductById, addProduct, updateProduct, navigate, isLoading, generateImage, generateDescription, categories, addToast } = useAppContext();
    const isEditMode = view.page === 'productForm' && view.productId;
    const productToEdit = isEditMode ? getProductById(view.productId!) : null;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
    const categoryDropdownRef = useRef<HTMLDivElement>(null);

    const [product, setProduct] = useState<Omit<Product, 'id'>>({
        name: '', description: '', sku: '', category: 'Other', costPrice: 0, sellingPrice: 0, stock: 0, imageUrl: '', unit: ''
    });
    
    useEffect(() => {
        if (isEditMode && productToEdit) {
            setProduct(productToEdit);
        }
    }, [isEditMode, productToEdit]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
                setIsCategoryDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProduct(prev => ({ ...prev, [name]: name === 'costPrice' || name === 'sellingPrice' || name === 'stock' ? parseFloat(value) || 0 : value }));
    };

    const handleCategorySelect = (category: Category) => {
        setProduct(prev => ({ ...prev, category }));
        setIsCategoryDropdownOpen(false);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                setProduct(prev => ({ ...prev, imageUrl: loadEvent.target?.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGenerateImage = async () => {
        if (!product.name) {
            addToast({ title: 'Input Required', message: 'Please enter a product name first to generate an image.', type: 'info' });
            return;
        }

        setIsGenerating(true);
        try {
            const prompt = `A professional, high-quality e-commerce product photograph of ${product.name}. ${product.description}. The product is centered on a clean, plain white background with studio lighting. Realistic photo.`;
            const { imageUrl } = await generateImage(prompt);
            setProduct(prev => ({ ...prev, imageUrl }));
        } catch (error: any) {
            console.error('AI image generation failed:', error);
            // Error toast is handled by handleApiCall
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleGenerateDescription = async () => {
        if (!product.name) {
            addToast({ title: 'Input Required', message: 'Please enter a product name first to generate a description.', type: 'info' });
            return;
        }
        setIsGeneratingDesc(true);
        try {
            const { description } = await generateDescription(product.name);
            setProduct(prev => ({ ...prev, description }));
        } catch (error: any) {
            console.error('AI description generation failed:', error);
            // Error toast is handled by handleApiCall
        } finally {
            setIsGeneratingDesc(false);
        }
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        let finalProductData = { ...product };
        if (isEditMode && productToEdit) {
            await updateProduct({ ...finalProductData, id: productToEdit.id });
            navigate({ page: 'productDetail', productId: productToEdit.id });
        } else {
            await addProduct(finalProductData);
            navigate({ page: 'products' });
        }
    };
    
    const formInputClass = "mt-1 block w-full bg-white/70 dark:bg-slate-800/60 backdrop-blur-lg border border-white/50 dark:border-slate-300/10 text-slate-800 dark:text-slate-200 rounded-lg shadow-sm py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary";
    const formLabelClass = "text-sm font-medium text-slate-700 dark:text-slate-300";

    if (isLoading && isEditMode && !productToEdit) {
        return (
            <div className="min-h-full">
                <Header title="Edit Product" />
                <div className="px-4 pb-4 space-y-6">
                    <SkeletonPlaceholder className="w-full h-48 rounded-xl" />
                    <div className="space-y-4">
                        <div>
                            <SkeletonPlaceholder className="h-4 w-1/4 mb-2" />
                            <SkeletonPlaceholder className="h-12 w-full rounded-lg" />
                        </div>
                        <div>
                            <SkeletonPlaceholder className="h-4 w-1/4 mb-2" />
                            <SkeletonPlaceholder className="h-24 w-full rounded-lg" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <SkeletonPlaceholder className="h-4 w-1/2 mb-2" />
                                <SkeletonPlaceholder className="h-12 rounded-lg" />
                            </div>
                            <div>
                                <SkeletonPlaceholder className="h-4 w-1/2 mb-2" />
                                <SkeletonPlaceholder className="h-12 rounded-lg" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full">
            <Header title={isEditMode ? 'Edit Product' : 'Add Product'} onBack={() => isEditMode && productToEdit ? navigate({page: 'productDetail', productId: productToEdit.id}) : navigate({ page: 'products' })} />
            <form onSubmit={handleSubmit} className="px-4 pb-4 space-y-6">
                
                 <div>
                    <label className={formLabelClass}>Product Image</label>
                    <div className="mt-1 relative">
                        {isGenerating && (
                            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm rounded-xl flex flex-col justify-center items-center z-10">
                                <i className="fa-duotone fa-spinner fa-spin text-5xl text-white"></i>
                                <p className="text-white font-semibold mt-2">Generating with AI...</p>
                            </div>
                        )}
                        <ImageWithLoader
                            src={product.imageUrl}
                            alt="Product Preview"
                            className="w-full h-48 object-cover rounded-xl"
                            category={product.category}
                        />
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*"/>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            <i className="fa-duotone fa-arrow-up-from-bracket text-lg"></i>
                            <span>Upload</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleGenerateImage}
                            disabled={isGenerating}
                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-semibold rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-500/30 transition-colors disabled:opacity-50"
                        >
                            <i className="fa-duotone fa-wand-magic-sparkles text-lg"></i>
                            <span>Generate with AI</span>
                        </button>
                    </div>
                </div>

                <div>
                    <label className={formLabelClass}>Name</label>
                    <input type="text" name="name" value={product.name} onChange={handleChange} className={formInputClass} required />
                </div>
                <div>
                    <label className={formLabelClass}>Description</label>
                    <div className="relative mt-1">
                        <textarea name="description" value={product.description} onChange={(e) => handleChange(e)} rows={4} className={`${formInputClass} !mt-0 pr-24`} />
                        <button
                            type="button"
                            onClick={handleGenerateDescription}
                            disabled={isGeneratingDesc}
                            className="absolute top-2 right-2 flex items-center justify-center gap-1.5 py-1.5 px-2.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-semibold rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-500/30 transition-colors text-xs disabled:opacity-50"
                        >
                            {isGeneratingDesc ? (
                                <i className="fa-duotone fa-spinner fa-spin"></i>
                            ) : (
                                <i className="fa-duotone fa-wand-magic-sparkles"></i>
                            )}
                            <span>Generate</span>
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={formLabelClass}>SKU</label>
                        <input type="text" name="sku" value={product.sku} onChange={handleChange} className={formInputClass} required/>
                    </div>
                     <div>
                        <label className={formLabelClass}>Category</label>
                        <div className="relative mt-1" ref={categoryDropdownRef}>
                            <button
                                type="button"
                                onClick={() => setIsCategoryDropdownOpen(prev => !prev)}
                                className={`${formInputClass} !mt-0 flex justify-between items-center text-left`}
                                aria-haspopup="listbox"
                                aria-expanded={isCategoryDropdownOpen}
                            >
                                <span>{product.category}</span>
                                <i className={`fa-duotone fa-chevron-down text-lg text-slate-500 dark:text-slate-400 transition-transform duration-200 ${isCategoryDropdownOpen ? 'rotate-180' : ''}`}></i>
                            </button>

                            {isCategoryDropdownOpen && (
                                <div className="absolute top-full mt-2 w-full z-20 bg-white/80 dark:bg-slate-800/80 backdrop-blur-2xl border border-white/50 dark:border-slate-300/10 rounded-2xl shadow-xl shadow-glass p-2 max-h-60 overflow-y-auto no-scrollbar" role="listbox">
                                    {categories.map(cat => {
                                        const isSelected = product.category === cat;
                                        return (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => handleCategorySelect(cat)}
                                                className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center justify-between transition-colors text-slate-700 dark:text-slate-200 ${isSelected ? 'bg-primary/20 font-semibold' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
                                                role="option"
                                                aria-selected={isSelected}
                                            >
                                                <span>{cat}</span>
                                                {isSelected && <i className="fa-duotone fa-check text-primary"></i>}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={formLabelClass}>Cost Price (Rs)</label>
                        <input type="number" step="0.01" name="costPrice" value={product.costPrice} onChange={handleChange} className={formInputClass} required/>
                    </div>
                     <div>
                        <label className={formLabelClass}>Selling Price (Rs)</label>
                        <input type="number" step="0.01" name="sellingPrice" value={product.sellingPrice} onChange={handleChange} className={formInputClass} required/>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={formLabelClass}>Stock Quantity</label>
                        <input type="number" name="stock" value={product.stock} onChange={handleChange} className={formInputClass} required/>
                    </div>
                    <div>
                        <label className={formLabelClass}>Unit</label>
                        <input type="text" name="unit" value={product.unit} onChange={handleChange} className={formInputClass} placeholder="e.g. Kg, Each" required />
                    </div>
                </div>
                 <div className="pt-4 pb-20">
                    <button type="submit" className="w-full bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white py-3.5 px-4 border border-transparent rounded-full shadow-lg text-base font-semibold hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-300">
                        {isEditMode ? 'Save Changes' : 'Add Product'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductFormPage;