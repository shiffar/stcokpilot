
import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";
import { Product, Order, OrderStatus, User, Category, Notification, PaymentStatus, ShippingMethod, OrderItem, OrderHistoryEntry, View } from '../types';

// --- AI Generation (Real calls to Google) ---
// This remains a direct call to the Gemini API, assuming the API key is available on the client.
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

// --- Mock Database ---
// Default data for first-time app load. This will be persisted to localStorage.
const getDefaultData = () => ({
  users: [
    {
      id: 'user-1',
      email: 'demo@stockpilot.com',
      password: 'demopassword', // In a real app, this would be hashed
      profile: {
        name: 'Alex Doe',
        email: 'demo@stockpilot.com',
        avatarUrl: `https://i.pravatar.cc/150?u=alexdoe`,
        lowStockThreshold: 10,
        enableLowStockNotifications: true,
      }
    }
  ],
  products: [
    { id: 'prod-1', name: 'Elegant Floral Maxi Dress', description: 'A beautiful flowing maxi dress with a vibrant floral pattern, perfect for summer events.', sku: 'ED-MAXI-001', category: 'Dresses', costPrice: 1500, sellingPrice: 2999, stock: 15, imageUrl: 'https://images.unsplash.com/photo-1594665476692-881c1d5b3535?q=80&w=400', unit: 'piece' },
    { id: 'prod-2', name: 'Classic Leather Handbag', description: 'A timeless handbag made from genuine leather, with multiple compartments for organization.', sku: 'CL-HB-002', category: 'Handbags', costPrice: 2500, sellingPrice: 4999, stock: 8, imageUrl: 'https://images.unsplash.com/photo-1590737039649-7c839f68297a?q=80&w=400', unit: 'piece' },
    { id: 'prod-3', name: 'Organic Vitamin C Serum', description: 'Brighten and rejuvenate your skin with this potent, all-natural vitamin C serum.', sku: 'OV-SERUM-003', category: 'Skincare', costPrice: 800, sellingPrice: 1799, stock: 30, imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f168a7d7c6?q=80&w=400', unit: 'bottle' },
    { id: 'prod-4', name: 'Matte Liquid Lipstick', description: 'A long-lasting, smudge-proof liquid lipstick with a velvety matte finish.', sku: 'ML-LIP-004', category: 'Makeup', costPrice: 450, sellingPrice: 999, stock: 50, imageUrl: 'https://images.unsplash.com/photo-1629221979312-33a53a1a6372?q=80&w=400', unit: 'piece' },
    { id: 'prod-5', name: 'Silver Hoop Earrings', description: 'Elegant sterling silver hoop earrings that add a touch of class to any outfit.', sku: 'SH-EAR-005', category: 'Accessories', costPrice: 1200, sellingPrice: 2499, stock: 22, imageUrl: 'https://images.unsplash.com/photo-1619625343411-85f54f762a49?q=80&w=400', unit: 'pair' },
  ],
  orders: [],
  notifications: [],
  categories: ['Dresses', 'Clothing', 'Handbags', 'Accessories', 'Skincare', 'Makeup', 'Other'] as Category[],
  branding: {
    appName: 'StockPilot',
    primaryColor: '#34D399',
    logoUrl: ''
  }
});


let mockDatabase = getDefaultData();

// --- Local Storage Persistence ---
const DB_KEY = 'stockpilot-database';

const loadDatabase = () => {
  try {
    const savedDb = localStorage.getItem(DB_KEY);
    if (savedDb) {
      const parsed = JSON.parse(savedDb);
      // Basic validation
      if (parsed.products && parsed.orders && parsed.users) {
        mockDatabase = parsed;
        return;
      }
    }
  } catch (e) {
    console.error("Failed to load database from localStorage", e);
  }
  // If nothing in localStorage or it's invalid, save the default mock data.
  saveDatabase();
};

const saveDatabase = () => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(mockDatabase));
  } catch (e) {
    console.error("Failed to save database to localStorage", e);
  }
};

loadDatabase();

// --- Utility Functions ---
const simulateNetworkDelay = (delay = 300) => new Promise(res => setTimeout(res, delay));
const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const createNotification = (message: string, linkTo: View) => {
  const newNotification: Notification = {
    id: generateId('notif'),
    message,
    linkTo,
    read: false,
    timestamp: new Date().toISOString()
  };
  mockDatabase.notifications.unshift(newNotification);
};

// --- API Implementation ---

// Authentication
export const loginApi = async (email: string, password: string): Promise<{ token: string; user: User }> => {
  await simulateNetworkDelay(1000);
  const userAccount = mockDatabase.users.find(u => u.email === email && u.password === password);

  if (userAccount) {
    const token = `mock-token-for-${userAccount.id}`;
    localStorage.setItem('stockpilot-auth-token', token);
    return { token, user: userAccount.profile };
  } else {
    const error = new Error('Invalid email or password.') as any;
    error.status = 401;
    throw error;
  }
};

export const logoutApi = (): Promise<void> => {
  localStorage.removeItem('stockpilot-auth-token');
  return Promise.resolve();
};

// Data Fetching
export const fetchProducts = async () => { await simulateNetworkDelay(); return { products: [...mockDatabase.products] }; };
export const fetchOrders = async () => { await simulateNetworkDelay(); return { orders: [...mockDatabase.orders] }; };
export const fetchUser = async () => { await simulateNetworkDelay(); return { ...mockDatabase.users[0].profile }; };
export const fetchNotifications = async () => { await simulateNetworkDelay(); return { notifications: [...mockDatabase.notifications] }; };
export const fetchCategoriesApi = async () => { await simulateNetworkDelay(); return { categories: [...mockDatabase.categories] }; };

// Product APIs
export const createProduct = async (productData: Omit<Product, 'id'>): Promise<Product> => {
  await simulateNetworkDelay();
  const newProduct: Product = { ...productData, id: generateId('prod') };
  mockDatabase.products.push(newProduct);
  createNotification(`New product added: ${newProduct.name}`, { page: 'productDetail', productId: newProduct.id });
  saveDatabase();
  return newProduct;
};

export const updateProductApi = async (updatedProduct: Product): Promise<Product> => {
  await simulateNetworkDelay();
  const index = mockDatabase.products.findIndex(p => p.id === updatedProduct.id);
  if (index !== -1) {
    mockDatabase.products[index] = updatedProduct;
    saveDatabase();
    return updatedProduct;
  }
  throw new Error("Product not found");
};

export const deleteProductApi = async (id: string): Promise<any> => {
  await simulateNetworkDelay();
  mockDatabase.products = mockDatabase.products.filter(p => p.id !== id);
  // Optional: Also remove from any existing orders? For simplicity, we won't, but a real app might.
  saveDatabase();
  return {};
};

export const bulkDeleteProductsApi = async (productIds: string[]): Promise<any> => {
  await simulateNetworkDelay();
  mockDatabase.products = mockDatabase.products.filter(p => !productIds.includes(p.id));
  saveDatabase();
  return {};
};

// Order APIs
const adjustStockForOrder = (orderItems: OrderItem[], factor: 1 | -1) => {
    orderItems.forEach(item => {
        const productIndex = mockDatabase.products.findIndex(p => p.id === item.productId);
        if (productIndex !== -1) {
            mockDatabase.products[productIndex].stock += item.quantity * factor;
            if (mockDatabase.products[productIndex].stock < 0) mockDatabase.products[productIndex].stock = 0;

            if (mockDatabase.products[productIndex].stock < mockDatabase.users[0].profile.lowStockThreshold) {
                createNotification(
                    `Stock for ${mockDatabase.products[productIndex].name} is low (${mockDatabase.products[productIndex].stock} left).`,
                    { page: 'lowStock' }
                );
            }
        }
    });
};

export const createOrder = async (orderData: Omit<Order, 'id' | 'date' | 'total' | 'profit' | 'history'>): Promise<Order> => {
    await simulateNetworkDelay();
    let total = 0;
    let profit = 0;
    orderData.items.forEach(item => {
        const product = mockDatabase.products.find(p => p.id === item.productId);
        const itemTotal = item.quantity * item.price;
        total += itemTotal;
        if (product) {
            profit += (item.price - product.costPrice) * item.quantity;
        }
    });
    
    const newOrder: Order = {
        ...orderData,
        id: generateId('ord'),
        date: new Date().toISOString(),
        total,
        profit,
        history: [{ status: OrderStatus.Processing, timestamp: new Date().toISOString() }],
    };

    adjustStockForOrder(newOrder.items, -1);
    mockDatabase.orders.unshift(newOrder);
    createNotification(`New order #${newOrder.id.slice(-6).toUpperCase()} placed by ${newOrder.customerName}.`, { page: 'orderDetail', orderId: newOrder.id });
    saveDatabase();
    return newOrder;
};

export const updateOrderApi = async (orderId: string, updatedData: Omit<Order, 'id' | 'date' | 'total' | 'profit' | 'history' | 'status'>): Promise<Order> => {
    await simulateNetworkDelay();
    const orderIndex = mockDatabase.orders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) throw new Error("Order not found");
    
    const originalOrder = mockDatabase.orders[orderIndex];
    // Restock original items before applying new ones
    adjustStockForOrder(originalOrder.items, 1);

    let total = 0;
    let profit = 0;
    updatedData.items.forEach(item => {
        const product = mockDatabase.products.find(p => p.id === item.productId);
        total += item.price * item.quantity;
        if(product) profit += (item.price - product.costPrice) * item.quantity;
    });

    const updatedOrder: Order = {
        ...originalOrder,
        ...updatedData,
        total,
        profit
    };

    mockDatabase.orders[orderIndex] = updatedOrder;
    // Deduct stock for new items
    adjustStockForOrder(updatedOrder.items, -1);
    saveDatabase();
    return updatedOrder;
};

export const updateOrderStatusApi = async (id: string, status: OrderStatus): Promise<Order> => {
    await simulateNetworkDelay();
    const orderIndex = mockDatabase.orders.findIndex(o => o.id === id);
    if (orderIndex !== -1) {
        const originalStatus = mockDatabase.orders[orderIndex].status;
        if (originalStatus !== status) {
            // Restock items if an order is cancelled
            if (status === OrderStatus.Cancelled && originalStatus !== OrderStatus.Cancelled) {
                adjustStockForOrder(mockDatabase.orders[orderIndex].items, 1);
            }
            // Re-deduct stock if a cancelled order is moved back to processing/completed
            if (originalStatus === OrderStatus.Cancelled && (status === OrderStatus.Processing || status === OrderStatus.Completed)) {
                adjustStockForOrder(mockDatabase.orders[orderIndex].items, -1);
            }
            
            mockDatabase.orders[orderIndex].status = status;
            mockDatabase.orders[orderIndex].history.push({ status, timestamp: new Date().toISOString() });
            saveDatabase();
        }
        return mockDatabase.orders[orderIndex];
    }
    throw new Error("Order not found");
};

export const deleteOrderApi = async (id: string): Promise<any> => {
  await simulateNetworkDelay();
  const order = mockDatabase.orders.find(o => o.id === id);
  if (order && order.status !== OrderStatus.Cancelled) {
    throw new Error("Only cancelled orders can be deleted.");
  }
  mockDatabase.orders = mockDatabase.orders.filter(o => o.id !== id);
  saveDatabase();
  return {};
};

export const bulkUpdateOrderStatusApi = async (orderIds: string[], status: OrderStatus): Promise<any> => {
  await simulateNetworkDelay();
  orderIds.forEach(id => {
    const index = mockDatabase.orders.findIndex(o => o.id === id);
    if (index !== -1 && mockDatabase.orders[index].status !== status) {
        updateOrderStatusApi(id, status); // Reuse single update logic for consistency
    }
  });
  saveDatabase();
  return {};
};

// User APIs
export const updateUserApi = async (userData: Partial<Omit<User, 'avatarUrl'>>): Promise<User> => {
    await simulateNetworkDelay();
    mockDatabase.users[0].profile = { ...mockDatabase.users[0].profile, ...userData };
    saveDatabase();
    return mockDatabase.users[0].profile;
};

export const updateUserAvatarApi = async (file: File): Promise<{ avatarUrl: string }> => {
    await simulateNetworkDelay();
    const reader = new FileReader();
    return new Promise((resolve) => {
        reader.onload = (e) => {
            const avatarUrl = e.target?.result as string;
            mockDatabase.users[0].profile.avatarUrl = avatarUrl;
            saveDatabase();
            resolve({ avatarUrl });
        };
        reader.readAsDataURL(file);
    });
};

export const changePasswordApi = async (currentPassword: string, newPassword: string): Promise<any> => {
    await simulateNetworkDelay();
    if (mockDatabase.users[0].password === currentPassword) {
        mockDatabase.users[0].password = newPassword;
        saveDatabase();
        return { message: "Password updated successfully" };
    }
    throw new Error("Incorrect current password.");
};

// Branding APIs
export const updateSystemLogoApi = async (file: File): Promise<{ logoUrl: string }> => {
    await simulateNetworkDelay();
    const reader = new FileReader();
    return new Promise((resolve) => {
        reader.onload = (e) => {
            const logoUrl = e.target?.result as string;
            mockDatabase.branding.logoUrl = logoUrl;
            saveDatabase();
            resolve({ logoUrl });
        };
        reader.readAsDataURL(file);
    });
};

export const updateBrandingApi = async (brandingData: { appName?: string; primaryColor?: string }): Promise<{ appName: string; primaryColor: string }> => {
    await simulateNetworkDelay();
    if (brandingData.appName) {
        mockDatabase.branding.appName = brandingData.appName;
    }
    if (brandingData.primaryColor) {
        mockDatabase.branding.primaryColor = brandingData.primaryColor;
    }
    saveDatabase();
    return mockDatabase.branding;
};


// Notifications APIs
export const markAllNotificationsAsReadApi = async (): Promise<any> => {
    await simulateNetworkDelay(100);
    mockDatabase.notifications.forEach(n => n.read = true);
    saveDatabase();
    return {};
};

export const clearNotificationsApi = async (): Promise<any> => {
    await simulateNetworkDelay();
    mockDatabase.notifications = [];
    saveDatabase();
    return {};
};

// Category APIs
export const addCategoryApi = async (category: string): Promise<{ categories: Category[] }> => {
    await simulateNetworkDelay();
    const newCategory = category as Category;
    if (!mockDatabase.categories.includes(newCategory)) {
        mockDatabase.categories.push(newCategory);
        saveDatabase();
    }
    return { categories: mockDatabase.categories };
};

export const updateCategoryApi = async (oldCategory: string, newCategory: string): Promise<any> => {
    await simulateNetworkDelay();
    const oldCat = oldCategory as Category;
    const newCat = newCategory as Category;
    const index = mockDatabase.categories.indexOf(oldCat);
    if (index !== -1) {
        mockDatabase.categories[index] = newCat;
        mockDatabase.products.forEach(p => {
            if (p.category === oldCat) {
                p.category = newCat;
            }
        });
        saveDatabase();
    }
    return {};
};

export const deleteCategoryApi = async (category: string): Promise<any> => {
    await simulateNetworkDelay();
    const catToDelete = category as Category;
    mockDatabase.categories = mockDatabase.categories.filter(c => c !== catToDelete);
    mockDatabase.products.forEach(p => {
        if (p.category === catToDelete) {
            p.category = 'Other';
        }
    });
    saveDatabase();
    return {};
};

// AI Generation APIs
export const generateDescriptionApi = async (productName: string) => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Generate a compelling, short e-commerce product description for: ${productName}. Focus on key features and benefits for the customer. Keep it under 200 characters.`,
        });
        const description = response.text;
        if (!description) {
            throw new Error("The AI response was empty.");
        }
        return { description };
    } catch (error) {
        console.error("Gemini description generation failed:", error);
        throw new Error("Failed to generate description. Please try again.");
    }
};

export const generateImageApi = async (prompt: string) => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: prompt }] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
        if (imagePart?.inlineData) {
            const base64ImageBytes: string = imagePart.inlineData.data;
            const mimeType = imagePart.inlineData.mimeType;
            const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
            return { imageUrl };
        }
        
        console.error("Gemini image response did not contain image data:", JSON.stringify(response, null, 2));
        throw new Error("The AI response did not contain an image. The prompt may be unsafe or the model could not generate an image for the request.");
    } catch (error: any) {
        console.error("Gemini image generation API call failed:", error);
        const errorMessage = error.message || "Failed to generate image due to an unknown API error.";
        throw new Error(errorMessage);
    }
};
