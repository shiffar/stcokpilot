import React, { useState } from 'react';

const OfflinePage: React.FC = () => {
    const [isChecking, setIsChecking] = useState(false);

    const handleRecheck = () => {
        setIsChecking(true);
        // Simulate a network check. The 'online' event listener in App.tsx
        // will handle the state change automatically if connection is restored.
        // This button provides user feedback and a manual trigger feel.
        setTimeout(() => {
            setIsChecking(false);
            if (navigator.onLine) {
                 // The event listener in App.tsx should catch this, but as a fallback:
                 window.location.reload();
            }
        }, 1500);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
            <div className="p-8 max-w-sm w-full bg-white/50 dark:bg-slate-800/60 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 rounded-3xl shadow-xl shadow-glass">
                <div className="mb-6">
                    <i className="fa-duotone fa-wifi-slash text-7xl text-primary opacity-80"></i>
                </div>
                <h1 className="text-4xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
                    You're Offline
                </h1>
                <p className="text-slate-600 dark:text-slate-300 mt-4 text-lg">
                    It seems you've lost your internet connection.
                </p>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                    Please check your connection. The app will reconnect automatically.
                </p>
                <div className="mt-8">
                    <button
                        onClick={handleRecheck}
                        disabled={isChecking}
                        className="w-full py-3 bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white font-semibold rounded-lg shadow-md hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isChecking ? (
                            <>
                                <i className="fa-duotone fa-spinner fa-spin mr-2"></i>
                                Checking...
                            </>
                        ) : (
                            <>
                                <i className="fa-duotone fa-arrows-rotate mr-2"></i>
                                Recheck Connection
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OfflinePage;