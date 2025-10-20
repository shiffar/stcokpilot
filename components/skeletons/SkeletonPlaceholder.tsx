import React from 'react';

interface SkeletonPlaceholderProps {
    className?: string;
}

const SkeletonPlaceholder: React.FC<SkeletonPlaceholderProps> = ({ className }) => {
    return (
        <div className={`bg-slate-200/80 dark:bg-slate-700/60 rounded-md animate-pulse ${className}`}></div>
    );
};

export default SkeletonPlaceholder;
