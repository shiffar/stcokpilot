import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import { Product, Order, OrderStatus, View, OrderItem, User, Notification, Category, PaymentStatus, ShippingMethod, Toast } from '../types';
import * as api from '../api';

interface AppContextType {
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  products: Product[];
  orders: Order[];
  user: User;
  categories: Category[];
  view: View;
  notifications: Notification[];
  navigate: (view: View) => void;
  getProductById: (id: string) => Product | undefined;
  getOrderById: (id: string) => Order | undefined;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addOrder: (order: Omit<Order, 'id' | 'date' | 'total' | 'profit' | 'history'>) => Promise<void>;
  updateOrder: (orderId: string, updatedData: Omit<Order, 'id' | 'date' | 'total' | 'profit' | 'history' | 'status'>) => Promise<void>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  bulkDeleteProducts: (ids: string[]) => Promise<void>;
  bulkUpdateOrderStatus: (ids: string[], status: OrderStatus) => Promise<void>;
  updateUser: (userData: Partial<Omit<User, 'avatarUrl'>>) => Promise<void>;
  updateUserAvatar: (file: File) => Promise<void>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  markAllNotificationsAsRead: () => Promise<void>;
  clearNotifications: () => Promise<void>;
  systemLogoUrl: string;
  updateSystemLogo: (file: File) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  generateDescription: (productName: string) => Promise<{ description: string }>;
  generateImage: (prompt: string) => Promise<{ imageUrl: string }>;
  appName: string;
  primaryColor: string;
  updateBranding: (brandingData: { appName?: string; primaryColor?: string }) => Promise<void>;
  addCategory: (category: string) => Promise<void>;
  updateCategory: (oldCategory: string, newCategory: string) => Promise<void>;
  deleteCategory: (category: string) => Promise<void>;
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const defaultUser: User = { name: 'User', email: '', avatarUrl: '', lowStockThreshold: 20, enableLowStockNotifications: true };

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [view, setView] = useState<View>({ page: 'dashboard' });
    const [user, setUser] = useState<User | null>(null);
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        if (typeof window !== 'undefined' && window.localStorage) {
            const storedTheme = localStorage.getItem('stockpilot-theme');
            if (storedTheme === 'dark' || storedTheme === 'light') return storedTheme;
        }
        return 'light';
    });
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [systemLogoUrl, setSystemLogoUrl] = useState<string>('');
    const [appName, setAppName] = useState<string>(() => localStorage.getItem('stockpilot-appName') || 'StockPilot');
    const [primaryColor, setPrimaryColor] = useState<string>(() => localStorage.getItem('stockpilot-primaryColor') || '#34D399');
    const [toasts, setToasts] = useState<Toast[]>([]);
    
    const removeToast = useCallback((id: string) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    const addToast = useCallback((toastData: Omit<Toast, 'id'>) => {
        const id = Date.now().toString() + Math.random().toString();
        const newToast = { ...toastData, id };
        setToasts(prev => [...prev, newToast]);
        setTimeout(() => {
            removeToast(id);
        }, 5000);
    }, [removeToast]);
    
    const logout = useCallback(() => {
        api.logoutApi();
        setIsAuthenticated(false);
        setUser(null);
        setProducts([]);
        setOrders([]);
        setNotifications([]);
        setCategories([]);
    }, []);
    
    const handleApiCall = useCallback(async <T,>(apiCall: () => Promise<T>, showSuccessAlert: boolean | string = false): Promise<T> => {
        setIsLoading(true);
        try {
            const result = await apiCall();
            if (typeof showSuccessAlert === 'string') {
                addToast({ title: 'Success', message: showSuccessAlert, type: 'success' });
            } else if (showSuccessAlert === true) {
                addToast({ title: 'Success', message: 'Operation successful!', type: 'success' });
            }
            return result;
        } catch (error: any) {
            console.error("API call failed:", error);
            if (error.status === 401) {
                logout();
                alert("Your session has expired. Please log in again.");
            } else {
                addToast({ title: 'Error', message: error.message || "An unexpected error occurred.", type: 'error' });
            }
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [logout, addToast]);

    const loadInitialData = useCallback(async () => {
        await handleApiCall(async () => {
             const [fetchedUser, fetchedProductsResult, fetchedOrdersResult, fetchedNotificationsResult, fetchedCategoriesResult] = await Promise.all([
                api.fetchUser(),
                api.fetchProducts(),
                api.fetchOrders(),
                api.fetchNotifications(),
                api.fetchCategoriesApi(),
             ]);
             setUser(fetchedUser);
             setProducts(fetchedProductsResult.products || []);
             setOrders((fetchedOrdersResult.orders || []).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
             setNotifications(fetchedNotificationsResult.notifications || []);
             setCategories(fetchedCategoriesResult.categories || []);
        });
    }, [handleApiCall]);

    useEffect(() => {
        const token = localStorage.getItem('stockpilot-auth-token');
        if (token) {
            setIsAuthenticated(true);
            loadInitialData();
        } else {
            setIsLoading(false);
        }
    }, [loadInitialData]);

    const login = useCallback(async (email, password) => {
        const { user: loggedInUser } = await handleApiCall(() => api.loginApi(email, password));
        setUser(loggedInUser);
        setIsAuthenticated(true);
        await loadInitialData();
    }, [handleApiCall, loadInitialData]);

    const toggleTheme = useCallback(() => {
        setTheme(prevTheme => {
            const newTheme = prevTheme === 'light' ? 'dark' : 'light';
            localStorage.setItem('stockpilot-theme', newTheme);
            return newTheme;
        });
    }, []);

    const navigate = useCallback((newView: View) => setView(newView), []);
    const getProductById = useCallback((id: string) => products.find(p => p.id === id), [products]);
    const getOrderById = useCallback((id: string) => orders.find(o => o.id === id), [orders]);

    const addProduct = useCallback(async (productData: Omit<Product, 'id'>) => {
        const newProduct = await handleApiCall(() => api.createProduct(productData));
        setProducts(prev => [...prev, newProduct]);
    }, [handleApiCall]);

    const updateProduct = useCallback(async (updatedProduct: Product) => {
        const product = await handleApiCall(() => api.updateProductApi(updatedProduct));
        setProducts(prev => prev.map(p => p.id === product.id ? product : p));
    }, [handleApiCall]);
    
    const deleteProduct = useCallback(async (id: string) => {
        await handleApiCall(() => api.deleteProductApi(id));
        setProducts(prev => prev.filter(p => p.id !== id));
    }, [handleApiCall]);
    
    const addOrder = useCallback(async (orderData: Omit<Order, 'id' | 'date' | 'total' | 'profit' | 'history'>) => {
        const newOrder = await handleApiCall(() => api.createOrder(orderData));
        setOrders(prev => [newOrder, ...prev]);
        const updatedProducts = await handleApiCall(api.fetchProducts);
        setProducts(updatedProducts.products || []);
    }, [handleApiCall]);
    
    const updateOrder = useCallback(async (orderId: string, updatedData: Omit<Order, 'id' | 'date' | 'total' | 'profit' | 'history' | 'status'>) => {
        const updatedOrder = await handleApiCall(() => api.updateOrderApi(orderId, updatedData));
        setOrders(prev => prev.map(o => o.id === orderId ? updatedOrder : o));
        const updatedProducts = await handleApiCall(api.fetchProducts);
        setProducts(updatedProducts.products || []);
    }, [handleApiCall]);

    const updateOrderStatus = useCallback(async (id: string, status: OrderStatus) => {
        const updatedOrder = await handleApiCall(() => api.updateOrderStatusApi(id, status));
        setOrders(prev => prev.map(o => o.id === id ? updatedOrder : o));
        if (updatedOrder.status !== getOrderById(id)?.status) {
            const updatedProducts = await handleApiCall(api.fetchProducts);
            setProducts(updatedProducts.products || []);
        }
    }, [handleApiCall, getOrderById]);
    
    const deleteOrder = useCallback(async (id: string) => {
        await handleApiCall(() => api.deleteOrderApi(id));
        setOrders(prev => prev.filter(o => o.id !== id));
    }, [handleApiCall]);

    const bulkDeleteProducts = useCallback(async (ids: string[]) => {
        await handleApiCall(() => api.bulkDeleteProductsApi(ids), "Products deleted successfully!");
        setProducts(prev => prev.filter(p => !ids.includes(p.id)));
    }, [handleApiCall]);

    const bulkUpdateOrderStatus = useCallback(async (ids: string[], status: OrderStatus) => {
        await handleApiCall(() => api.bulkUpdateOrderStatusApi(ids, status), "Orders updated successfully!");
        const [refreshedOrders, refreshedProducts] = await handleApiCall(() => Promise.all([api.fetchOrders(), api.fetchProducts()]));
        setOrders(refreshedOrders.orders || []);
        setProducts(refreshedProducts.products || []);
    }, [handleApiCall]);

    const updateUser = useCallback(async (userData: Partial<Omit<User, 'avatarUrl'>>) => {
        const updatedUser = await handleApiCall(() => api.updateUserApi(userData), 'Profile updated successfully!');
        setUser(updatedUser);
    }, [handleApiCall]);
    
    const updateUserAvatar = useCallback(async (file: File) => {
        const { avatarUrl } = await handleApiCall(() => api.updateUserAvatarApi(file));
        setUser(prev => prev ? { ...prev, avatarUrl } : null);
    }, [handleApiCall]);

    const updateSystemLogo = useCallback(async (file: File) => {
        const { logoUrl } = await handleApiCall(() => api.updateSystemLogoApi(file));
        setSystemLogoUrl(logoUrl);
    }, [handleApiCall]);

    const updateBranding = useCallback(async (brandingData: { appName?: string; primaryColor?: string }) => {
        await handleApiCall(async () => {
            const { appName: newAppName, primaryColor: newPrimaryColor } = await api.updateBrandingApi(brandingData);
            if (newAppName !== undefined) {
                setAppName(newAppName);
                localStorage.setItem('stockpilot-appName', newAppName);
            }
            if (newPrimaryColor) {
                setPrimaryColor(newPrimaryColor);
                localStorage.setItem('stockpilot-primaryColor', newPrimaryColor);
            }
        });
    }, [handleApiCall]);

    const changePassword = useCallback(async (currentPassword, newPassword) => { 
        await handleApiCall(() => api.changePasswordApi(currentPassword, newPassword), "Password changed successfully!"); 
    }, [handleApiCall]);

    const generateDescription = useCallback((productName: string) => handleApiCall(() => api.generateDescriptionApi(productName)), [handleApiCall]);
    const generateImage = useCallback((prompt: string) => handleApiCall(() => api.generateImageApi(prompt)), [handleApiCall]);

    const markAllNotificationsAsRead = useCallback(async () => {
        if (!notifications.some(n => !n.read)) return; // No unread notifications
        const previousNotifications = [...notifications];
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        try {
            await handleApiCall(api.markAllNotificationsAsReadApi);
        } catch (error) {
            setNotifications(previousNotifications);
        }
    }, [notifications, handleApiCall]);

    const clearNotifications = useCallback(async () => {
        const previousNotifications = [...notifications];
        setNotifications([]);
        try {
            await handleApiCall(api.clearNotificationsApi);
        } catch (error) {
            setNotifications(previousNotifications);
            addToast({ title: 'Error', message: 'Failed to clear notifications.', type: 'error' });
        }
    }, [notifications, handleApiCall, addToast]);
    
    const addCategory = useCallback(async (category: string) => {
        const { categories: newCategories } = await handleApiCall(() => api.addCategoryApi(category), "Category added successfully!");
        setCategories(newCategories);
    }, [handleApiCall]);

    const updateCategory = useCallback(async (oldCategory: string, newCategory: string) => {
        await handleApiCall(() => api.updateCategoryApi(oldCategory, newCategory), "Category updated successfully!");
        const [refreshedProducts, refreshedCategories] = await handleApiCall(() => Promise.all([api.fetchProducts(), api.fetchCategoriesApi()]));
        setProducts(refreshedProducts.products || []);
        setCategories(refreshedCategories.categories || []);
    }, [handleApiCall]);

    const deleteCategory = useCallback(async (category: string) => {
        await handleApiCall(() => api.deleteCategoryApi(category), "Category deleted successfully!");
        const [refreshedProducts, refreshedCategories] = await handleApiCall(() => Promise.all([api.fetchProducts(), api.fetchCategoriesApi()]));
        setProducts(refreshedProducts.products || []);
        setCategories(refreshedCategories.categories || []);
    }, [handleApiCall]);


    const value = useMemo(() => ({
        isLoading, isAuthenticated, login, logout, products, orders, categories,
        user: user || defaultUser, view, notifications, navigate,
        getProductById, getOrderById, addProduct, updateProduct, deleteProduct,
        addOrder, updateOrder, updateOrderStatus, deleteOrder, updateUser, updateUserAvatar,
        bulkDeleteProducts, bulkUpdateOrderStatus,
        theme, toggleTheme,
        systemLogoUrl, updateSystemLogo, changePassword,
        generateDescription, generateImage,
        appName, primaryColor, updateBranding,
        markAllNotificationsAsRead, clearNotifications,
        addCategory, updateCategory, deleteCategory,
        toasts, addToast, removeToast,
    }), [isLoading, isAuthenticated, products, orders, categories, view, user, theme, notifications, systemLogoUrl, appName, primaryColor, login, logout, navigate, getProductById, getOrderById, addProduct, updateProduct, deleteProduct, addOrder, updateOrder, updateOrderStatus, deleteOrder, updateUser, updateUserAvatar, bulkDeleteProducts, bulkUpdateOrderStatus, toggleTheme, updateSystemLogo, changePassword, generateDescription, generateImage, updateBranding, markAllNotificationsAsRead, clearNotifications, addCategory, updateCategory, deleteCategory, toasts, addToast, removeToast]);

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};