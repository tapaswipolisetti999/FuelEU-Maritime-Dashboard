import React from 'react';

interface StatusBadgeProps {
  status: 'Compliant' | 'Non-Compliant' | 'Surplus' | 'Deficit' | 'Neutral' | 'Baseline';
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1 text-sm';
  
  const getStatusClasses = () => {
    switch (status) {
      case 'Compliant':
        return 'bg-green-100 text-green-700 hover:scale-105';
      case 'Non-Compliant':
        return 'bg-red-100 text-red-700';
      case 'Surplus':
        return 'bg-green-100 text-green-700';
      case 'Deficit':
        return 'bg-red-100 text-red-700';
      case 'Neutral':
        return 'bg-gray-100 text-gray-700';
      case 'Baseline':
        return 'bg-green-100 text-green-700 border border-green-200';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getIcon = () => {
    switch (status) {
      case 'Compliant':
        return '✅';
      case 'Non-Compliant':
        return '❌';
      case 'Surplus':
        return '📈';
      case 'Deficit':
        return '📉';
      case 'Baseline':
        return '⭐';
      default:
        return '';
    }
  };

  return (
    <span className={`inline-flex items-center font-medium rounded-full transition-transform duration-200 ${sizeClasses} ${getStatusClasses()}`}>
      <span className="mr-1">{getIcon()}</span>
      {status}
    </span>
  );
};