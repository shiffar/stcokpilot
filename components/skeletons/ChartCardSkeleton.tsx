import React from 'react';
import SkeletonPlaceholder from './SkeletonPlaceholder';

const ChartCardSkeleton: React.FC = () => {
    return (
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl p-4 rounded-xl shadow-lg shadow-glass mt-4 border border-white/50 dark:border-slate-300/10">
            <SkeletonPlaceholder className="w-1/3 h-6 mb-4" />
            <div className="h-[300px] w-full flex items-end justify-between px-2">
                <SkeletonPlaceholder className="w-8 h-1/3" />
                <SkeletonPlaceholder className="w-8 h-2/3" />
                <SkeletonPlaceholder className="w-8 h-1/2" />
                <SkeletonPlaceholder className="w-8 h-3/4" />
                <SkeletonPlaceholder className="w-8 h-2/5" />
                <SkeletonPlaceholder className="w-8 h-4/5" />
                <SkeletonPlaceholder className="w-8 h-1/2" />
            </div>
        </div>
    );
};

export default ChartCardSkeleton;
