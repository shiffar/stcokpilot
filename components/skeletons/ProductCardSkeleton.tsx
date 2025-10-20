import React from 'react';
import SkeletonPlaceholder from './SkeletonPlaceholder';

const ProductCardSkeleton: React.FC = () => {
    return (
        <div className="text-left bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-white/50 dark:border-slate-300/10 rounded-2xl shadow-lg shadow-glass overflow-hidden w-full flex flex-col h-full">
            <SkeletonPlaceholder className="w-full aspect-square" />
            <div className="p-4 flex flex-col flex-grow">
                <SkeletonPlaceholder className="w-full h-5 mb-2" />
                <SkeletonPlaceholder className="w-2/3 h-5 mb-3" />
                <SkeletonPlaceholder className="w-full h-4 mb-3" />
                <SkeletonPlaceholder className="w-3/4 h-4" />
                <div className="flex justify-between items-center mt-auto pt-2">
                    <SkeletonPlaceholder className="w-1/2 h-7" />
                    <SkeletonPlaceholder className="w-10 h-10 rounded-full" />
                </div>
            </div>
        </div>
    );
};

export default ProductCardSkeleton;
