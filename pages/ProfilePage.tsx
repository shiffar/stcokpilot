import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import SkeletonPlaceholder from '../components/skeletons/SkeletonPlaceholder';
import ConfirmationDialog from '../components/ConfirmationDialog';

const ProfilePage: React.FC = () => {
    const { user, updateUser, logout, navigate, theme, toggleTheme, updateUserAvatar, systemLogoUrl, updateSystemLogo, isLoading, changePassword, appName, primaryColor, updateBranding, categories, addCategory, updateCategory, deleteCategory, addToast } = useAppContext();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        lowStockThreshold: 20,
        enableLowStockNotifications: true,
    });
    
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    
    const [brandingData, setBrandingData] = useState({
        appName: '',
        primaryColor: '#34D399',
    });

    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [dialogState, setDialogState] = useState<{ isOpen: boolean; title: string; message: React.ReactNode; onConfirm: () => void; confirmVariant?: 'primary' | 'danger'; confirmText?: string; } | null>(null);
    const [editingCategory, setEditingCategory] = useState<string | null>(null);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isAddingCategory, setIsAddingCategory] = useState(false);

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name,
                email: user.email,
                lowStockThreshold: user.lowStockThreshold,
                enableLowStockNotifications: user.enableLowStockNotifications,
            });
        }
        if (appName && primaryColor) {
            setBrandingData({ appName, primaryColor });
        }
    }, [user, appName, primaryColor]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? (parseInt(value) || 0) : value }));
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const handleBrandingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setBrandingData(prev => ({ ...prev, [name]: value }));
        // Live update for color picker
        if (name === 'primaryColor') {
            updateBranding({ primaryColor: value });
        }
    };

    const handleAppNameSave = () => {
        if (brandingData.appName !== appName) {
            updateBranding({ appName: brandingData.appName });
        }
    };

    const handlePasswordSubmit = async () => {
        if (!passwordData.newPassword || !passwordData.currentPassword || !passwordData.confirmPassword) {
            addToast({ title: 'Missing Fields', message: 'Please fill in all password fields.', type: 'error' });
            return;
        }
        if (passwordData.newPassword.length < 8) {
            addToast({ title: 'Weak Password', message: 'New password must be at least 8 characters long.', type: 'error' });
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            addToast({ title: 'Password Mismatch', message: 'New passwords do not match.', type: 'error' });
            return;
        }
    
        setIsChangingPassword(true);
        try {
            await changePassword(passwordData.currentPassword, passwordData.newPassword);
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
        } catch (error) {
            console.error("Password change failed:", error);
        } finally {
            setIsChangingPassword(false);
        }
    };

    const handleToggle = (name: keyof typeof formData) => {
        setFormData(prev => ({...prev, [name]: !prev[name]}));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateUser(formData);
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            updateUserAvatar(file);
        }
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            updateSystemLogo(file);
        }
    };

    // --- Category Handlers ---
    const handleStartAddCategory = () => {
        setEditingCategory(null);
        setIsAddingCategory(true);
        setNewCategoryName('');
    };
    
    const handleSaveAddCategory = async () => {
        if (newCategoryName.trim()) {
            await addCategory(newCategoryName.trim());
            setIsAddingCategory(false);
            setNewCategoryName('');
        }
    };

    const handleStartEditCategory = (category: string) => {
        setIsAddingCategory(false);
        setEditingCategory(category);
        setNewCategoryName(category);
    };

    const handleSaveEditCategory = async () => {
        if (editingCategory && newCategoryName.trim() && newCategoryName.trim() !== editingCategory) {
            await updateCategory(editingCategory, newCategoryName.trim());
        }
        setEditingCategory(null);
        setNewCategoryName('');
    };

    const handleDeleteCategory = (category: string) => {
        setDialogState({
            isOpen: true,
            title: 'Delete Category',
            message: `Are you sure you want to delete "${category}"? All products in this category will be reassigned to "Other".`,
            onConfirm: () => deleteCategory(category),
            confirmText: 'Yes, Delete',
            confirmVariant: 'danger'
        });
    };

    if (isLoading && !user?.name) {
         return (
            <div className="min-h-full">
                <Header title="My Profile" />
                <div className="px-4 pb-4 space-y-6">
                    <div className="flex flex-col items-center space-y-3 pt-4">
                        <SkeletonPlaceholder className="w-28 h-28 rounded-full" />
                        <SkeletonPlaceholder className="h-8 w-40" />
                    </div>
                    
                    <div className="bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 shadow-lg shadow-glass p-4 rounded-2xl">
                        <div className="flex justify-between items-center">
                            <div>
                                <SkeletonPlaceholder className="h-5 w-24 mb-2" />
                                <SkeletonPlaceholder className="h-4 w-32" />
                            </div>
                            <SkeletonPlaceholder className="w-12 h-7 rounded-full" />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 shadow-lg shadow-glass p-6 rounded-2xl space-y-4">
                        <SkeletonPlaceholder className="h-5 w-20 mb-3" />
                        <div className="flex items-center space-x-4">
                            <SkeletonPlaceholder className="w-14 h-14 rounded-lg" />
                            <SkeletonPlaceholder className="h-10 w-28 rounded-lg" />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 shadow-lg shadow-glass p-6 rounded-2xl space-y-4">
                        <div className="space-y-4">
                            <div>
                                <SkeletonPlaceholder className="h-4 w-1/3 mb-2" />
                                <SkeletonPlaceholder className="h-12 w-full rounded-lg" />
                            </div>
                             <div>
                                <SkeletonPlaceholder className="h-4 w-1/3 mb-2" />
                                <SkeletonPlaceholder className="h-12 w-full rounded-lg" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!user) {
        return null; // or a loading state
    }
    
    const formInputClass = "mt-1 block w-full bg-white/60 dark:bg-slate-900/50 border border-white/30 dark:border-slate-300/10 text-slate-800 dark:text-slate-200 rounded-lg shadow-sm py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary";
    const formLabelClass = "text-sm font-medium text-slate-700 dark:text-slate-300";

    return (
        <div className="min-h-full">
            <Header title="My Profile" onBack={() => navigate({ page: 'dashboard' })} />
            <div className="px-4 pb-4 space-y-6">
                <div className="flex flex-col items-center space-y-3 pt-4">
                    <div className="relative group" onClick={() => avatarInputRef.current?.click()}>
                        <img 
                            src={user.avatarUrl} 
                            alt="User Avatar"
                            className="w-28 h-28 rounded-full object-cover shadow-lg border-4 border-white/50 dark:border-slate-700/50 cursor-pointer"
                        />
                         <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                            <i className="fa-duotone fa-pencil text-white text-3xl"></i>
                        </div>
                    </div>
                    <input type="file" ref={avatarInputRef} onChange={handleAvatarUpload} className="hidden" accept="image/*" />
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{user.name}</h2>
                </div>
                
                <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-4 rounded-2xl">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-md font-semibold text-slate-800 dark:text-slate-200">Dark Mode</h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">Toggle to switch themes</p>
                        </div>
                        <button 
                            onClick={toggleTheme} 
                            className={`relative inline-flex items-center h-7 rounded-full w-12 transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 dark:ring-offset-slate-800 focus:ring-primary ${theme === 'dark' ? 'bg-slate-700' : 'bg-sky-300/70'}`}
                            aria-label="Toggle Dark Mode"
                        >
                            <span 
                                className={`inline-block w-6 h-6 transform bg-white rounded-full shadow-lg transition-transform duration-300 ease-in-out flex items-center justify-center ${theme === 'dark' ? 'translate-x-5' : 'translate-x-0.5'}`}
                            >
                                <i className={`fa-duotone fa-sun text-lg text-yellow-500 absolute transition-all duration-300 ease-in-out ${theme === 'dark' ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'}`}></i>
                                <i className={`fa-duotone fa-moon text-lg text-slate-500 absolute transition-all duration-300 ease-in-out ${theme === 'dark' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'}`}></i>
                            </span>
                        </button>
                    </div>
                </div>

                 <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-6 rounded-2xl space-y-4">
                    <h3 className="text-md font-semibold text-slate-800 dark:text-slate-200">Category Management</h3>
                    <div className="space-y-2">
                        {categories.map(cat => (
                            editingCategory === cat ? (
                                <div key={cat} className="flex items-center space-x-2">
                                    <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} className={`${formInputClass} !mt-0 flex-grow`} autoFocus />
                                    <button onClick={handleSaveEditCategory} className="p-2 text-green-500 hover:bg-green-100 dark:hover:bg-green-900/50 rounded-md"><i className="fa-solid fa-check"></i></button>
                                    <button onClick={() => setEditingCategory(null)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-md"><i className="fa-solid fa-times"></i></button>
                                </div>
                            ) : (
                                <div key={cat} className="flex justify-between items-center bg-slate-100/50 dark:bg-slate-900/30 p-2.5 rounded-lg">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">{cat}</span>
                                    {cat !== 'Other' && (
                                        <div className="flex items-center space-x-2">
                                            <button onClick={() => handleStartEditCategory(cat)} className="text-slate-500 hover:text-primary"><i className="fa-duotone fa-pencil"></i></button>
                                            <button onClick={() => handleDeleteCategory(cat)} className="text-slate-500 hover:text-red-500"><i className="fa-duotone fa-trash"></i></button>
                                        </div>
                                    )}
                                </div>
                            )
                        ))}
                        {isAddingCategory && (
                            <div className="flex items-center space-x-2 pt-2">
                                <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="New category name..." className={`${formInputClass} !mt-0 flex-grow`} autoFocus />
                                <button onClick={handleSaveAddCategory} className="p-2 text-green-500 hover:bg-green-100 dark:hover:bg-green-900/50 rounded-md"><i className="fa-solid fa-check"></i></button>
                                <button onClick={() => setIsAddingCategory(false)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-md"><i className="fa-solid fa-times"></i></button>
                            </div>
                        )}
                    </div>
                     {!isAddingCategory && (
                        <button onClick={handleStartAddCategory} className="w-full mt-3 text-sm font-semibold text-primary py-2 rounded-lg hover:bg-primary/10 transition-colors">
                            + Add New Category
                        </button>
                    )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-6 rounded-2xl space-y-4">
                    <h3 className="text-md font-semibold text-slate-800 dark:text-slate-200">Branding</h3>
                    <div>
                        <label className={formLabelClass}>Application Name</label>
                        <input
                            type="text"
                            name="appName"
                            value={brandingData.appName}
                            onChange={handleBrandingChange}
                            onBlur={handleAppNameSave}
                            className={formInputClass}
                        />
                    </div>
                     <div className="flex justify-between items-center">
                        <label className={formLabelClass}>Primary Color</label>
                        <div className="relative">
                            <input
                                type="color"
                                name="primaryColor"
                                value={brandingData.primaryColor}
                                onChange={handleBrandingChange}
                                className="w-10 h-10 p-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer"
                            />
                        </div>
                    </div>
                    <div>
                        <label className={formLabelClass}>System Logo</label>
                        <div className="mt-2 flex items-center space-x-4">
                            <div className="w-14 h-14 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                                {systemLogoUrl ? (
                                    <img src={systemLogoUrl} alt="System Logo" className="w-full h-full object-contain p-1" />
                                ) : (
                                    <i className="fa-duotone fa-cube text-3xl text-slate-500"></i>
                                )}
                            </div>
                            <button type="button" onClick={() => logoInputRef.current?.click()} className="px-4 py-2 rounded-lg bg-slate-200/70 dark:bg-slate-600/70 text-slate-800 dark:text-slate-200 font-semibold hover:bg-slate-300/70 dark:hover:bg-slate-500/70 transition-colors">
                                Upload Logo
                            </button>
                        </div>
                    </div>
                    <input type="file" ref={logoInputRef} onChange={handleLogoUpload} className="hidden" accept="image/*" />
                </div>

                <form onSubmit={handleSubmit} className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-6 rounded-2xl space-y-4">
                     <div>
                        <label className={formLabelClass}>Full Name</label>
                        <input 
                            type="text" 
                            name="name" 
                            value={formData.name} 
                            onChange={handleChange} 
                            className={formInputClass} 
                            required 
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>Email Address</label>
                        <input 
                            type="email" 
                            name="email" 
                            value={formData.email} 
                            onChange={handleChange} 
                            className={formInputClass}
                            required 
                        />
                    </div>

                    <div className="pt-4 border-t border-slate-200/20 dark:border-slate-700/50">
                        <h3 className="text-md font-semibold text-slate-800 dark:text-slate-200">Notifications & Alerts</h3>
                        <div className="mt-4">
                            <label className={formLabelClass}>Low Stock Threshold</label>
                            <input 
                                type="number" 
                                name="lowStockThreshold" 
                                value={formData.lowStockThreshold} 
                                onChange={handleChange} 
                                className={formInputClass}
                                required 
                            />
                        </div>
                        <div className="mt-4 flex justify-between items-center">
                            <div>
                                <label className={formLabelClass}>Enable Low Stock Notifications</label>
                                <p className="text-xs text-slate-600 dark:text-slate-400">In-app alert for low stock items.</p>
                            </div>
                            <button 
                                type="button"
                                onClick={() => handleToggle('enableLowStockNotifications')}
                                className={`relative inline-flex items-center h-7 rounded-full w-12 transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary ${formData.enableLowStockNotifications ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-600'}`}
                                aria-label="Toggle Low Stock Notifications"
                                aria-checked={formData.enableLowStockNotifications}
                            >
                                <span className={`inline-block w-5 h-5 transform bg-white rounded-full transition-transform duration-300 ease-in-out ${formData.enableLowStockNotifications ? 'translate-x-6' : 'translate-x-1'}`}/>
                            </button>
                        </div>
                    </div>


                    <button 
                        type="submit" 
                        className="w-full bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white py-3 px-4 border border-transparent rounded-full shadow-lg text-base font-medium hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-300 mt-4"
                    >
                        Save Changes
                    </button>
                </form>

                <div className="bg-slate-50 dark:bg-slate-800/70 border border-white/20 dark:border-slate-300/10 shadow-glass p-6 rounded-2xl space-y-4">
                    <h3 className="text-md font-semibold text-slate-800 dark:text-slate-200">Security</h3>
                    <div>
                        <label className={formLabelClass}>Current Password</label>
                        <input 
                            type="password" 
                            name="currentPassword" 
                            placeholder="••••••••"
                            value={passwordData.currentPassword} 
                            onChange={handlePasswordChange} 
                            className={formInputClass} 
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>New Password</label>
                        <input 
                            type="password" 
                            name="newPassword" 
                            placeholder="Must be 8+ characters"
                            value={passwordData.newPassword} 
                            onChange={handlePasswordChange} 
                            className={formInputClass} 
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>Confirm New Password</label>
                        <input 
                            type="password" 
                            name="confirmPassword" 
                            placeholder="Repeat new password"
                            value={passwordData.confirmPassword} 
                            onChange={handlePasswordChange} 
                            className={formInputClass} 
                        />
                    </div>
                    <button 
                        type="button" 
                        onClick={handlePasswordSubmit}
                        disabled={isChangingPassword}
                        className="w-full bg-slate-200/80 dark:bg-slate-700/80 text-slate-800 dark:text-slate-200 py-3 px-4 border border-transparent rounded-full shadow-md text-base font-medium hover:bg-slate-300/80 dark:hover:bg-slate-600/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-all duration-300 mt-2 disabled:opacity-50 flex items-center justify-center"
                    >
                        {isChangingPassword ? (
                            <>
                                <i className="fa-duotone fa-spinner fa-spin mr-2"></i>
                                <span>Changing...</span>
                            </>
                        ) : (
                            'Change Password'
                        )}
                    </button>
                </div>

                <div className="pt-4">
                     <button 
                        onClick={logout}
                        className="w-full bg-gradient-to-br from-red-400 to-red-500 text-white py-3 rounded-full font-semibold shadow-lg hover:from-red-500 hover:to-red-600 transition-all duration-300"
                    >
                        Logout
                    </button>
                </div>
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

export default ProfilePage;