import React, { useEffect, useState } from 'react';
import { Toast as ToastType } from '../types';

interface ToastProps {
  toast: ToastType;
  onClose: (id: string) => void;
}

const ICONS = {
  success: 'fa-duotone fa-check-circle',
  error: 'fa-duotone fa-xmark-circle',
  info: 'fa-duotone fa-info-circle',
};

const COLORS = {
  success: 'bg-green-500 border-green-600',
  error: 'bg-red-500 border-red-600',
  info: 'bg-blue-500 border-blue-600',
};

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animate in
    setIsVisible(true);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    // Allow animation to finish before removing from DOM
    setTimeout(() => onClose(toast.id), 300); 
  };
  
  return (
    <div
      className={`relative w-full max-w-sm rounded-xl shadow-lg pointer-events-auto overflow-hidden ring-1 ring-black ring-opacity-5 transition-all duration-300 ease-in-out ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}
      style={{ willChange: 'transform, opacity' }}
      role="alert"
      aria-live="assertive"
    >
        <div className="p-4 bg-white/70 dark:bg-slate-800/80 backdrop-blur-xl">
            <div className="flex items-start">
                <div className="flex-shrink-0 text-2xl">
                    <i className={`${ICONS[toast.type]} ${COLORS[toast.type].replace('bg-', 'text-').split(' ')[0]}`}></i>
                </div>
                <div className="ml-3 w-0 flex-1 pt-0.5">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{toast.title}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{toast.message}</p>
                </div>
                <div className="ml-4 flex-shrink-0 flex">
                    <button onClick={handleClose} className="inline-flex rounded-md text-slate-400 hover:text-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                        <span className="sr-only">Close</span>
                        <i className="fa-solid fa-xmark text-lg"></i>
                    </button>
                </div>
            </div>
        </div>
        <div className={`absolute bottom-0 left-0 h-1 ${COLORS[toast.type]}`}></div>
    </div>
  );
};

export default Toast;
