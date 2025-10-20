import React from 'react';
import SkeletonPlaceholder from './SkeletonPlaceholder';

const StatCardSkeleton: React.FC = () => {
    return (
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl p-4 rounded-2xl shadow-lg shadow-glass flex items-center border border-white/50 dark:border-slate-300/10 w-full">
            <SkeletonPlaceholder className="w-12 h-12 rounded-xl mr-4" />
            <div className="flex-1">
                <SkeletonPlaceholder className="w-2/3 h-4 mb-2" />
                <SkeletonPlaceholder className="w-1/2 h-6" />
            </div>
        </div>
    );
};

export default StatCardSkeleton;
