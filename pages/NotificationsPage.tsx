import React, { useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import Header from '../components/Header';
import NotificationCardSkeleton from '../components/skeletons/NotificationCardSkeleton';

const NotificationsPage: React.FC = () => {
    const { notifications, markAllNotificationsAsRead, clearNotifications, navigate, isLoading } = useAppContext();

    useEffect(() => {
        const timer = setTimeout(() => {
            if (!isLoading) {
                markAllNotificationsAsRead();
            }
        }, 500); // Small delay to allow user to see the unread state briefly
        return () => clearTimeout(timer);
    }, [isLoading, markAllNotificationsAsRead]);

    const formatRelativeTime = (isoString: string) => {
        const date = new Date(isoString);
        const now = new Date();
        const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
        const minutes = Math.round(seconds / 60);
        const hours = Math.round(minutes / 60);
        const days = Math.round(hours / 24);

        if (seconds < 60) return `just now`;
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    if (isLoading) {
        return (
            <div className="min-h-full">
                <Header title="Notifications" onBack={() => navigate({ page: 'dashboard' })} />
                <div className="px-4 pb-4">
                    <div className="space-y-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <NotificationCardSkeleton key={index} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full">
            <Header 
                title="Notifications" 
                onBack={() => navigate({ page: 'dashboard' })} 
                action={
                    notifications.length > 0 ? (
                        <button 
                            onClick={clearNotifications}
                            className="w-10 h-10 flex items-center justify-center text-slate-800 dark:text-slate-200 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            aria-label="Clear all notifications"
                        >
                            <i className="fa-duotone fa-trash text-2xl"></i>
                        </button>
                    ) : null
                }
            />
            <div className="px-4 pb-4">
                {notifications.length > 0 ? (
                    <div className="space-y-3">
                        {notifications.map(notification => (
                            <div
                                key={notification.id}
                                onClick={() => navigate(notification.linkTo)}
                                className={`bg-slate-50 dark:bg-slate-800/70 border dark:border-slate-300/10 p-4 rounded-2xl shadow-glass flex items-start cursor-pointer transition-all duration-300 hover:scale-[1.02] ${!notification.read ? 'border-primary/50 dark:border-primary/50' : 'border-white/20'}`}
                            >
                                <div className={`flex-shrink-0 mr-4 mt-1.5 transition-all duration-300 ${!notification.read ? 'w-2.5 h-2.5 bg-primary rounded-full' : 'w-0 h-2.5'}`}></div>
                                <div className="flex-grow">
                                    <p className="text-slate-800 dark:text-slate-200">{notification.message}</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{formatRelativeTime(notification.timestamp)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 flex flex-col items-center">
                        <i className="fa-duotone fa-bell text-6xl text-slate-400 dark:text-slate-600"></i>
                        <h3 className="mt-4 text-xl font-semibold text-slate-800 dark:text-slate-200">No Notifications</h3>
                        <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-xs">You're all caught up! New updates will appear here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsPage;