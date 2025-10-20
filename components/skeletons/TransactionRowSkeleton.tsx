import React from 'react';
import SkeletonPlaceholder from './SkeletonPlaceholder';

const TransactionRowSkeleton: React.FC = () => {
    return (
        <div className="flex justify-between items-center p-2">
            <div>
                <SkeletonPlaceholder className="w-32 h-5 mb-2" />
                <SkeletonPlaceholder className="w-24 h-4" />
            </div>
            <div className="text-right">
                <SkeletonPlaceholder className="w-20 h-5 mb-2" />
                <SkeletonPlaceholder className="w-16 h-3" />
            </div>
        </div>
    );
};

export default TransactionRowSkeleton;
