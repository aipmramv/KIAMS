import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const Toast = ({ message, type = 'info', onClose, duration = 5000 }) => {
    React.useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [duration, onClose]);

    const config = {
        success: {
            icon: CheckCircle,
            bgColor: 'bg-green-50',
            borderColor: 'border-green-200',
            textColor: 'text-green-800',
            iconColor: 'text-green-600',
            progressColor: 'bg-green-600'
        },
        error: {
            icon: XCircle,
            bgColor: 'bg-red-50',
            borderColor: 'border-red-200',
            textColor: 'text-red-800',
            iconColor: 'text-red-600',
            progressColor: 'bg-red-600'
        },
        warning: {
            icon: AlertCircle,
            bgColor: 'bg-amber-50',
            borderColor: 'border-amber-200',
            textColor: 'text-amber-800',
            iconColor: 'text-amber-600',
            progressColor: 'bg-amber-600'
        },
        info: {
            icon: Info,
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-200',
            textColor: 'text-blue-800',
            iconColor: 'text-blue-600',
            progressColor: 'bg-blue-600'
        }
    };

    const currentConfig = config[type] || config.info;
    const Icon = currentConfig.icon;

    return (
        <div className={`${currentConfig.bgColor} ${currentConfig.borderColor} border rounded-lg shadow-lg p-4 min-w-[320px] max-w-md transform transition-all duration-300 ease-out animate-slide-in`}>
            <div className="flex items-start gap-3">
                <Icon className={`${currentConfig.iconColor} shrink-0 mt-0.5`} size={20} />
                <p className={`${currentConfig.textColor} text-sm font-medium flex-1 leading-relaxed`}>
                    {message}
                </p>
                <button
                    onClick={onClose}
                    className={`${currentConfig.textColor} hover:opacity-70 transition-opacity shrink-0`}
                >
                    <X size={18} />
                </button>
            </div>
            {duration > 0 && (
                <div className="mt-2 h-1 bg-white/30 rounded-full overflow-hidden">
                    <div
                        className={`h-full ${currentConfig.progressColor} rounded-full animate-progress`}
                        style={{ animationDuration: `${duration}ms` }}
                    />
                </div>
            )}
        </div>
    );
};

export default Toast;
