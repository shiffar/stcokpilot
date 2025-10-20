import React from 'react';

interface StatCardProps {
    title: string;
    value: string;
    icon: React.ReactNode;
    color: string;
    onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, onClick }) => {
    const baseClasses = "bg-slate-50 dark:bg-slate-800/70 p-4 rounded-2xl shadow-glass flex items-center border border-white/20 dark:border-slate-300/10 w-full text-left";
    const interactiveClasses = "cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/70 transition-colors";

    const Tag = onClick ? 'button' : 'div';

    return (
        <Tag className={`${baseClasses} ${onClick ? interactiveClasses : ''}`} onClick={onClick}>
            <div className={`p-3 rounded-xl mr-4`} style={{ backgroundColor: color }}>
                {icon}
            </div>
            <div>
                <p className="text-sm text-slate-600 dark:text-slate-300">{title}</p>
                <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
            </div>
        </Tag>
    );
};

export default StatCard;