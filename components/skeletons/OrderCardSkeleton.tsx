import React from 'react';
import SkeletonPlaceholder from './SkeletonPlaceholder';

const OrderCardSkeleton: React.FC = () => {
    return (
        <div className="relative bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border dark:border-slate-300/10 p-3 rounded-2xl shadow-lg shadow-glass flex items-center mb-3 border-white/50">
            <SkeletonPlaceholder className="flex-shrink-0 w-16 h-16 rounded-xl mr-4" />
            <div className="flex-grow flex justify-between items-center">
                <div>
                    <SkeletonPlaceholder className="w-32 h-4 mb-2" />
                    <SkeletonPlaceholder className="w-20 h-4" />
                </div>
                <div className="text-right">
                    <SkeletonPlaceholder className="w-24 h-6 mb-2" />
                    <SkeletonPlaceholder className="w-16 h-3" />
                </div>
            </div>
        </div>
    );
};

export default OrderCardSkeleton;
