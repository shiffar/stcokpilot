import React from 'react';

interface HeaderProps {
    title: string;
    onBack?: () => void;
    action?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ title, onBack, action }) => {

    return (
        // This sticky wrapper provides spacing for the floating header bar below.
        <header className="sticky top-0 z-40 px-4 pt-5 pb-3 -mx-4">
           <div className="relative bg-white/60 dark:bg-slate-800/70 backdrop-blur-xl border border-white/20 dark:border-slate-300/10 shadow-glass rounded-full flex items-center justify-between p-2 h-14">
                {/* Left Slot: Back Button or Spacer */}
                <div className="z-10">
                    {onBack ? (
                        <button 
                            onClick={onBack} 
                            className="w-10 h-10 flex items-center justify-center text-slate-800 dark:text-slate-200 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            aria-label="Go back"
                        >
                            <i className="fa-duotone fa-arrow-left text-2xl"></i>
                        </button>
                    ) : (
                        <div className="w-10 h-10" /> // Spacer for pages without a back button
                    )}
                </div>
                
                {/* Middle Slot: Title (Absolutely Centered) */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <h1 className="font-bold text-lg text-slate-800 dark:text-slate-200 truncate px-14">{title}</h1>
                </div>

                {/* Right Slot: Action or Spacer */}
                <div className="z-10">
                    {action || <div className="w-10 h-10" />}
                </div>
            </div>
        </header>
    );
};

export default Header;