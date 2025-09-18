import React from 'react';

interface PlacfyLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export function PlacfyLogo({ size = 'md', showText = true, className = '' }: PlacfyLogoProps) {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return {
          icon: 'w-6 h-6',
          text: 'text-lg',
          subtext: 'text-xs'
        };
      case 'lg':
        return {
          icon: 'w-12 h-12',
          text: 'text-4xl',
          subtext: 'text-lg'
        };
      default: // md
        return {
          icon: 'w-8 h-8',
          text: 'text-2xl',
          subtext: 'text-sm'
        };
    }
  };

  const sizeClasses = getSizeClasses();

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      {/* Logo Icon */}
      <div className={`${sizeClasses.icon} bg-blue-600 rounded-lg flex items-center justify-center relative`}>
        {/* Person silhouette */}
        <svg 
          className="w-4 h-4 text-white" 
          viewBox="0 0 24 24" 
          fill="currentColor"
        >
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
        </svg>
        
        {/* Checkmark in bottom right */}
        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-white rounded-full flex items-center justify-center">
          <svg 
            className="w-2 h-2 text-blue-600" 
            viewBox="0 0 24 24" 
            fill="currentColor"
          >
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
        </div>
      </div>

      {/* Logo Text */}
      {showText && (
        <div className="flex flex-col">
          <span className={`${sizeClasses.text} font-bold text-blue-600 leading-tight`}>
            PLACFY
          </span>
          <span className={`${sizeClasses.subtext} font-semibold text-blue-600 leading-tight`}>
            HR MANAGEMENT
          </span>
        </div>
      )}
    </div>
  );
}

