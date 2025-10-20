import React, { useState, useEffect } from 'react';
import { Category } from '../types';

interface ImageWithLoaderProps {
  src?: string;
  alt?: string;
  className: string;
  category?: Category;
}

const getCategoryStyles = (category?: Category): { bg: string; icon: string; iconClass: string } => {
    switch (category) {
        case 'Dresses': return { bg: 'bg-pink-100 dark:bg-pink-900/30', icon: 'text-pink-500 dark:text-pink-400', iconClass: 'fa-duotone fa-shirt-long-sleeve' };
        case 'Clothing': return { bg: 'bg-blue-100 dark:bg-blue-900/30', icon: 'text-blue-500 dark:text-blue-400', iconClass: 'fa-duotone fa-shirt' };
        case 'Handbags': return { bg: 'bg-purple-100 dark:bg-purple-900/30', icon: 'text-purple-500 dark:text-purple-400', iconClass: 'fa-duotone fa-bag-shopping' };
        case 'Accessories': return { bg: 'bg-amber-100 dark:bg-amber-900/30', icon: 'text-amber-500 dark:text-amber-400', iconClass: 'fa-duotone fa-sunglasses' };
        case 'Skincare': return { bg: 'bg-sky-100 dark:bg-sky-900/30', icon: 'text-sky-500 dark:text-sky-400', iconClass: 'fa-duotone fa-sparkles' };
        case 'Makeup': return { bg: 'bg-rose-100 dark:bg-rose-900/30', icon: 'text-rose-500 dark:text-rose-400', iconClass: 'fa-duotone fa-lips' };
        default: return { bg: 'bg-slate-200 dark:bg-slate-700', icon: 'text-slate-400 dark:text-slate-500', iconClass: 'fa-duotone fa-cube' };
    }
}

const ImageWithLoader: React.FC<ImageWithLoaderProps> = ({ src, alt, className, category }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    if (src) {
        setIsLoading(true);
        setHasError(false);
        setIsRendered(false); // Reset rendered state on src change
    } else {
        setIsLoading(false);
        setHasError(true);
    }
  }, [src]);

  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const handleImageLoad = () => {
    setIsLoading(false);
    // This allows the browser to paint the loaded image before we transition its opacity
    requestAnimationFrame(() => {
        setIsRendered(true);
    });
  };

  if (hasError || !src) {
    const styles = getCategoryStyles(category);
    return (
      <div className={`${className} ${styles.bg} flex items-center justify-center overflow-hidden`}>
        <i className={`${styles.iconClass} ${styles.icon} text-8xl opacity-40`}></i>
      </div>
    );
  }
  
  return (
    <>
      {isLoading && (
        <div className={`${className} bg-slate-200 dark:bg-slate-700 animate-pulse rounded-lg`}></div>
      )}
      <img
        src={src}
        alt={alt || ''}
        loading="lazy"
        className={`${className} ${isLoading ? 'hidden' : ''} transition-opacity duration-500 ${isRendered ? 'opacity-100' : 'opacity-0'}`}
        onLoad={handleImageLoad}
        onError={handleImageError}
      />
    </>
  );
};

export default ImageWithLoader;
