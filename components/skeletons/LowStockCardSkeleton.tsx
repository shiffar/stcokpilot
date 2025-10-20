import React from 'react';
import SkeletonPlaceholder from './SkeletonPlaceholder';

const LowStockCardSkeleton: React.FC = () => {
    return (
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-white/50 dark:border-slate-300/10 shadow-lg shadow-glass p-3 rounded-2xl flex items-center space-x-4">
            <SkeletonPlaceholder className="w-20 h-20 rounded-lg flex-shrink-0" />
            <div className="flex-grow">
                <SkeletonPlaceholder className="w-3/4 h-5 mb-2" />
                <SkeletonPlaceholder className="w-1/2 h-4 mb-3" />
                <SkeletonPlaceholder className="w-1/3 h-6" />
            </div>
            <div className="flex flex-col space-y-2">
                <SkeletonPlaceholder className="w-16 h-6 rounded-full" />
                <SkeletonPlaceholder className="w-16 h-6 rounded-full" />
            </div>
        </div>
    );
};

export default LowStockCardSkeleton;
