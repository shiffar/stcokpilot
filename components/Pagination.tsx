import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) {
    return null;
  }

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const buttonClass = "w-10 h-10 flex items-center justify-center bg-white/50 dark:bg-slate-800/60 rounded-full shadow-md backdrop-blur-md border border-white/20 dark:border-slate-300/10 text-slate-800 dark:text-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/90 dark:hover:bg-slate-800/80";

  return (
    <div className="mt-6 -mx-4 px-4 pt-4 pb-2">
      <div className="flex items-center justify-center space-x-4">
        <button onClick={handlePrevious} disabled={currentPage === 1} className={buttonClass} aria-label="Go to previous page">
          <i className="fa-duotone fa-arrow-left text-xl"></i>
        </button>
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          Page {currentPage} of {totalPages}
        </span>
        <button onClick={handleNext} disabled={currentPage === totalPages} className={buttonClass} aria-label="Go to next page">
          <i className="fa-duotone fa-arrow-right text-xl"></i>
        </button>
      </div>
    </div>
  );
};

export default Pagination;