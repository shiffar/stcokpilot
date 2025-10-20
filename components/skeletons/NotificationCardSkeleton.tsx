import React from 'react';
import SkeletonPlaceholder from './SkeletonPlaceholder';

const NotificationCardSkeleton: React.FC = () => {
    return (
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-white/50 dark:border-slate-300/10 p-4 rounded-2xl shadow-lg shadow-glass flex items-start">
            <div className="flex-grow">
                <SkeletonPlaceholder className="w-full h-5 mb-2" />
                <SkeletonPlaceholder className="w-1/3 h-4" />
            </div>
        </div>
    );
};

export default NotificationCardSkeleton;
