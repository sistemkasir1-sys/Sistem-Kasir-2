
import React, { useState, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon } from '@heroicons/react/24/solid';

type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastProps extends Toast {
  onDismiss: (id: number) => void;
}

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircleIcon className="h-6 w-6 text-green-500" />,
  error: <XCircleIcon className="h-6 w-6 text-red-500" />,
  info: <InformationCircleIcon className="h-6 w-6 text-blue-500" />,
};

const bgColors: Record<ToastType, string> = {
    success: 'bg-green-100 border-green-400',
    error: 'bg-red-100 border-red-400',
    info: 'bg-blue-100 border-blue-400',
}

const ToastComponent: React.FC<ToastProps> = ({ id, message, type, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  return (
    <div
      className={`w-full max-w-sm p-4 my-2 rounded-lg shadow-lg flex items-center space-x-4 border-l-4 transform transition-all duration-300 animate-slide-in ${bgColors[type]}`}
    >
      <div>{icons[type]}</div>
      <p className="flex-1 text-sm font-medium text-gray-800">{message}</p>
      <button onClick={() => onDismiss(id)} className="text-gray-500 hover:text-gray-800">&times;</button>
    </div>
  );
};


export const ToastContainer: React.FC = () => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
        setToasts(prev => [...prev, { ...toast, id: Date.now() }]);
    }, []);

    const removeToast = useCallback((id: number) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    useEffect(() => {
        const handler = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            addToast(detail);
        };
        document.addEventListener('add-toast', handler);
        return () => document.removeEventListener('add-toast', handler);
    }, [addToast]);
    
    return (
        <div className="fixed top-5 right-5 z-[100]">
             <style>{`
                @keyframes slide-in {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                .animate-slide-in { animation: slide-in 0.3s ease-out forwards; }
             `}</style>
            {toasts.map(toast => (
                <ToastComponent key={toast.id} {...toast} onDismiss={removeToast} />
            ))}
        </div>
    )
}

export const toast = {
    success: (message: string) => {
        document.dispatchEvent(new CustomEvent('add-toast', { detail: { message, type: 'success' } }));
    },
    error: (message: string) => {
        document.dispatchEvent(new CustomEvent('add-toast', { detail: { message, type: 'error' } }));
    },
    info: (message: string) => {
        document.dispatchEvent(new CustomEvent('add-toast', { detail: { message, type: 'info' } }));
    },
};

